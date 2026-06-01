from flask import Blueprint, jsonify
import pymysql
import os

from dotenv import load_dotenv

from models import InterfaceStatusLog

load_dotenv()

# =====================================================
# BLUEPRINT
# =====================================================

interfaces_bp = Blueprint(
    "interfaces_bp",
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
# GET ALL INTERFACES
# =====================================================

@interfaces_bp.route(
    "/api/interfaces",
    methods=["GET"]
)
def get_interfaces():

    conn = None

    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                SELECT

                    i.interface_id,
                    i.switch_id,
                    i.interface_name,
                    i.operational_status,
                    i.last_changed,

                    s.switch_name,
                    s.ip_address,
                    s.switch_type

                FROM interfaces i

                JOIN switches s
                ON i.switch_id = s.switch_id

                ORDER BY
                    s.switch_name,
                    i.interface_name

            """)

            interfaces = cursor.fetchall()

        return jsonify(interfaces), 200

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

    finally:

        if conn:
            conn.close()

# =====================================================
# GET INTERFACES BY SWITCH
# =====================================================

@interfaces_bp.route(
    "/api/interfaces/<int:switch_id>",
    methods=["GET"]
)
def get_interfaces_by_switch(switch_id):

    conn = None

    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                SELECT

                    interface_id,
                    switch_id,
                    interface_name,
                    operational_status,
                    last_changed

                FROM interfaces

                WHERE switch_id = %s

                ORDER BY interface_name

            """, (switch_id,))

            interfaces = cursor.fetchall()

        return jsonify(interfaces), 200

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

    finally:

        if conn:
            conn.close()

# =====================================================
# GET INTERFACE STATUS HISTORY
# =====================================================

@interfaces_bp.route(
    "/api/interface-history/<int:interface_id>",
    methods=["GET"]
)
def get_interface_history(interface_id):

    try:

        logs = InterfaceStatusLog.query.filter_by(

            interface_id=interface_id

        ).order_by(

            InterfaceStatusLog.changed_at.desc()

        ).all()

        result = []

        for log in logs:

            result.append({

                "log_id": log.log_id,

                "interface_id": log.interface_id,

                "previous_status": log.previous_status,

                "current_status": log.current_status,

                "changed_at": log.changed_at
            })

        return jsonify(result), 200

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500