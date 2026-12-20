"""EventBridge Scheduler targets."""
import json, WinterGuard.backend.src.core as core


def tick_handler(event=None, context=None):
    """Runs every minute: processes due reminders and escalation deadlines (queries the due-index, no scans)."""
    acts = core.tick()
    print(json.dumps({"processed": acts}))
    return {"processed": len(acts)}


def daily_handler(event=None, context=None):
    """Runs at 09:00 IST: creates today's check-in (idempotent if EventBridge delivers twice)."""
    c = core.start_checkin("ramesh")
    print(json.dumps({"checkIn": c["checkInId"]}))
    return {"checkInId": c["checkInId"]}
