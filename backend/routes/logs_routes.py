from flask import Blueprint, jsonify
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

# =====================================================
# BLUEPRINT
# =====================================================

logs_bp = Blueprint(
    "logs_bp",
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
# GET LOGS
# =====================================================

@logs_bp.route(
    "/api/logs",
    methods=["GET"]
)
def get_logs():
    conn = None
    try:

        conn = get_db()

        with conn.cursor() as cursor:

            cursor.execute("""

                SELECT

                    l.log_id,
                    l.log_type,
                    l.severity,
                    l.message,
                    l.created_at,

                    s.switch_name,
                    s.ip_address

                FROM system_logs l

                LEFT JOIN switches s
                ON l.switch_id = s.switch_id

                ORDER BY l.created_at DESC

                LIMIT 100

            """)

            logs = cursor.fetchall()

            for l in logs:
                if l.get("created_at"):
                    l["created_at"] = l["created_at"].strftime("%Y-%m-%dT%H:%M:%SZ")

        return jsonify(logs)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

    finally:
        if conn:
            conn.close()