from flask import Blueprint, jsonify

from models import (
    Switch,
    SwitchHealth
)

from sqlalchemy import func

from models import db

# =====================================================
# BLUEPRINT
# =====================================================

switch_bp = Blueprint(
    "switch_bp",
    __name__
)

# =====================================================
# GET ALL SWITCHES
# =====================================================

@switch_bp.route(
    "/api/switches",
    methods=["GET"]
)
def get_switches():

    switches = Switch.query.all()

    result = []

    for sw in switches:

        result.append({

            "switch_id": sw.switch_id,

            "switch_name": sw.switch_name,

            "ip_address": sw.ip_address,

            "switch_type": sw.switch_type,

            "model": sw.model,

            "status": sw.status,

            "location": sw.location,

            "uptime": sw.uptime
        })

    return jsonify(result)

# =====================================================
# SWITCH STATUS SUMMARY
# =====================================================

@switch_bp.route(
    "/api/switch-status",
    methods=["GET"]
)
def switch_status():

    try:

        switches = Switch.query.all()

        result = []

        for sw in switches:

            # =========================================
            # GET HEALTH
            # =========================================

            health = SwitchHealth.query.filter_by(
                switch_id=sw.switch_id
            ).first()

            cpu = 0
            memory = 0
            temperature = 0

            if health:

                cpu = health.cpu_usage
                memory = health.memory_usage
                temperature = health.temperature

            # =========================================
            # CALCULATE STATUS
            # =========================================

            calculated_status = "ONLINE"

            if cpu > 80 or temperature > 45:

                calculated_status = "WARNING"

            if cpu > 90 or temperature > 60:

                calculated_status = "CRITICAL"

            # =========================================
            # RESPONSE
            # =========================================

            result.append({

                "switch_id": sw.switch_id,

                "switch_name": sw.switch_name,

                "ip_address": sw.ip_address,

                "switch_type": sw.switch_type,

                "model": sw.model,

                "status": calculated_status,

                "cpu_usage": cpu,

                "memory_usage": memory,

                "temperature": temperature
            })

        return jsonify(result)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500