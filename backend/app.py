from flask import Flask, request, jsonify

from flask_cors import CORS

from flask_bcrypt import Bcrypt

from flask_socketio import SocketIO

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)

from sqlalchemy.exc import IntegrityError

from config import Config

# =====================================================
# IMPORT DATABASE
# =====================================================

from models import db, User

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

# =====================================================
# INIT BCRYPT
# =====================================================

bcrypt = Bcrypt(app)

# =====================================================
# INIT JWT
# =====================================================

jwt = JWTManager(app)

# =====================================================
# SOCKET IO
# =====================================================

socketio = SocketIO(

    app,

    cors_allowed_origins="*",

    async_mode="threading"
)

# =====================================================
# REGISTER BLUEPRINTS
# =====================================================

app.register_blueprint(
    switch_bp
)

app.register_blueprint(
    alerts_bp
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

# =====================================================
# HOME ROUTE
# =====================================================

@app.route("/")
def home():

    return jsonify({

        "message":
        "Flask Backend Running Successfully"

    })

# =====================================================
# REGISTER USER
# =====================================================

@app.route(
    "/api/auth/register",
    methods=["POST"]
)
def register():

    data = request.get_json()

    hashed_password = bcrypt.generate_password_hash(

        data["password"]

    ).decode("utf-8")

    user = User(

        username=data["username"],

        email=data["email"],

        password_hash=hashed_password,

        role="OPERATOR"
    )

    try:

        db.session.add(user)

        db.session.commit()

        return jsonify({

            "message":
            "User registered successfully"

        }), 201

    except IntegrityError:

        db.session.rollback()

        return jsonify({

            "error":
            "Username or email already exists"

        }), 400

# =====================================================
# LOGIN
# =====================================================

@app.route(
    "/api/auth/login",
    methods=["POST"]
)
def login():

    data = request.get_json()

    email = data.get("email")

    password = data.get("password")

    user = User.query.filter_by(

        email=email

    ).first()

    if not user:

        return jsonify({

            "error":
            "Invalid email"

        }), 401

    if not bcrypt.check_password_hash(

        user.password_hash,

        password
    ):

        return jsonify({

            "error":
            "Invalid password"

        }), 401

    access_token = create_access_token(

        identity=str(user.user_id)
    )

    return jsonify({

        "access_token":
        access_token,

        "username":
        user.username,

        "role":
        user.role
    })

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

    with app.app_context():

        db.create_all()

    socketio.run(

        app,

        host="0.0.0.0",

        port=5000,

        debug=True,

        allow_unsafe_werkzeug=True
    )