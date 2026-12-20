# 3-minute demo video script (limit: 3:00, YouTube published/unlisted)
Record the screen with `backend/demo-console/live.html` on the left and the AWS console tab ready. Say what is real: *"Every click here is a real API call."*

| Time | Show | Say |
|---|---|---|
| 0:00–0:20 | Website hero, then the demo console | Problem: older people living alone in cold waves; family can't watch constantly; normal reminders either spam or stay silent. WinterGuard escalates in steps. |
| 0:20–0:50 | Press **Send today's check-in**, don't answer | Reminder goes only to Ramesh, family is not disturbed. Then missed → incident → primary caregiver. |
| 0:50–1:25 | Timeline + notifications table | Backup caregiver alerted when nobody takes responsibility. Each row is one SNS publish with a MessageId; one record per incident + stage + recipient so there are no duplicate alerts. |
| 1:25–1:50 | **Acknowledge as Anita**, then **Record verified resolution** | Acknowledged is not resolved. Only the owner can close it with a verified outcome, otherwise it escalates again. |
| 1:50–2:10 | Reset → **Emergency help** | SOS skips all waiting. Both caregivers at once, and the screen tells the user to call 112. |
| 2:10–2:40 | AWS console: DynamoDB table + `due-index`, Lambda functions, EventBridge schedules (`rate(1 minute)`, 09:00 IST), SNS topic, CloudWatch logs | How AWS fits: EventBridge Scheduler wakes the escalation Lambda every minute; it queries the `due-index` GSI (no scans), applies conditional updates, SNS delivers. API Gateway + Lambda serve the app. Deployed with AWS SAM. |
| 2:40–3:00 | Back to the website | Learning: idempotency and conditional writes matter more than the happy path. Next: Cognito, real IMD cold-wave feed, Hindi/Bengali voice. |

Tips: set `DemoMode=true` so steps take seconds; refresh the DynamoDB console "Explore items" before recording; keep it under 3:00.
