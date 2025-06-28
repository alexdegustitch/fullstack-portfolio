from flask import Flask, request, jsonify
from flask_cors import CORS
import subprocess, json

app = Flask(__name__)

# allow every origin (or restrict with origins=["http://localhost:3000"])
CORS(app, resources={r"/run/*": {"origins": "*"}})

@app.post("/run/dots-boxes")
def run_dots_boxes():
    payload = json.dumps(request.json)

    try:
        result = subprocess.run(
            ["/apps/dots-boxes/run.sh", payload],
            capture_output=True,
            text=True,
            check=False      # keep going even if Java exits ≠ 0
        )
        return jsonify(
            output=result.stdout.strip(),
            error=result.stderr.strip()
        )
    except Exception as e:
        return jsonify(error=str(e)), 500
