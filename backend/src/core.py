"""WinterGuard core: check-ins, incidents, escalation, notifications (DynamoDB + SNS).

Single-table design, one partition per monitored person (PK = ELDER#<id>):
  PROFILE | CHECKIN#<ts> | INC#<id> | EVT#<ts>#<n> | NOTIF#<incident_stage_recipient> | REQ#<requestId>
GSI "due-index" (gsi1pk='DUE', gsi1sk=nextActionAt) lists work that is due, so the scheduler never scans.
"""
import json, os, time, uuid
import boto3
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError

EMERGENCY_NUMBER = "112"
DEMO_TIMINGS = dict(reminder=10, primary=25, secondary=20, verify=20, resolution=25)      # seconds (live demo)
REAL_TIMINGS = dict(reminder=1800, primary=3600, secondary=900, verify=900, resolution=1800)  # 30/60/15/15/30 min
RESOLVE_METHODS = {"DIRECT_CONTACT", "IN_PERSON", "ASSISTANCE_PROVIDED", "FALSE_ALARM"}

MSG = {
    "CHECKIN": "Good morning! Please confirm your well-being today using your check-in link.",
    "REMINDER": "We haven't received today's check-in. Please confirm whether you are okay or need assistance.",
    "PRIMARY": "A person in your care has missed today's check-in. Please contact them directly and update the incident status in your dashboard.",
    "HELP": "A person in your care has asked for assistance. Please contact them directly and update the incident status in your dashboard.",
    "SECONDARY": "Escalated: no caregiver has taken responsibility for a missed check-in. Please contact them directly and acknowledge the incident.",
    "RESOLUTION_OVERDUE": "An incident was acknowledged but no verified outcome was recorded by the deadline. Please verify the person's well-being.",
    "VERIFY": "Urgent welfare verification: this incident is still unresolved. Please contact the person or arrange an in-person welfare check.",
    "URGENT": "URGENT - WinterGuard: A person in your care has requested emergency assistance. Please take immediate action through the agreed emergency plan.",
    "URGENT_FOLLOWUP": "URGENT follow-up: the emergency request is still unresolved. Please confirm the person's safety now.",
    "RESOLVED": "The previously reported incident has been marked resolved. No further action is currently scheduled for this incident.",
}


class ApiError(Exception):
    def __init__(self, status, message):
        super().__init__(message); self.status = status; self.message = message


def table(): return boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])
def now(): return int(time.time())
def pk(elder): return f"ELDER#{elder}"
def _ccf(e): return e.response["Error"]["Code"] == "ConditionalCheckFailedException"


# ---------- profile ----------
def seed(elder="ramesh"):
    demo = os.environ.get("DEMO_MODE", "true").lower() == "true"
    item = {"PK": pk(elder), "SK": "PROFILE", "elderId": elder, "name": "Ramesh Kumar", "language": "hi",
            "timezone": "Asia/Kolkata", "demoMode": demo, "timings": dict(DEMO_TIMINGS if demo else REAL_TIMINGS),
            "caregivers": [{"id": "CG-102", "name": "Anita Kumar", "role": "primary", "relationship": "Daughter"},
                           {"id": "CG-103", "name": "Rohan Kumar", "role": "secondary", "relationship": "Son"}]}
    table().put_item(Item=item); return item


def get_profile(elder):
    return table().get_item(Key={"PK": pk(elder), "SK": "PROFILE"}).get("Item") or seed(elder)


def _cg(profile, role): return next(c for c in profile["caregivers"] if c["role"] == role)
def _elder_recipient(p): return {"id": "ELDER", "name": p["name"]}


# ---------- timeline + notifications ----------
def log(elder, text, kind="info", incident=None, actor="system", ts=None):
    ts = ts or now()
    table().put_item(Item={"PK": pk(elder), "SK": f"EVT#{ts:012d}#{time.time_ns() % 10**9:09d}", "ts": ts,
                           "text": text, "kind": kind, "incidentId": incident, "actor": actor})


