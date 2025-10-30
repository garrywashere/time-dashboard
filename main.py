from flask import Flask, jsonify, render_template
from datetime import datetime, timezone

app = Flask(__name__)

@app.route('/')
def index():
    return render_template("index.html")

@app.route('/api/time')
def api_time():
    now = datetime.now(timezone.utc).astimezone()
    return jsonify({
        "timestamp": now.isoformat(),
        "date": now.strftime("%A, %Y-%m-%d %Z"),
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)