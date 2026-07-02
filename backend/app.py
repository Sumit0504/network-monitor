from flask import Flask, request, jsonify

from flask_cors import CORS

from flask_bcrypt import Bcrypt



# from flask_socketio import SocketIO

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)

from datetime import (
    datetime,
    timedelta,
    timezone
)

from utils.email_service import (
    generate_otp,
    send_otp_email
)

from routes.assistant_routes import (
    assistant_bp
)
print("ASSISTANT BLUEPRINT REGISTERED")
from extensions import mail

from sqlalchemy.exc import IntegrityError


from config import Config

# =====================================================
# IMPORT DATABASE
# =====================================================

from models import User, EmailOTP, db


# =====================================================
# IMPORT ROUTES
# =====================================================

from routes.switch_routes import switch_bp

from routes.alerts_routes import alerts_bp

from routes.logs_routes import logs_bp

from routes.interfaces_routes import interfaces_bp

from routes.fan_routes import fans_bp

from routes.settings_routes import settings_bp

from routes.health_routes import health_bp

from routes.otp_routes import otp_bp

from routes.monitor_routes import monitor_bp


# =====================================================
# CREATE FLASK APP
# =====================================================

app = Flask(__name__)


app.config.from_object(Config)
app.register_blueprint(settings_bp)

# =====================================================
# ENABLE CORS
# =====================================================

CORS(app)

# =====================================================
# INIT DATABASE
# =====================================================

db.init_app(app)
with app.app_context():
    db.create_all()

# =====================================================
# INIT BCRYPT
# =====================================================

bcrypt = Bcrypt(app)

mail.init_app(app)
# =====================================================
# INIT JWT
# =====================================================

jwt = JWTManager(app)

# =====================================================
# SOCKET IO
# =====================================================

# socketio = SocketIO(
#     app,
#     cors_allowed_origins="*",
#     async_mode="threading"
# )

# =====================================================
# REGISTER BLUEPRINTS
# =====================================================
app.register_blueprint(
    otp_bp
)

app.register_blueprint(
    switch_bp
)

app.register_blueprint(
    alerts_bp
)

app.register_blueprint(
    assistant_bp
)

app.register_blueprint(
    logs_bp
)

app.register_blueprint(
    interfaces_bp
)

app.register_blueprint(
    fans_bp
)

app.register_blueprint(
    health_bp
)

app.register_blueprint(
    monitor_bp
)


# =====================================================
# HOME ROUTE
# =====================================================

@app.route("/")
def home():

    return jsonify({

        "message":
        "Flask Backend Running Successfully"

    })


@app.route("/debug-mail")
def debug_mail():

    import os

    return {
        "MAIL_SERVER": os.getenv("MAIL_SERVER"),
        "MAIL_PORT": os.getenv("MAIL_PORT"),
        "MAIL_USERNAME": os.getenv("MAIL_USERNAME"),
        "MAIL_DEFAULT_SENDER": os.getenv("MAIL_DEFAULT_SENDER")
    }
# =====================================================
# SMTP TEST ROUTE
# =====================================================
@app.route("/debug-jwt")
@jwt_required()
def debug_jwt():
    return {
        "user": get_jwt_identity()
    }

@app.route("/debug-routes")
def debug_routes():

    routes = []

    for rule in app.url_map.iter_rules():
        routes.append(str(rule))

    return {
        "routes": routes
    }

@app.route("/test-mail")
def test_mail():

    from flask_mail import Message

    try:

        msg = Message(
            subject="SMTP Test",
            recipients=["hjxbadboy@gmail.com"]
        )

        msg.body = "SMTP working successfully"

        mail.send(msg)

        return jsonify({
            "status": "success"
        })

    except Exception as e:

        return jsonify({
            "status": "failed",
            "error": str(e)
        }), 500

# =====================================================
# REGISTER USER
# =====================================================

