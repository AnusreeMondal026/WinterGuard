"""API Gateway (HTTP API, payload v2) -> Lambda router."""
import json, os
from decimal import Decimal
import WinterGuard.backend.src.core as core

HDR = {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type"}


def _enc(o):
    if isinstance(o, Decimal): return int(o) if o == o.to_integral_value() else float(o)
    raise TypeError


def _resp(code, body): return {"statusCode": code, "headers": HDR, "body": json.dumps(body, default=_enc)}


def handler(event, context=None):
    http = event.get("requestContext", {}).get("http", {})
    method, path = http.get("method", "GET"), event.get("rawPath", "/").rstrip("/") or "/"
    q = event.get("queryStringParameters") or {}
    elder = q.get("elder", "ramesh")
    try:
        body = json.loads(event.get("body") or "{}")
        demo = os.environ.get("DEMO_MODE", "true").lower() == "true"
        parts = path.strip("/").split("/")
        if method == "OPTIONS": return _resp(204, {})
        if method == "GET" and path == "/health": return _resp(200, {"ok": True, "service": "winterguard"})
        if method == "GET" and path == "/state": return _resp(200, core.state(elder))
        if method == "POST" and path == "/checkins/start": return _resp(200, core.start_checkin(elder))
        if method == "POST" and path == "/checkins/respond":
            return _resp(200, core.respond(elder, body.get("response"), body.get("requestId")))
        if method == "POST" and len(parts) == 3 and parts[0] == "incidents" and parts[2] == "acknowledge":
            return _resp(200, core.acknowledge(elder, parts[1], body.get("caregiverId")))
        if method == "POST" and len(parts) == 3 and parts[0] == "incidents" and parts[2] == "resolve":
            return _resp(200, core.resolve(elder, parts[1], body.get("caregiverId"), body.get("method"), body.get("notes", "")))
        if method == "POST" and path == "/admin/tick" and demo: return _resp(200, {"actions": core.tick()})
        if method == "POST" and path == "/admin/reset" and demo: return _resp(200, core.reset(elder))
        return _resp(404, {"error": "Not found"})
    except core.ApiError as e:
        return _resp(e.status, {"error": e.message})
    except json.JSONDecodeError:
        return _resp(400, {"error": "Invalid JSON"})
