from flask import Blueprint, jsonify, request

from models import (
    Switch,
    SwitchHealth,
    NetworkSettings,
    Alert,
    SwitchHealthLog,
    Interface,
    InterfaceStatusLog,
    Fan,
    SystemLog,
    db
)

# =====================================================
# BLUEPRINT
# =====================================================

switch_bp = Blueprint(
    "switch_bp",
    __name__
)

# =====================================================
# GET ALL SWITCHES
# =====================================================

@switch_bp.route(
    "/api/switches",
    methods=["GET"]
)
def get_switches():

    switches = Switch.query.all()

    result = []

    for sw in switches:

        result.append({

            "switch_id": sw.switch_id,

            "switch_name": sw.switch_name,

            "ip_address": sw.ip_address,

            "switch_type": sw.switch_type,

            "model": sw.model,

            "status": sw.status,

            "location": sw.location,

            "uptime": sw.uptime
        })

    return jsonify(result)

# =====================================================
# SWITCH STATUS SUMMARY
# =====================================================

@switch_bp.route(
    "/api/switch-status",
    methods=["GET"]
)
def switch_status():

    try:

        switches = Switch.query.all()

        result = []

        for sw in switches:

            # =========================================
            # GET HEALTH
            # =========================================

            health = SwitchHealth.query.filter_by(
                switch_id=sw.switch_id
            ).first()

            cpu = 0
            memory = 0
            temperature = 0

            if health:

                cpu = health.cpu_usage
                memory = health.memory_usage
                temperature = health.temperature

            # =========================================
            # CALCULATE STATUS
            # =========================================

            # Load dynamic thresholds
            settings = NetworkSettings.query.first()
            temp_warn = settings.temp_warning_threshold if settings else 45.0
            temp_crit = settings.temp_critical_threshold if settings else 60.0

            calculated_status = "ONLINE"

            if cpu > 80 or temperature >= temp_warn:

                calculated_status = "WARNING"

            if cpu > 90 or temperature >= temp_crit:

                calculated_status = "CRITICAL"

            # =========================================
            # RESPONSE
            # =========================================

            result.append({

                "switch_id": sw.switch_id,

                "switch_name": sw.switch_name,

                "ip_address": sw.ip_address,

                "switch_type": sw.switch_type,

                "model": sw.model,

                "status": calculated_status,

                "cpu_usage": cpu,

                "memory_usage": memory,

                "temperature": temperature
            })

        return jsonify(result)

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

# =====================================================
# ADD / REMOVE SWITCH HELPERS & ROUTES
# =====================================================

import re
def is_valid_ip(ip):
    pattern = r"^25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$"
    return bool(re.match(pattern, ip))

@switch_bp.route("/api/switches/add", methods=["POST"])
def add_switch():
    try:
        data = request.get_json() or {}
        ip = data.get("ip_address", "").strip()

        if not ip:
            return jsonify({"error": "IP address is required"}), 400

        # Validate IP address format
        if not is_valid_ip(ip):
            return jsonify({"error": "Invalid IP address format"}), 400

        # Check if switch already exists
        existing = Switch.query.filter_by(ip_address=ip).first()
        if existing:
            return jsonify({"error": f"Switch with IP {ip} already exists"}), 400

        # Create new switch
        last_octet = ip.split(".")[-1]
        switch_name = f"EDGE-SW-{last_octet}"
        new_switch = Switch(
            switch_name=switch_name,
            ip_address=ip,
            switch_type="EDGE",
            model="Alcatel OS6900",
            status="OFFLINE",
            uptime="N/A",
            location="N/A"
        )
        db.session.add(new_switch)
        db.session.flush() # gets new_switch.switch_id

        # Create initialized SwitchHealth record
        new_health = SwitchHealth(
            switch_id=new_switch.switch_id,
            cpu_usage=0.0,
            memory_usage=0.0,
            temperature=0.0,
            fan_status="ON",
            power_status="NORMAL"
        )
        db.session.add(new_health)

        # Log system event
        new_log = SystemLog(
            switch_id=new_switch.switch_id,
            log_type="CONFIG",
            severity="INFO",
            message=f"New switch {switch_name} ({ip}) added to monitoring."
        )
        db.session.add(new_log)

        db.session.commit()
        return jsonify({"message": f"Switch {switch_name} ({ip}) added successfully"}), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@switch_bp.route("/api/switches/remove", methods=["POST"])
def remove_switch():
    try:
        data = request.get_json() or {}
        ip = data.get("ip_address", "").strip()

        if not ip:
            return jsonify({"error": "IP address is required"}), 400

        # Find the switch
        switch = Switch.query.filter_by(ip_address=ip).first()
        if not switch:
            return jsonify({"error": f"Switch with IP {ip} not found"}), 404

        switch_id = switch.switch_id
        switch_name = switch.switch_name

        # Prevent removing the main Core Switch (192.168.10.98)
        if ip == "192.168.10.98":
            return jsonify({"error": "Cannot remove the primary Core Switch"}), 400

        # Delete dependent records
        Alert.query.filter_by(switch_id=switch_id).delete()
        SwitchHealth.query.filter_by(switch_id=switch_id).delete()
        SwitchHealthLog.query.filter_by(switch_id=switch_id).delete()
        
        # Interfaces and InterfaceStatusLog depend on interfaces
        interfaces = Interface.query.filter_by(switch_id=switch_id).all()
        for interface in interfaces:
            InterfaceStatusLog.query.filter_by(interface_id=interface.interface_id).delete()
        Interface.query.filter_by(switch_id=switch_id).delete()
        
        Fan.query.filter_by(switch_id=switch_id).delete()
        SystemLog.query.filter_by(switch_id=switch_id).delete()

        # Delete the switch itself
        db.session.delete(switch)

        # Log system event (without switch_id since it's deleted)
        new_log = SystemLog(
            log_type="CONFIG",
            severity="WARNING",
            message=f"Switch {switch_name} ({ip}) and all associated health data were removed."
        )
        db.session.add(new_log)

        db.session.commit()
        return jsonify({"message": f"Switch {switch_name} ({ip}) removed successfully"}), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500