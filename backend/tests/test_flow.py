import os, sys, json, pytest, boto3
from moto import mock_aws
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
os.environ.update(AWS_ACCESS_KEY_ID="x", AWS_SECRET_ACCESS_KEY="x", AWS_DEFAULT_REGION="ap-south-1", TABLE_NAME="wg", DEMO_MODE="true")
import core, api

T0 = 1_800_000_000
CG1, CG2 = "CG-102", "CG-103"


@pytest.fixture(autouse=True)
def aws():
    with mock_aws():
        boto3.resource("dynamodb").create_table(
            TableName="wg", BillingMode="PAY_PER_REQUEST",
            AttributeDefinitions=[{"AttributeName": n, "AttributeType": t} for n, t in [("PK", "S"), ("SK", "S"), ("gsi1pk", "S"), ("gsi1sk", "N")]],
            KeySchema=[{"AttributeName": "PK", "KeyType": "HASH"}, {"AttributeName": "SK", "KeyType": "RANGE"}],
            GlobalSecondaryIndexes=[{"IndexName": "due-index", "KeySchema": [{"AttributeName": "gsi1pk", "KeyType": "HASH"}, {"AttributeName": "gsi1sk", "KeyType": "RANGE"}], "Projection": {"ProjectionType": "ALL"}}])
        os.environ["TOPIC_ARN"] = boto3.client("sns").create_topic(Name="wg")["TopicArn"]
        yield


def incs(): return core.state()["incidents"]
def notifs(): return core.state()["notifications"]
def stages(): return [n["stage"] for n in notifs()]


def test_safe_checkin_never_alerts_family():
    core.start_checkin(ts=T0)
    r = core.respond(response="SAFE", request_id="a", ts=T0 + 3)
    assert r["status"] == "COMPLETED"
    assert core.tick(T0 + 500) == [] and incs() == []
    assert set(stages()) == {"CHECKIN"}


def test_missed_checkin_escalates_progressively_and_stops_spamming():
    core.start_checkin(ts=T0)
    assert core.tick(T0 + 5) == []                                   # not due yet
    assert core.tick(T0 + 11)[0].startswith("REMINDER")
    assert incs() == []                                              # family not disturbed by the reminder
    assert core.tick(T0 + 26)[0].startswith("PRIMARY_ALERT")
    assert core.tick(T0 + 26) == []                                  # running the scheduler twice does nothing
    assert core.tick(T0 + 47)[0].startswith("SECONDARY_ALERT")
    assert core.tick(T0 + 68)[0].startswith("VERIFY")
    assert core.tick(T0 + 94)[0].startswith("HOLD")
    assert core.tick(T0 + 999) == []                                 # no endless alerts; incident stays open
    i = incs()[0]
    assert i["status"] == "ESCALATED" and i["stage"] == "AWAITING_MANUAL_VERIFICATION"
    keys = [n["key"] for n in notifs()]
    assert len(keys) == len(set(keys))                               # one record per incident+stage+recipient
    assert all(n["status"] == "PUBLISHED" and n["snsMessageId"] != "-" for n in notifs())


def test_sos_bypasses_all_waiting_and_returns_emergency_number():
    r = core.respond(response="SOS", request_id="s1", ts=T0)
    assert r["emergencyNumber"] == "112"
    assert sorted(n["recipientId"] for n in notifs() if n["stage"] == "URGENT") == [CG1, CG2]
    assert incs()[0]["priority"] == "URGENT"


def test_duplicate_request_creates_no_second_incident():
    a = core.respond(response="SOS", request_id="dup", ts=T0)
    b = core.respond(response="SOS", request_id="dup", ts=T0 + 1)
    assert b["duplicate"] and b["incidentId"] == a["incidentId"]
    assert len(incs()) == 1
    assert len([n for n in notifs() if n["stage"] == "URGENT"]) == 2


def test_acknowledged_is_not_resolved_and_deadline_escalates():
    core.start_checkin(ts=T0); core.tick(T0 + 11); core.tick(T0 + 26)
    iid = incs()[0]["incidentId"]
    core.acknowledge("ramesh", iid, CG1, ts=T0 + 30)
    assert incs()[0]["status"] == "ACKNOWLEDGED"
    with pytest.raises(core.ApiError) as e: core.resolve("ramesh", iid, CG2, "IN_PERSON", ts=T0 + 31)
    assert e.value.status == 409                                     # someone else cannot close it
    assert core.tick(T0 + 56)[0].startswith("RESOLUTION_OVERDUE")    # acknowledged but never verified -> backup alerted
    assert any(n["stage"] == "RESOLUTION_OVERDUE" and n["recipientId"] == CG2 for n in notifs())


def test_full_lifecycle_resolution_and_unauthorised_caregiver():
    core.start_checkin(ts=T0); core.tick(T0 + 11); core.tick(T0 + 26)
    iid = incs()[0]["incidentId"]
    with pytest.raises(core.ApiError) as e: core.acknowledge("ramesh", iid, "CG-999")
    assert e.value.status == 403
    core.acknowledge("ramesh", iid, CG1, ts=T0 + 30)
    with pytest.raises(core.ApiError): core.resolve("ramesh", iid, CG1, "MAGIC")
    core.resolve("ramesh", iid, CG1, "IN_PERSON", "Visited, all fine", ts=T0 + 40)
    i = incs()[0]
    assert i["status"] == "RESOLVED" and i["resolvedBy"] == CG1
    assert core.tick(T0 + 9999) == []


def test_late_response_closes_missed_incident_but_not_sos():
    core.start_checkin(ts=T0); core.tick(T0 + 11); core.tick(T0 + 26)
    r = core.respond(response="SAFE", request_id="late", ts=T0 + 35)
    assert "family has been told" in r["message"]
    assert incs()[0]["status"] == "RESOLVED" and incs()[0]["resolvedBy"] == "ELDER"
    core.respond(response="SOS", request_id="x", ts=T0 + 100)
    iid = [i for i in incs() if i["type"] == "SOS"][0]["incidentId"]
    core.start_checkin(ts=T0 + 200)
    core.respond(response="SAFE", request_id="y", ts=T0 + 201)
    assert [i for i in incs() if i["incidentId"] == iid][0]["status"] != "RESOLVED"


def test_duplicate_scheduler_event_creates_one_checkin():
    a = core.start_checkin(ts=T0); b = core.start_checkin(ts=T0 + 1)
    assert a["checkInId"] == b["checkInId"]


def test_http_layer_and_validation():
    ev = lambda m, p, b=None: {"requestContext": {"http": {"method": m}}, "rawPath": p, "body": json.dumps(b or {})}
    assert api.handler(ev("GET", "/health"))["statusCode"] == 200
    assert api.handler(ev("POST", "/checkins/respond", {"response": "NOPE"}))["statusCode"] == 400
    assert api.handler(ev("POST", "/incidents/INC-x/acknowledge", {"caregiverId": "CG-102"}))["statusCode"] == 404
    assert api.handler(ev("GET", "/state"))["statusCode"] == 200
    assert api.handler(ev("GET", "/nothing"))["statusCode"] == 404