def notify(elder, key, recipient, stage, ts, incident=None):
    """Create one unique notification record (conditional write = duplicate protection), then publish to SNS."""
    item = {"PK": pk(elder), "SK": f"NOTIF#{key}", "key": key, "recipientId": recipient["id"], "recipientName": recipient["name"],
            "stage": stage, "incidentId": incident, "message": MSG[stage], "status": "PENDING", "createdAt": ts, "ttl": ts + 7 * 86400}
    try:
        table().put_item(Item=item, ConditionExpression="attribute_not_exists(PK)")
    except ClientError as e:
        if _ccf(e): return None          # same incident + stage + recipient already notified
        raise
    status, mid, err = "SIMULATED", None, None
    topic = os.environ.get("TOPIC_ARN")
    if topic:
        try:
            r = boto3.client("sns").publish(
                TopicArn=topic, Subject=f"WinterGuard: {stage}"[:99], Message=f"To: {recipient['name']}\n{MSG[stage]}",
                MessageAttributes={"recipientId": {"DataType": "String", "StringValue": recipient["id"]},
                                   "stage": {"DataType": "String", "StringValue": stage}})
            status, mid = "PUBLISHED", r["MessageId"]
        except Exception as ex:           # recorded, never silently dropped
            status, err = "FAILED", str(ex)[:200]
    table().update_item(Key={"PK": item["PK"], "SK": item["SK"]},
                        UpdateExpression="SET #s=:s, snsMessageId=:m, errorText=:e, sentAt=:t",
                        ExpressionAttributeNames={"#s": "status"},
                        ExpressionAttributeValues={":s": status, ":m": mid or "-", ":e": err or "-", ":t": ts})
    return item


def _upd(elder, sk, expr, values, names=None, cond=None):
    kw = {"Key": {"PK": pk(elder), "SK": sk}, "UpdateExpression": expr, "ExpressionAttributeValues": values}
    if names: kw["ExpressionAttributeNames"] = names
    if cond: kw["ConditionExpression"] = cond
    try:
        table().update_item(**kw); return True
    except ClientError as e:
        if _ccf(e): return False
        raise


# ---------- check-ins ----------
def latest_checkin(elder):
    r = table().query(KeyConditionExpression=Key("PK").eq(pk(elder)) & Key("SK").begins_with("CHECKIN#"), ScanIndexForward=False, Limit=1)
    return r["Items"][0] if r["Items"] else None


def start_checkin(elder="ramesh", ts=None):
    ts = ts or now(); p = get_profile(elder)
    cur = latest_checkin(elder)
    if cur and cur["status"] == "PENDING": return cur            # duplicate scheduler event -> no second check-in
    item = {"PK": pk(elder), "SK": f"CHECKIN#{ts:012d}", "elderId": elder, "checkInId": f"CHK-{ts}", "status": "PENDING",
            "stage": "AWAIT_REMINDER", "scheduledAt": ts, "nextActionAt": ts + p["timings"]["reminder"], "version": 1,
            "gsi1pk": "DUE", "gsi1sk": ts + p["timings"]["reminder"]}
    table().put_item(Item=item)
    log(elder, "Daily check-in sent", "checkin", ts=ts)
    notify(elder, f"{item['checkInId']}_CHECKIN_ELDER", _elder_recipient(p), "CHECKIN", ts)
    return item


def _complete(elder, chk, response, ts):
    return _upd(elder, chk["SK"], "SET #s=:c, #r=:r, respondedAt=:t, stage=:d ADD version :one REMOVE gsi1pk, gsi1sk",
                {":c": "COMPLETED", ":r": response, ":t": ts, ":d": "DONE", ":one": 1, ":p": "PENDING", ":m": "MISSED"},
                {"#s": "status", "#r": "response"}, "#s IN (:p, :m)")


def _get_inc(elder, iid): return table().get_item(Key={"PK": pk(elder), "SK": f"INC#{iid}"}).get("Item")


