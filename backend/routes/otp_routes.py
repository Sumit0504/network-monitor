from flask import Blueprint, request, jsonify
from datetime import datetime, timedelta, timezone

from models import db, EmailOTP
from utils.email_service import (
    generate_otp,
    send_otp_email
)

# =====================================================
# BLUEPRINT
# =====================================================

otp_bp = Blueprint(
    "otp_bp",
    __name__
)

# =====================================================
# SEND OTP
# =====================================================

@otp_bp.route(
    "/api/auth/send-otp",
    methods=["POST"]
)
def send_otp():

    try:

        data = request.get_json()

        email = data.get("email")

        if not email:

            return jsonify({
                "error": "Email is required"
            }), 400

        otp = generate_otp()

        expiry = datetime.now(
            timezone.utc
        ) + timedelta(minutes=5)

        # =====================================
        # MARK OLD OTPS USED
        # =====================================

        EmailOTP.query.filter_by(
            email=email,
            is_used=False
        ).update({
            "is_used": True
        })

        # =====================================
        # SAVE NEW OTP
        # =====================================

        otp_record = EmailOTP(

            email=email,

            otp_code=otp,

            expires_at=expiry,

            is_used=False
        )

        db.session.add(
            otp_record
        )

        db.session.commit()

        # =====================================
        # SEND EMAIL
        # =====================================

        send_otp_email(
            email,
            otp
        )

        return jsonify({

            "message":
            "OTP sent successfully"

        }), 200

    except Exception as e:

        db.session.rollback()

        return jsonify({

            "error":
            str(e)

        }), 500


# =====================================================
# VERIFY OTP
# =====================================================

@otp_bp.route(
    "/api/auth/verify-otp",
    methods=["POST"]
)
def verify_otp():

    try:

        data = request.get_json()

        email = data.get("email")

        otp = data.get("otp")

        if not email or not otp:

            return jsonify({

                "error":
                "Email and OTP required"

            }), 400

        otp_record = (

            EmailOTP.query

            .filter_by(

                email=email,

                otp_code=otp,

                is_used=False

            )

            .order_by(

                EmailOTP.otp_id.desc()

            )

            .first()
        )

        if not otp_record:

            return jsonify({

                "error":
                "Invalid OTP"

            }), 400

        # =====================================
        # EXPIRY CHECK
        # =====================================

        if datetime.now(
            timezone.utc
        ) > otp_record.expires_at:

            return jsonify({

                "error":
                "OTP expired"

            }), 400

        # =====================================
        # MARK USED
        # =====================================

        otp_record.is_used = True

        db.session.commit()

        return jsonify({

            "message":
            "OTP verified successfully"

        }), 200

    except Exception as e:

        db.session.rollback()

        return jsonify({

            "error":
            str(e)

        }), 500