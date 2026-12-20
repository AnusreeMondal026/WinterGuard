# WinterGuard architecture (what is actually built)

```mermaid
flowchart LR
  U[Ramesh / caregivers<br/>live.html] -->|HTTPS| APIGW[Amazon API Gateway<br/>HTTP API]
  APIGW --> API[Lambda: ApiFunction]
  SCH1[EventBridge Scheduler<br/>rate 1 minute] --> ESC[Lambda: EscalationFunction]
  SCH2[EventBridge Scheduler<br/>cron 09:00 Asia/Kolkata] --> DAILY[Lambda: DailyCheckInFunction]
  API & ESC & DAILY <--> DDB[(Amazon DynamoDB<br/>single table + due-index GSI)]
  API & ESC & DAILY -->|publish| SNS[Amazon SNS topic]
  SNS --> MAIL[Verified e-mail / SMS recipients]
  ESC -. errors .-> CW[CloudWatch Logs + Alarm] -.-> SNS
```

| AWS service | Role in WinterGuard |
|---|---|
| EventBridge Scheduler | `rate(1 minute)` escalation tick and a 09:00 IST (`Asia/Kolkata`) daily check-in |
| Lambda (3 functions, Python 3.12) | API, escalation engine, daily check-in creator. Same `core.py` for all |
| API Gateway (HTTP API) | Public REST API with CORS and throttling |
| DynamoDB | Single table, PK per person; `due-index` GSI lists work that is due, so no table scans. On-demand billing, TTL, point-in-time recovery, encryption at rest |
| SNS | Caregiver and elder notifications. Every publish keeps its MessageId, failures are recorded |
| CloudWatch | Lambda logs plus an alarm that notifies when the escalation Lambda errors |
| IAM | Least-privilege roles generated from SAM policy templates (table CRUD + publish to this topic only) |
| AWS SAM (open source) | `sam validate`, `sam build`, `sam deploy` for the whole stack from `backend/template.yaml` |

## Escalation state machine
```
check-in sent ──+10s──> reminder (elder only)
              ──+25s──> MISSED -> incident(PRIMARY) -> notify primary
incident PRIMARY   ──no ack in 20s──> SECONDARY -> notify backup
incident SECONDARY ──+20s──────────> VERIFY    -> urgent welfare verification (both)
incident VERIFY    ──+25s──────────> HOLD      -> stop automatic alerts, incident stays OPEN
ACKNOWLEDGED       ──no verified outcome by deadline──> RESOLUTION_OVERDUE -> alert the other caregiver
SOS                -> primary + secondary alerted immediately (no waiting), 112 shown to the user
```
Timings above are the demo values (seconds). With `DemoMode=false` they become 30 / 60 minutes (see `REAL_TIMINGS`) and `/admin/*` routes are disabled.

## Anti-spam and correctness rules (all covered by `backend/tests`)
* **Unique notification per incident + stage + recipient**: conditional `PutItem` (`attribute_not_exists`).
* **Duplicate request / double click**: `requestId` stored with a conditional write, the original result is returned.
* **Duplicate scheduler event**: creating a check-in while one is pending returns the existing one; every transition is a conditional update on `stage`/`version`, so running the Lambda twice is harmless.
* **Acknowledged is not resolved**: only the caregiver who took responsibility can record a verified outcome; otherwise a deadline escalates to the other caregiver.
* **Late response** closes a *missed-check-in* incident, but a routine "I am okay" never closes a *help/SOS* incident.
* **Unlinked caregiver** gets HTTP 403. DynamoDB TTL is used only for cleanup, never as an escalation timer.

## Honest limits
No authentication yet (production: Amazon Cognito + per-caregiver authorisation). Demo mode exposes `/admin/reset` and `/admin/tick`. SNS e-mail needs a one-time confirmation click; SMS to India needs sandbox-verified numbers/DLT registration. Timings are prototype defaults, not clinically validated. This is a welfare tool, not an emergency service.