def _open_incident(elder, kind, priority, chk_id, ts, stage, next_at):
    iid = f"INC-{ts}-{uuid.uuid4().hex[:4]}"
    item = {"PK": pk(elder), "SK": f"INC#{iid}", "incidentId": iid, "elderId": elder, "checkInId": chk_id, "type": kind,
            "priority": priority, "status": "OPEN", "stage": stage, "createdAt": ts, "nextActionAt": next_at, "version": 1,
            "gsi1pk": "DUE", "gsi1sk": next_at}
    table().put_item(Item=item); return item


def _link(elder, chk, iid): _upd(elder, chk["SK"], "SET incidentId=:i", {":i": iid})


def _notified_ids(elder, iid):
    r = table().query(KeyConditionExpression=Key("PK").eq(pk(elder)) & Key("SK").begins_with(f"NOTIF#{iid}_"))
    return {n["recipientId"] for n in r["Items"]}


def respond(elder="ramesh", response=None, request_id=None, ts=None):
    ts = ts or now(); response = (response or "").upper()
    if response not in ("SAFE", "HELP", "SOS"): raise ApiError(400, "response must be SAFE, HELP or SOS")
    request_id = request_id or uuid.uuid4().hex
    key = {"PK": pk(elder), "SK": f"REQ#{request_id}"}
    try:
        table().put_item(Item={**key, "status": "PROCESSING", "ttl": ts + 86400}, ConditionExpression="attribute_not_exists(PK)")
    except ClientError as e:
        if not _ccf(e): raise
        prev = table().get_item(Key=key).get("Item", {})
        res = json.loads(prev.get("result", "{}")) or {"status": "PROCESSING"}
        res["duplicate"] = True; return res            # double-click / retry: return the original result
    result = _respond(elder, response, ts)
    table().update_item(Key=key, UpdateExpression="SET #r=:r", ExpressionAttributeNames={"#r": "result"},
                        ExpressionAttributeValues={":r": json.dumps(result)})
    return result


def _respond(elder, response, ts):
    p = get_profile(elder); t = p["timings"]
    chk = latest_checkin(elder)
    if response == "SAFE":
        if chk and chk["status"] == "COMPLETED":
            return {"success": True, "status": "COMPLETED", "checkInId": chk["checkInId"], "message": "Your check-in was already recorded."}
        if not chk: chk = start_checkin(elder, ts)
    elif not chk or chk["status"] == "COMPLETED":
        chk = start_checkin(elder, ts)
    if not _complete(elder, chk, response, ts):
        return {"success": True, "status": "COMPLETED", "checkInId": chk["checkInId"], "message": "Your check-in was already recorded."}
    out = {"success": True, "checkInId": chk["checkInId"], "status": "COMPLETED"}
    inc = _get_inc(elder, chk["incidentId"]) if chk.get("incidentId") else None
    if inc and inc["status"] == "RESOLVED": inc = None

    if response == "SAFE":
        log(elder, f"{p['name']} checked in: I am okay", "safe", actor="elder", ts=ts)
        out["message"] = "Your check-in has been recorded."
        if inc and inc["type"] == "MISSED":             # late response closes a missed-check-in incident
            _resolve_core(elder, inc, "ELDER", "ELDER_LATE_RESPONSE", "Responded after the missed check-in.", ts, p)
            out["message"] = "Thank you. Your family has been told you are okay."
        elif inc:
            log(elder, "Routine check-in does not close an emergency/assistance incident", "info", inc["incidentId"], ts=ts)
        return out

    kind, priority = ("SOS", "URGENT") if response == "SOS" else ("HELP", "HIGH")
    stage = "URGENT" if response == "SOS" else "PRIMARY"
    next_at = ts + (t["verify"] if response == "SOS" else t["secondary"])
    log(elder, f"{p['name']} requested {'EMERGENCY help' if response == 'SOS' else 'assistance'}", "sos" if response == "SOS" else "help", actor="elder", ts=ts)
    if inc:
        _upd(elder, inc["SK"], "SET #t=:k, priority=:p, stage=:s, #s2=:o, nextActionAt=:n, gsi1pk=:d, gsi1sk=:n ADD version :one",
             {":k": kind, ":p": priority, ":s": stage, ":o": "OPEN", ":n": next_at, ":d": "DUE", ":one": 1}, {"#t": "type", "#s2": "status"})
    else:
        inc = _open_incident(elder, kind, priority, chk["checkInId"], ts, stage, next_at); _link(elder, chk, inc["incidentId"])
    iid = inc["incidentId"]
    log(elder, f"Incident {iid} opened ({priority})", "incident", iid, ts=ts)
    if response == "SOS":
        for r in ("primary", "secondary"):
            if notify(elder, f"{iid}_URGENT_{_cg(p, r)['id']}", _cg(p, r), "URGENT", ts, iid): log(elder, f"Urgent alert sent to {_cg(p, r)['name']}", "notify", iid, ts=ts)
        out.update(incidentId=iid, message=f"Help request sent to your family. If you are in danger, call {EMERGENCY_NUMBER} now.", emergencyNumber=EMERGENCY_NUMBER)
    else:
        c = _cg(p, "primary")
        if notify(elder, f"{iid}_HELP_{c['id']}", c, "HELP", ts, iid): log(elder, f"Primary caregiver {c['name']} alerted", "notify", iid, ts=ts)
        out.update(incidentId=iid, message="Your caregiver has been alerted.")
    return out


