import os
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

# =====================================================
# BLUEPRINT
# =====================================================

monitor_bp = Blueprint("monitor_bp", __name__)

# Path must match TRIGGER_FILE in Net.py
TRIGGER_FILE = "/tmp/nexus_run_now.flag"

# =====================================================
# MANUAL TRIGGER
# =====================================================

@monitor_bp.route("/api/monitor/run", methods=["POST"])
@jwt_required()
def trigger_run():
    """
    Write a flag file that Net.py polls every 5 s.
    Net.py will break out of its sleep and run a full
    monitoring cycle immediately.
    """
    try:
        with open(TRIGGER_FILE, "w") as f:
            f.write("1")
        return jsonify({"message": "Monitoring cycle triggered. Results will appear in ~30 seconds."}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
