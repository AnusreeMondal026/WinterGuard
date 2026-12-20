"""Run the SAME Lambda code locally for development (no AWS account). DynamoDB/SNS are emulated by moto.
    pip install -r backend/requirements-dev.txt && python backend/local_server.py   ->  http://localhost:8787
For the real thing use `sam build && sam deploy --guided` (see README)."""
import os, sys, json, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
os.environ.update(AWS_ACCESS_KEY_ID="local", AWS_SECRET_ACCESS_KEY="local", AWS_DEFAULT_REGION="ap-south-1", TABLE_NAME="winterguard", DEMO_MODE="true")
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "src"))
import boto3
from moto import mock_aws

with mock_aws():
    boto3.resource("dynamodb").create_table(
        TableName="winterguard", BillingMode="PAY_PER_REQUEST",
        AttributeDefinitions=[{"AttributeName": n, "AttributeType": t} for n, t in [("PK", "S"), ("SK", "S"), ("gsi1pk", "S"), ("gsi1sk", "N")]],
        KeySchema=[{"AttributeName": "PK", "KeyType": "HASH"}, {"AttributeName": "SK", "KeyType": "RANGE"}],
        GlobalSecondaryIndexes=[{"IndexName": "due-index", "KeySchema": [{"AttributeName": "gsi1pk", "KeyType": "HASH"}, {"AttributeName": "gsi1sk", "KeyType": "RANGE"}], "Projection": {"ProjectionType": "ALL"}}])
    os.environ["TOPIC_ARN"] = boto3.client("sns").create_topic(Name="winterguard")["TopicArn"]
    import api, core

    def loop():                              # stands in for the EventBridge Scheduler minute tick
        while True:
            time.sleep(2)
            try: core.tick()
            except Exception as e: print("tick error", e)
    threading.Thread(target=loop, daemon=True).start()

    class H(BaseHTTPRequestHandler):
        def _go(self):
            u = urlparse(self.path); n = int(self.headers.get("content-length") or 0)
            q = dict(x.split("=", 1) for x in u.query.split("&") if "=" in x)
            ev = {"requestContext": {"http": {"method": self.command}}, "rawPath": u.path, "queryStringParameters": q,
                  "body": self.rfile.read(n).decode() if n else ""}
            r = api.handler(ev); b = r["body"].encode()
            self.send_response(r["statusCode"])
            for k, v in r["headers"].items(): self.send_header(k, v)
            self.send_header("Access-Control-Allow-Methods", "GET,POST,OPTIONS"); self.send_header("Content-Length", str(len(b)))
            self.end_headers(); self.wfile.write(b)
        do_GET = do_POST = do_OPTIONS = _go
        def log_message(self, *a): pass

    print("WinterGuard local API on http://localhost:8787  (open backend/demo-console/live.html?api=http://localhost:8787)")
    ThreadingHTTPServer(("0.0.0.0", 8787), H).serve_forever()