# ---------- caregiver actions ----------
def _caregiver(p, cid):
    c = next((c for c in p["caregivers"] if c["id"] == cid), None)
    if not c: raise ApiError(403, "This caregiver is not linked to this person.")
    return c


def acknowledge(elder, iid, caregiver_id, ts=None):
    ts = ts or now(); p = get_profile(elder); c = _caregiver(p, caregiver_id); t = p["timings"]
    inc = _get_inc(elder, iid)
    if not inc: raise ApiError(404, "Incident not found.")
    if inc["status"] == "RESOLVED": raise ApiError(409, "Incident is already resolved.")
    if inc["status"] == "ACKNOWLEDGED" and inc.get("assignedCaregiverId") == caregiver_id:
        return {"success": True, "status": "ACKNOWLEDGED", "duplicate": True}
    deadline = ts + t["resolution"]
    _upd(elder, inc["SK"], "SET #s=:a, assignedCaregiverId=:c, ackedAt=:t, #st=:g, nextActionAt=:n, gsi1pk=:d, gsi1sk=:n ADD version :one",
         {":a": "ACKNOWLEDGED", ":c": caregiver_id, ":t": ts, ":g": "AWAIT_VERIFICATION", ":n": deadline, ":d": "DUE", ":one": 1},
         {"#s": "status", "#st": "stage"})
    log(elder, f"{c['name']} acknowledged and took responsibility (not resolved yet)", "ack", iid, c["name"], ts)
    return {"success": True, "status": "ACKNOWLEDGED", "verifyBy": deadline}


def _resolve_core(elder, inc, by, method, notes, ts, p):
    _upd(elder, inc["SK"], "SET #s=:r, resolvedAt=:t, resolvedBy=:b, resolutionMethod=:m, resolutionNotes=:n ADD version :one REMOVE gsi1pk, gsi1sk",
         {":r": "RESOLVED", ":t": ts, ":b": by, ":m": method, ":n": notes or "-", ":one": 1}, {"#s": "status"})
    log(elder, f"Incident resolved ({method.replace('_', ' ').title()})", "resolved", inc["incidentId"], by, ts)
    for cid in _notified_ids(elder, inc["incidentId"]):
        if cid in ("ELDER", by): continue
        c = next((x for x in p["caregivers"] if x["id"] == cid), None)
        if c: notify(elder, f"{inc['incidentId']}_RESOLVED_{cid}", c, "RESOLVED", ts, inc["incidentId"])


