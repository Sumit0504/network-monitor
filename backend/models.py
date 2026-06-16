from flask_sqlalchemy import SQLAlchemy

from datetime import datetime, timezone


db = SQLAlchemy()

# =====================================================
# USERS
# =====================================================

class User(db.Model):

    __tablename__ = "users"

    user_id = db.Column(
        db.Integer,
        primary_key=True
    )

    username = db.Column(
        db.String(50),
        unique=True,
        nullable=False
    )

    email = db.Column(
        db.String(120),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    role = db.Column(
        db.Enum("ADMIN", "OPERATOR"),
        default="OPERATOR"
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    is_verified = db.Column(
        db.Boolean,
        default=False
    )

# =====================================================
# SWITCHES
# =====================================================

class Switch(db.Model):

    __tablename__ = "switches"

    switch_id = db.Column(
        db.Integer,
        primary_key=True
    )

    switch_name = db.Column(
        db.String(100),
        nullable=False
    )

    ip_address = db.Column(
        db.String(45),
        unique=True
    )

    switch_type = db.Column(
        db.Enum("CORE", "EDGE")
    )

    model = db.Column(
        db.String(100)
    )

    firmware_version = db.Column(
        db.String(100)
    )

    uptime = db.Column(
        db.String(100)
    )

    location = db.Column(
        db.String(100)
    )

    status = db.Column(
        db.Enum(
            "ONLINE",
            "OFFLINE",
            "WARNING",
            "CRITICAL"
        ),
        default="ONLINE"
    )

# =====================================================
# ALERT MODEL
# =====================================================

class Alert(db.Model):

    __tablename__ = "alerts"

    alert_id = db.Column(
        db.Integer,
        primary_key=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    severity = db.Column(
        db.String(20)
    )

    metric_type = db.Column(
        db.String(50)
    )

    metric_value = db.Column(
        db.String(50)
    )

    message = db.Column(
        db.Text
    )

    resolved = db.Column(
        db.Boolean,
        default=False
    )

    resolved_by = db.Column(
        db.String(100)
    )

    resolved_at = db.Column(
        db.DateTime
    )

    created_at = db.Column(
        db.DateTime,
        default=db.func.current_timestamp()
    )

# =====================================================
# CURRENT SWITCH HEALTH
# =====================================================

class SwitchHealth(db.Model):

    __tablename__ = "switch_health"

    health_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id"),
        unique=True
    )

    cpu_usage = db.Column(
        db.Float
    )

    memory_usage = db.Column(
        db.Float
    )

    temperature = db.Column(
        db.Float
    )

    fan_status = db.Column(
        db.Enum("ON", "OFF", "FAILED"),
        default="ON"
    )

    power_status = db.Column(
        db.Enum("NORMAL", "FAIL"),
        default="NORMAL"
    )

    checked_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

# =====================================================
# HEALTH HISTORY LOGS
# =====================================================

class SwitchHealthLog(db.Model):

    __tablename__ = "switch_health_logs"

    log_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    cpu_usage = db.Column(
        db.Float
    )

    memory_usage = db.Column(
        db.Float
    )

    temperature = db.Column(
        db.Float
    )

    fan_status = db.Column(
        db.String(20)
    )

    power_status = db.Column(
        db.String(20)
    )

    logged_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

# =====================================================
# INTERFACES
# =====================================================

class Interface(db.Model):

    __tablename__ = "interfaces"

    __table_args__ = (
        db.UniqueConstraint(
            "switch_id",
            "interface_name",
            name="uq_switch_interface"
        ),
    )

    interface_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    interface_name = db.Column(
        db.String(50)
    )

    operational_status = db.Column(
        db.String(20)
    )

    last_changed = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

class Fan(db.Model):

    __tablename__ = "fans"

    __table_args__ = (
        db.UniqueConstraint(
            "switch_id",
            "fan_number",
            name="uq_switch_fan"
        ),
    )

    fan_id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    chassis = db.Column(
        db.String(50)
    )

    fan_number = db.Column(
        db.Integer
    )

    functional_status = db.Column(
        db.String(20)
    )

    speed = db.Column(
        db.Integer
    )

    airflow = db.Column(
        db.String(50)
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
    
class InterfaceStatusLog(db.Model):

    __tablename__ = "interface_status_logs"

    log_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    interface_id = db.Column(
        db.Integer,
        db.ForeignKey(
            "interfaces.interface_id"
        )
    )

    previous_status = db.Column(
        db.String(20)
    )

    current_status = db.Column(
        db.String(20)
    )

    changed_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

# =====================================================
# NETWORK ALERTS
# =====================================================

class NetworkAlert(db.Model):

    __tablename__ = "network_alerts"

    alert_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    severity = db.Column(
        db.String(20)
    )

    alert_type = db.Column(
        db.String(50)
    )

    metric_value = db.Column(
        db.Float
    )

    message = db.Column(
        db.Text
    )

    resolved = db.Column(
        db.Boolean,
        default=False
    )

    resolved_at = db.Column(
        db.DateTime
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

# =====================================================
# SYSTEM LOGS
# =====================================================

class SystemLog(db.Model):

    __tablename__ = "system_logs"

    log_id = db.Column(
        db.BigInteger,
        primary_key=True,
        autoincrement=True
    )

    switch_id = db.Column(
        db.Integer,
        db.ForeignKey("switches.switch_id")
    )

    log_type = db.Column(
        db.String(50)
    )

    severity = db.Column(
        db.String(20)
    )

    message = db.Column(
        db.Text
    )

    details = db.Column(
        db.Text
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

# =====================================================
# NETWORK SETTINGS
# =====================================================

class NetworkSettings(db.Model):

    __tablename__ = "network_settings"

    setting_id = db.Column(
        db.Integer,
        primary_key=True
    )

    polling_interval = db.Column(
        db.Integer,
        default=60
    )

    temp_warning_threshold = db.Column(
        db.Float,
        default=70.0
    )

    temp_critical_threshold = db.Column(
        db.Float,
        default=85.0
    )

    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=datetime.utcnow
    )


class EmailOTP(db.Model):

    __tablename__ = "email_otps"

    otp_id = db.Column(
        db.Integer,
        primary_key=True
    )

    email = db.Column(
        db.String(120),
        nullable=False
    )

    otp_code = db.Column(
        db.String(6),
        nullable=False
    )

    expires_at = db.Column(
        db.DateTime,
        nullable=False
    )

    is_used = db.Column(
        db.Boolean,
        default=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

