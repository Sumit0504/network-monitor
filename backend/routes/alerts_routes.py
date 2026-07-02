from flask import Blueprint, jsonify
import pymysql
import os
from dotenv import load_dotenv
from models import Alert, db

load_dotenv()

# =====================================================
# BLUEPRINT
# =====================================================

alerts_bp = Blueprint(
    "alerts_bp",
    __name__
)

# =====================================================
# DATABASE
# =====================================================

def get_db():

    return pymysql.connect(

        host=os.getenv("DB_HOST"),

        user=os.getenv("DB_USER"),

        password=os.getenv("DB_PASSWORD"),

        database=os.getenv("DB_NAME"),

        cursorclass=pymysql.cursors.DictCursor
    )

# =====================================================
# GET ALERTS
# =====================================================

@alerts_bp.route(
    "/api/alerts",
    methods=["GET"]
)
def get_alerts():
    conn = None
    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                SELECT
                    a.alert_id,
                    a.severity,
                    a.metric_type,
                    a.metric_value,
                    a.message,
                    a.resolved,
                    a.resolved_at,
                    a.created_at,
                    s.switch_name,
                    s.ip_address

                FROM alerts a

                JOIN switches s
                ON a.switch_id = s.switch_id

                ORDER BY a.created_at DESC

            """)

            alerts = cursor.fetchall()

            for a in alerts:
                if a.get("created_at"):
                    a["created_at"] = a["created_at"].strftime("%Y-%m-%dT%H:%M:%SZ")
                if a.get("resolved_at"):
                    a["resolved_at"] = a["resolved_at"].strftime("%Y-%m-%dT%H:%M:%SZ")

        return jsonify(alerts)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

    finally:
        if conn:
            conn.close()

# =====================================================
# RESOLVE ALERT
# =====================================================

@alerts_bp.route(
    "/api/alerts/<int:alert_id>/resolve",
    methods=["PUT"]
)
def resolve_alert(alert_id):

    try:

        alert = Alert.query.get(alert_id)

        if not alert:

            return jsonify({
                "error": "Alert not found"
            }), 404

        alert.resolved = True

        db.session.commit()

        return jsonify({
            "message": "Alert resolved"
        }), 200

    except Exception as e:

        db.session.rollback()

        return jsonify({
            "error": str(e)
        }), 500