def resolve(elder, iid, caregiver_id, method, notes="", ts=None):
    ts = ts or now(); p = get_profile(elder); c = _caregiver(p, caregiver_id)
    if method not in RESOLVE_METHODS: raise ApiError(400, f"method must be one of {sorted(RESOLVE_METHODS)}")
    inc = _get_inc(elder, iid)
    if not inc: raise ApiError(404, "Incident not found.")
    if inc["status"] == "RESOLVED": return {"success": True, "status": "RESOLVED", "duplicate": True}
    if inc["status"] != "ACKNOWLEDGED" or inc.get("assignedCaregiverId") != caregiver_id:
        raise ApiError(409, "Acknowledge the incident first. Only the caregiver who took responsibility can record the verified outcome.")
    _resolve_core(elder, inc, caregiver_id, method, notes, ts, p)
    return {"success": True, "status": "RESOLVED"}


# ---------- scheduler ----------
def tick(ts=None):
    """Process everything that is due. Safe to run twice: every transition is a conditional update."""
    ts = ts or now(); acts = []
    r = table().query(IndexName="due-index", KeyConditionExpression=Key("gsi1pk").eq("DUE") & Key("gsi1sk").lte(ts))
    for it in r["Items"]:
        elder = it["PK"][len("ELDER#"):]
        if it["SK"].startswith("CHECKIN#"): acts += _tick_checkin(elder, it, ts)
        elif it["SK"].startswith("INC#"): acts += _tick_incident(elder, it, ts)
    return acts


def _tick_checkin(elder, it, ts):
    if it["status"] != "PENDING": return []
    p = get_profile(elder); t = p["timings"]
    if it["stage"] == "AWAIT_REMINDER":
        nxt = it["scheduledAt"] + t["primary"]
        if not _upd(elder, it["SK"], "SET stage=:n, reminderCount=:one, nextActionAt=:x, gsi1sk=:x ADD version :one",
                    {":n": "AWAIT_PRIMARY", ":x": nxt, ":one": 1, ":o": "AWAIT_REMINDER"}, cond="stage=:o"): return []
        log(elder, "No response yet: gentle reminder sent to the person (family not disturbed)", "reminder", ts=ts)
        notify(elder, f"{it['checkInId']}_REMINDER_ELDER", _elder_recipient(p), "REMINDER", ts)
        return [f"REMINDER {it['checkInId']}"]
    if it["stage"] == "AWAIT_PRIMARY":
        if not _upd(elder, it["SK"], "SET #s=:m, stage=:d ADD version :one REMOVE gsi1pk, gsi1sk",
                    {":m": "MISSED", ":d": "DONE", ":one": 1, ":o": "AWAIT_PRIMARY"}, {"#s": "status"}, "stage=:o"): return []
        inc = _open_incident(elder, "MISSED", "MEDIUM", it["checkInId"], ts, "PRIMARY", ts + t["secondary"])
        _link(elder, it, inc["incidentId"]); iid = inc["incidentId"]; c = _cg(p, "primary")
        log(elder, f"Check-in missed. Incident {iid} opened", "incident", iid, ts=ts)
        if notify(elder, f"{iid}_PRIMARY_{c['id']}", c, "PRIMARY", ts, iid): log(elder, f"Primary caregiver {c['name']} alerted", "notify", iid, ts=ts)
        return [f"PRIMARY_ALERT {iid}"]
    return []