@app.route(
    "/api/auth/register",
    methods=["POST"]
)
def register():

    try:

        data = request.get_json()

        email = data["email"].strip().lower()

        username = data["username"].strip()

        password = data["password"]

        # =====================================
        # CHECK EXISTING USER
        # =====================================

        existing_user = User.query.filter(
            (User.email == email) |
            (User.username == username)
        ).first()

        if existing_user:

            return jsonify({

                "error":
                "Username or email already exists"

            }), 400

        # =====================================
        # HASH PASSWORD
        # =====================================

        hashed_password = bcrypt.generate_password_hash(

            password

        ).decode("utf-8")

        # =====================================
        # CREATE USER
        # =====================================

        user = User(

            username=username,

            email=email,

            password_hash=hashed_password,

            role="OPERATOR",

            is_verified=False
        )

        db.session.add(user)

        db.session.commit()

        # =====================================
        # SEND OTP
        # =====================================

        otp = generate_otp()

        expiry = datetime.now() + timedelta(minutes=5)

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

        send_otp_email(
            email,
            otp
        )

        return jsonify({

            "message":
            "Registration successful. OTP sent.",

            "email":
            email

        }), 201

    except IntegrityError:

        db.session.rollback()

        return jsonify({

            "error":
            "Username or email already exists"

        }), 400

    except Exception as e:

        db.session.rollback()

        return jsonify({

            "error":
            str(e)

        }), 500

@app.route(
    "/api/auth/verify-registration-otp",
    methods=["POST"]
)
def verify_registration_otp():

    try:

        data = request.get_json()

        email = data.get("email")
        otp = data.get("otp")

        if not email or not otp:

            return jsonify({
                "error": "Email and OTP required"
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
                "error": "Invalid OTP"
            }), 400

        if datetime.now() > otp_record.expires_at:

            return jsonify({
                "error": "OTP expired"
            }), 400

        user = User.query.filter_by(
            email=email
        ).first()

        if not user:

            return jsonify({
                "error": "User not found"
            }), 404

        otp_record.is_used = True
        user.is_verified = True

        db.session.commit()

        access_token = create_access_token(
            identity=str(user.user_id)
        )

        return jsonify({

            "message":
            "Registration completed",

            "access_token":
            access_token,

            "username":
            user.username,

            "role":
            user.role

        }), 200

    except Exception as e:

        db.session.rollback()

        return jsonify({
            "error": str(e)
        }), 500
    
# =====================================================
# LOGIN
# =====================================================

@app.route(
    "/api/auth/login",
    methods=["POST"]
)
def login():

    try:

        data = request.get_json()

        email = data.get("email")
        password = data.get("password")

        user = User.query.filter_by(
            email=email
        ).first()

        if not user:

            return jsonify({
                "error": "Invalid email"
            }), 401

        if not bcrypt.check_password_hash(
            user.password_hash,
            password
        ):

            return jsonify({
                "error": "Invalid password"
            }), 401

        if not user.is_verified:

            return jsonify({
                "error":
                "Please verify your email first"
            }), 403

        access_token = create_access_token(
            identity=str(user.user_id)
        )

        return jsonify({

            "message":
            "Login successful",

            "access_token":
            access_token,

            "username":
            user.username,

            "role":
            user.role

        }), 200

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500
# =====================================================
# CURRENT USER
# =====================================================

@app.route(
    "/api/auth/me",
    methods=["GET"]
)
@jwt_required()
def me():

    current_user_id = get_jwt_identity()

    user = User.query.get(
        current_user_id
    )

    if not user:

        return jsonify({

            "error":
            "User not found"

        }), 404

    return jsonify({

        "user_id":
        user.user_id,

        "username":
        user.username,

        "email":
        user.email,

        "role":
        user.role
    })

# =====================================================
# MAIN
# =====================================================

if __name__ == "__main__":
    app.run(
    host="0.0.0.0",
    port=5000
)