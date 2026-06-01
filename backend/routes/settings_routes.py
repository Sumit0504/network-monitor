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

        conn.close()

# =====================================================
# UPDATE SETTINGS
# =====================================================

@settings_bp.route(

    "/api/settings",

    methods=["PUT"]
)
def update_settings():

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

        conn.close()