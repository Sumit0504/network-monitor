from flask import Blueprint, jsonify
from models import SwitchHealthLog

# =====================================================
# BLUEPRINT
# =====================================================

health_bp = Blueprint(
    "health_bp",
    __name__
)

# =====================================================
# GET HEALTH HISTORY
# =====================================================

@health_bp.route(
    "/api/health-history/<int:switch_id>",
    methods=["GET"]
)
def get_health_history(switch_id):

    try:

        logs = (
            SwitchHealthLog.query
            .filter_by(switch_id=switch_id)
            .order_by(
                SwitchHealthLog.checked_at.asc()
            )
            .all()
        )

        result = []

        for log in logs:

            result.append({

                "log_id":
                log.log_id,

                "cpu_usage":
                log.cpu_usage,

                "memory_usage":
                log.memory_usage,

                "temperature":
                log.temperature,

                "fan_status":
                log.fan_status,

                "logged_at":
                log.checked_at.strftime("%Y-%m-%dT%H:%M:%S") if log.checked_at else None,

                "checked_at":
                log.checked_at.strftime("%Y-%m-%dT%H:%M:%S") if log.checked_at else None
            })

        return jsonify(result), 200

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500