def _tick_incident(elder, it, ts):
    if it["status"] not in ("OPEN", "ESCALATED", "ACKNOWLEDGED"): return []
    p = get_profile(elder); t = p["timings"]; iid = it["incidentId"]; v = it["version"]
    prim, sec = _cg(p, "primary"), _cg(p, "secondary")

    def move(stage, status, nxt):
        return _upd(elder, it["SK"], "SET stage=:g, #s=:s, nextActionAt=:n, gsi1pk=:d, gsi1sk=:n ADD version :one",
                    {":g": stage, ":s": status, ":n": nxt, ":d": "DUE", ":one": 1, ":v": v}, {"#s": "status"}, "version=:v")

    def alert(stage, who, text):
        for c in who:
            if notify(elder, f"{iid}_{stage}_{c['id']}", c, stage, ts, iid): log(elder, f"{text} {c['name']}", "notify", iid, ts=ts)

    if it["status"] == "ACKNOWLEDGED":                   # acknowledged != resolved: a verification deadline still applies
        other = sec if it.get("assignedCaregiverId") == prim["id"] else prim
        if move("RESOLUTION_OVERDUE", "ESCALATED", ts + t["verify"]):
            log(elder, "Acknowledged but not verified by the deadline: escalating", "escalate", iid, ts=ts)
            alert("RESOLUTION_OVERDUE", [other], "Backup alerted:"); return [f"RESOLUTION_OVERDUE {iid}"]
        return []
    s = it["stage"]
    if s == "PRIMARY" and move("SECONDARY", "ESCALATED", ts + t["verify"]):
        log(elder, "Nobody accepted responsibility in time: escalating to backup", "escalate", iid, ts=ts)
        alert("SECONDARY", [sec], "Secondary caregiver alerted:"); return [f"SECONDARY_ALERT {iid}"]
    if s in ("SECONDARY", "RESOLUTION_OVERDUE") and move("VERIFY", "ESCALATED", ts + t["resolution"]):
        log(elder, "Still unresolved: urgent welfare verification requested", "escalate", iid, ts=ts)
        alert("VERIFY", [prim, sec], "Welfare verification requested from"); return [f"VERIFY {iid}"]
    if s == "URGENT" and move("URGENT_FOLLOWUP", "ESCALATED", ts + t["resolution"]):
        alert("URGENT_FOLLOWUP", [prim, sec], "Urgent follow-up sent to"); return [f"URGENT_FOLLOWUP {iid}"]
    if s in ("VERIFY", "URGENT_FOLLOWUP"):               # stop auto-alerting: no alert spam, incident stays open for a human
        if _upd(elder, it["SK"], "SET stage=:g ADD version :one REMOVE gsi1pk, gsi1sk", {":g": "AWAITING_MANUAL_VERIFICATION", ":one": 1, ":v": v}, cond="version=:v"):
            log(elder, "Automatic alerts finished. Incident stays OPEN until a caregiver verifies safety", "info", iid, ts=ts)
            return [f"HOLD {iid}"]
    return []


# ---------- read model ----------
def state(elder="ramesh"):
    p = get_profile(elder); items, kw = [], {"KeyConditionExpression": Key("PK").eq(pk(elder))}
    while True:
        r = table().query(**kw); items += r["Items"]
        if "LastEvaluatedKey" not in r: break
        kw["ExclusiveStartKey"] = r["LastEvaluatedKey"]
    by = lambda pre: [i for i in items if i["SK"].startswith(pre)]
    clean = lambda l: [{k: v for k, v in i.items() if k not in ("PK", "gsi1pk", "gsi1sk", "ttl")} for i in l]
    return {"serverTime": now(), "emergencyNumber": EMERGENCY_NUMBER,
            "profile": {k: v for k, v in p.items() if k not in ("PK", "SK")},
            "checkins": clean(sorted(by("CHECKIN#"), key=lambda i: i["SK"], reverse=True)[:5]),
            "incidents": clean(sorted(by("INC#"), key=lambda i: i["SK"], reverse=True)),
            "events": clean(sorted(by("EVT#"), key=lambda i: i["SK"])[-60:]),
            "notifications": clean(sorted(by("NOTIF#"), key=lambda i: (i["createdAt"], i["SK"]))[-40:])}


def reset(elder="ramesh"):
    r = table().query(KeyConditionExpression=Key("PK").eq(pk(elder)))
    with table().batch_writer() as b:
        for i in r["Items"]: b.delete_item(Key={"PK": i["PK"], "SK": i["SK"]})
    seed(elder); return {"success": True}
