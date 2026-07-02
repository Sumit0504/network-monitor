from flask import Blueprint, jsonify, request

import pymysql
import os

from dotenv import load_dotenv

load_dotenv()

# =====================================================
# BLUEPRINT
# =====================================================

settings_bp = Blueprint(

    "settings_bp",

    __name__
)

# =====================================================
# DATABASE CONNECTION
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
# GET SETTINGS
# =====================================================

@settings_bp.route(

    "/api/settings",

    methods=["GET"]
)
def get_settings():
    conn = None
    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                SELECT *

                FROM network_settings

                LIMIT 1

            """)

            settings = cursor.fetchone()

        return jsonify(settings), 200

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500

    finally:
        if conn:
            conn.close()

# =====================================================
# UPDATE SETTINGS
# =====================================================

@settings_bp.route(

    "/api/settings",

    methods=["PUT"]
)
def update_settings():
    conn = None
    try:

        data = request.get_json()

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                UPDATE network_settings

                SET

                    polling_interval = %s,

                    temp_warning_threshold = %s,

                    temp_critical_threshold = %s,

                    updated_at = CURRENT_TIMESTAMP

                WHERE setting_id = 1

            """, (

                data["polling_interval"],

                data["temp_warning_threshold"],

                data["temp_critical_threshold"]
            ))

            # Dynamically recalculate switch status and alerts based on the new thresholds
            cursor.execute("""
                SELECT h.switch_id, h.temperature, h.cpu_usage, s.switch_name, s.ip_address 
                FROM switch_health h
                JOIN switches s ON h.switch_id = s.switch_id
            """)
            health_records = cursor.fetchall()

            temp_warn = float(data["temp_warning_threshold"])
            temp_crit = float(data["temp_critical_threshold"])

            for h in health_records:
                switch_id = h["switch_id"]
                temperature = h["temperature"]
                cpu = h["cpu_usage"] or 0
                switch_name = h["switch_name"]
                ip = h["ip_address"]

                new_status = "ONLINE"
                temp_severity = None

                if temperature >= temp_warn:
                    new_status = "WARNING"
                    temp_severity = "WARNING"
                if temperature >= temp_crit:
                    new_status = "CRITICAL"
                    temp_severity = "CRITICAL"
                if cpu > 80:
                    new_status = "WARNING"
                if cpu > 90:
                    new_status = "CRITICAL"

                cursor.execute("""
                    UPDATE switches 
                    SET status = %s 
                    WHERE switch_id = %s
                """, (new_status, switch_id))

                if temp_severity:
                    cursor.execute("""
                        SELECT alert_id FROM alerts 
                        WHERE switch_id = %s AND metric_type = 'TEMPERATURE' AND resolved = 0
                    """, (switch_id,))
                    existing = cursor.fetchone()
                    if not existing:
                        cursor.execute("""
                            INSERT INTO alerts (switch_id, severity, metric_type, metric_value, message)
                            VALUES (%s, %s, 'TEMPERATURE', %s, %s)
                        """, (switch_id, temp_severity, str(temperature), f"High temperature detected on {switch_name}"))
                    else:
                        cursor.execute("""
                            UPDATE alerts 
                            SET severity = %s, metric_value = %s
                            WHERE alert_id = %s
                        """, (temp_severity, str(temperature), existing["alert_id"]))
                else:
                    cursor.execute("""
                        UPDATE alerts 
                        SET resolved = 1, resolved_at = CURRENT_TIMESTAMP, resolved_by = 'SYSTEM_SETTINGS'
                        WHERE switch_id = %s AND metric_type = 'TEMPERATURE' AND resolved = 0
                    """, (switch_id,))

            conn.commit()

        return jsonify({

            "message":
            "Settings updated successfully"

        }), 200

    except Exception as e:

        return jsonify({

            "error":
            str(e)

        }), 500

    finally:
        if conn:
            conn.close()