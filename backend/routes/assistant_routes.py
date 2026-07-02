from flask import (
    Blueprint,
    request,
    jsonify
)
from flask_jwt_extended import jwt_required, get_jwt_identity
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage

from ai.agent import llm
from ai.memory import (
    add_user_message,
    add_assistant_message,
    get_user_history,
    clear_user_history
)
from ai.tools import (
    get_offline_switches,
    get_highest_cpu_switch,
    get_critical_alerts,
    get_down_interfaces,
    get_fan_failures,
    get_temperature_alerts,
    get_switch_health_summary,
    get_network_health_summary,
    get_most_alerted_switch,
    get_all_switches_status
)

assistant_bp = Blueprint(
    "assistant",
    __name__
)

TOOL_MAP = [
    {
        "keywords": ["offline", "down switch", "switches offline"],
        "tool": get_offline_switches,
        "description": "Get offline switches"
    },
    {
        "keywords": ["cpu", "processor", "highest cpu", "cpu usage"],
        "tool": get_highest_cpu_switch,
        "description": "Get switch with highest CPU usage"
    },
    {
        "keywords": ["critical", "alert", "alarm", "active alert"],
        "tool": get_critical_alerts,
        "description": "Get critical alerts"
    },
    {
        "keywords": ["interface down", "port down", "down interface", "interfaces down", "ports down"],
        "tool": get_down_interfaces,
        "description": "Get down interfaces"
    },
    {
        "keywords": ["fan", "cooling", "fan failure", "fan status"],
        "tool": get_fan_failures,
        "description": "Get fan failures"
    },
    {
        "keywords": ["temperature", "temp", "hot", "overheating"],
        "tool": get_temperature_alerts,
        "description": "Get temperature alerts"
    },
    {
        "keywords": ["health summary", "network status", "network health", "summarize health", "overall health"],
        "tool": get_network_health_summary,
        "description": "Get network health summary"
    },
    {
        "keywords": ["switch status", "all switches", "list switches", "switches status"],
        "tool": get_all_switches_status,
        "description": "Get all switches status"
    },
    {
        "keywords": ["most alerted", "most alert", "highest alert", "frequent alerts"],
        "tool": get_most_alerted_switch,
        "description": "Get most alerted switch"
    },
    {
        "keywords": ["switch health", "health of switches", "health overview"],
        "tool": get_switch_health_summary,
        "description": "Get switch health summary"
    },
]

from models import (
    Switch,
    SwitchHealth,
    Alert,
    Interface,
    Fan,
    NetworkSettings,
    SystemLog,
    db as sqlalchemy_db
)

def mock_llm_response(message):
    message_lower = message.lower().strip()
    
    # 1. HELP / HELLO / INTRO
    words = message_lower.split()
    if any(kw in words for kw in ["help", "hi", "hello", "hey"]) or any(phrase in message_lower for phrase in ["what can you do", "capabilities", "guide"]):
        return (
            "👋 Hello! I am **NetBot**, your local network AI assistant.\n\n"
            "I have direct access to the live switch network database. You can ask me questions like:\n\n"
            "* 📊 **Switch Counts**: 'How many switches are there?' or 'List all switches'\n"
            "* 💻 **Performance**: 'Which switch has the highest CPU usage?' or 'Show CPU and memory'\n"
            "* 🌡️ **Temperature**: 'What is the temperature of all switches?' or 'Show overheating switches'\n"
            "* 🔌 **Interfaces**: 'Are there any down interfaces?' or 'Show port status'\n"
            "* 🌀 **Fans & Cooling**: 'Which fans are not working?' or 'Show fan failure status'\n"
            "* ⚠️ **Alerts**: 'Are there any active critical alerts?' or 'Show active alerts'\n"
            "* 📈 **Overall Summary**: 'Summarize the network health'"
        )

    # 2. NETWORK HEALTH SUMMARY
    if any(kw in message_lower for kw in ["summary", "summarize", "health summary", "network health", "overall health"]):
        try:
            switches = Switch.query.all()
            total_switches = len(switches)
            online_switches = sum(1 for s in switches if s.status == "ONLINE")
            offline_switches = sum(1 for s in switches if s.status == "OFFLINE")
            warning_switches = sum(1 for s in switches if s.status == "WARNING")
            critical_switches = sum(1 for s in switches if s.status == "CRITICAL")
            
            healths = SwitchHealth.query.all()
            avg_cpu = 0.0
            avg_mem = 0.0
            avg_temp = 0.0
            if healths:
                avg_cpu = sum(h.cpu_usage or 0 for h in healths) / len(healths)
                avg_mem = sum(h.memory_usage or 0 for h in healths) / len(healths)
                avg_temp = sum(h.temperature or 0 for h in healths) / len(healths)
                
            active_alerts = Alert.query.filter_by(resolved=False).count()
            down_ports = Interface.query.filter_by(operational_status="DOWN").count()
            failed_fans = Fan.query.filter(Fan.functional_status.notin_(["OK", "YES"])).count()
            
            # Decide overall status
            status_text = "🟢 **HEALTHY**"
            recommendation = "No actions required. All systems operating within normal parameters."
            if critical_switches > 0 or active_alerts > 5:
                status_text = "🔴 **CRITICAL**"
                recommendation = "Immediate attention required! Check critical alerts and offline devices."
            elif warning_switches > 0 or offline_switches > 0 or active_alerts > 0:
                status_text = "🟡 **WARNING**"
                recommendation = "Monitor warning/offline status. Investigate down ports or high temperature/CPU conditions."

            return (
                f"### 📈 Network Health Summary\n\n"
                f"**Overall Status**: {status_text}\n\n"
                f"**Switch Fleet Overview**:\n"
                f"* Total Configured: **{total_switches}**\n"
                f"  * 🟢 Online: **{online_switches}**\n"
                f"  * 🔴 Offline: **{offline_switches}**\n"
                f"  * 🟡 Warning/Critical: **{warning_switches + critical_switches}**\n\n"
                f"**Key Network Metrics**:\n"
                f"* Average CPU Usage: **{avg_cpu:.1f}%**\n"
                f"* Average Memory Usage: **{avg_mem:.1f}%**\n"
                f"* Average Temperature: **{avg_temp:.1f}°C**\n\n"
                f"**Active Issues**:\n"
                f"* Active Alerts: **{active_alerts}**\n"
                f"* Down Interfaces/Ports: **{down_ports}**\n"
                f"* Failed Fan Units: **{failed_fans}**\n\n"
                f"**Recommendation**: {recommendation}"
            )
        except Exception as e:
            return f"Error retrieving network health summary: {str(e)}"

    # 3. OFFLINE / DOWN SWITCHES SPECIFIC
    if any(kw in message_lower for kw in ["offline", "down switch", "switches offline"]):
        try:
            offline_switches = Switch.query.filter_by(status="OFFLINE").all()
            if not offline_switches:
                return "🟢 **All switches are currently ONLINE!** There are no offline switches."
            response_lines = ["🔴 **Offline Switches Detected**:\n"]
            for s in offline_switches:
                response_lines.append(f"* **{s.switch_name}** (IP: `{s.ip_address}`) | Location: `{s.location or 'N/A'}` | Uptime: `{s.uptime or 'N/A'}`")
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving offline switches: {str(e)}"

    # 4a. TEMPERATURE — check BEFORE generic switch list so "temperature of all switches" is caught here
    if any(kw in message_lower for kw in ["temp", "temperature", "hot", "overheating", "thermal"]):
        try:
            records = sqlalchemy_db.session.query(Switch, SwitchHealth).join(SwitchHealth, Switch.switch_id == SwitchHealth.switch_id).all()
            if not records:
                return "No temperature readings are currently available in the database."
                
            settings = NetworkSettings.query.first()
            temp_warn = settings.temp_warning_threshold if settings else 70.0
            temp_crit = settings.temp_critical_threshold if settings else 85.0
            
            response_lines = [
                "### 🌡️ Switch Temperature Readings:\n",
                f"_Warning Threshold: {temp_warn}°C | Critical Threshold: {temp_crit}°C_\n"
            ]
            
            overheating_list = []
            for s, h in records:
                temp = h.temperature or 0.0
                status_emoji = "🟢"
                if temp >= temp_crit:
                    status_emoji = "🔴"
                    overheating_list.append(f"**{s.switch_name}** ({temp}°C - CRITICAL)")
                elif temp >= temp_warn:
                    status_emoji = "🟡"
                    overheating_list.append(f"**{s.switch_name}** ({temp}°C - WARNING)")
                    
                response_lines.append(f"* **{s.switch_name}**: {status_emoji} **{temp:.1f}°C**")
                
            if overheating_list:
                response_lines.append(f"\n⚠️ **Overheating Warning**: The following switches exceed normal temperature thresholds:\n" + "\n".join(f"  * {item}" for item in overheating_list))
            else:
                response_lines.append("\n✅ All switches are running at normal operating temperatures.")
                
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving switch temperatures: {str(e)}"

    # 4b. CPU & MEMORY — check BEFORE generic switch list
    if any(kw in message_lower for kw in ["cpu", "processor", "memory", "ram", "performance"]):
        try:
            records = sqlalchemy_db.session.query(Switch, SwitchHealth).join(SwitchHealth, Switch.switch_id == SwitchHealth.switch_id).all()
            if not records:
                return "No performance metrics are currently available in the database."
                
            response_lines = ["### 💻 Switch CPU & Memory Performance:\n"]
            highest_cpu_val = -1
            highest_cpu_name = ""
            
            for s, h in records:
                cpu = h.cpu_usage or 0.0
                mem = h.memory_usage or 0.0
                if cpu > highest_cpu_val:
                    highest_cpu_val = cpu
                    highest_cpu_name = s.switch_name
                    
                cpu_indicator = "⚠️" if cpu > 80 else "🔴" if cpu > 90 else "🟢"
                mem_indicator = "⚠️" if mem > 80 else "🔴" if mem > 90 else "🟢"
                
                response_lines.append(
                    f"* **{s.switch_name}**:\n"
                    f"  * CPU Usage: {cpu_indicator} **{cpu:.1f}%**\n"
                    f"  * Memory Usage: {mem_indicator} **{mem:.1f}%**"
                )
                
            if highest_cpu_val > 0:
                response_lines.append(f"\n🔥 **Highest CPU usage**: **{highest_cpu_name}** at **{highest_cpu_val:.1f}%**.")
                
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving CPU & memory performance: {str(e)}"

    # 4c. FANS — check BEFORE generic switch list
    if any(kw in message_lower for kw in ["fan", "fans", "cooling", "fan status", "fan failure"]):
        try:
            failed_fans = sqlalchemy_db.session.query(Fan, Switch).join(Switch, Fan.switch_id == Switch.switch_id).filter(Fan.functional_status.notin_(["OK", "YES"])).all()
            total_fans = Fan.query.count()
            
            if not failed_fans:
                return f"🌀 All cooling fan units (**{total_fans}** total fans) are operating normally (**OK**)."
                
            response_lines = [
                f"⚠️ Cooling fan failures detected on **{len(failed_fans)}** units:\n"
            ]
            for f, s in failed_fans:
                response_lines.append(
                    f"* **{s.switch_name}**: Fan #{f.fan_number} (Chassis: `{f.chassis or 'N/A'}`) status is **{f.functional_status}**!\n"
                    f"  * Airflow: `{f.airflow or 'N/A'}` | Speed: `{f.speed or 0} RPM`"
                )
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving fan statuses: {str(e)}"

    # 4d. INTERFACES / PORTS — check BEFORE generic switch list
    if any(kw in message_lower for kw in ["interface", "interfaces", "port", "ports", "down port", "down interface"]):
        try:
            down_ports = sqlalchemy_db.session.query(Interface, Switch).join(Switch, Interface.switch_id == Switch.switch_id).filter(Interface.operational_status == "DOWN").all()
            total_ports = Interface.query.count()
            
            if not down_ports:
                return f"✅ All configured interfaces (**{total_ports}** ports total) across the switch fleet are **UP / OPERATIONAL**."
                
            response_lines = [
                f"🔌 There are **{len(down_ports)}** ports currently in a **DOWN** state (out of {total_ports} total ports):\n"
            ]
            switch_ports = {}
            for i, s in down_ports:
                if s.switch_name not in switch_ports:
                    switch_ports[s.switch_name] = []
                switch_ports[s.switch_name].append(i.interface_name)
                
            for s_name, ports in switch_ports.items():
                response_lines.append(f"* **{s_name}**: Down ports -> {', '.join(f'`{p}`' for p in ports)}")
                
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving interface statuses: {str(e)}"

    # 5. SWITCH COUNT & STATUS LIST (generic — after specific checks)
    if any(kw in message_lower for kw in ["how many switches", "total switches", "number of switches", "total no. of switches", "count of switches", "list switches", "all switches", "switches status", "switch list"]):
        try:
            switches = Switch.query.all()
            total_switches = len(switches)
            if total_switches == 0:
                return "There are currently no switches registered in the network database."
                
            response_lines = [
                f"There are currently **{total_switches}** switches registered in the network database:\n"
            ]
            for s in switches:
                status_emoji = "🟢" if s.status == "ONLINE" else "🔴" if s.status == "OFFLINE" else "🟡"
                response_lines.append(
                    f"* {status_emoji} **{s.switch_name}** (IP: `{s.ip_address}`)\n"
                    f"  * Model: `{s.model or 'Unknown'}` | Location: `{s.location or 'N/A'}`\n"
                    f"  * Status: **{s.status}** | Uptime: `{s.uptime or 'N/A'}`"
                )
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving switch count/status: {str(e)}"


    # 6. MOST ALERTED SWITCH
    if any(kw in message_lower for kw in ["most alerted", "most alert", "highest alert", "frequent alerts"]):
        try:
            from sqlalchemy import desc
            result = sqlalchemy_db.session.query(
                Switch, sqlalchemy_db.func.count(Alert.alert_id).label('alert_count')
            ).join(Alert, Switch.switch_id == Alert.switch_id).filter(Alert.resolved == False).group_by(Switch.switch_id).order_by(desc('alert_count')).first()
            
            if not result:
                return "There are no active alerts on any switch in the network."
                
            switch, count = result
            return f"🚨 The switch with the most active alerts is **{switch.switch_name}** (IP: `{switch.ip_address}`) with **{count}** active unresolved alerts."
        except Exception as e:
            return f"Error retrieving most alerted switch: {str(e)}"

    # 8. ACTIVE ALERTS / CRITICAL ALERTS
    if any(kw in message_lower for kw in ["alert", "alerts", "critical", "warning", "alarm", "alarms"]):
        try:
            alerts = sqlalchemy_db.session.query(Alert, Switch).join(Switch, Alert.switch_id == Switch.switch_id).filter(Alert.resolved == False).order_by(Alert.created_at.desc()).all()
            if not alerts:
                return "✅ **No active alerts!** All network switches are functioning normally and no alerts are pending."
                
            response_lines = [f"⚠️ Found **{len(alerts)}** active unresolved alerts:\n"]
            for a, s in alerts:
                sev_emoji = "🔴" if a.severity == "CRITICAL" else "🟡"
                created_str = a.created_at.strftime("%Y-%m-%d %H:%M:%S") if a.created_at else "N/A"
                response_lines.append(
                    f"* {sev_emoji} **{a.severity}** on **{s.switch_name}** ({s.ip_address})\n"
                    f"  * **Message**: {a.message}\n"
                    f"  * **Metric**: {a.metric_type or 'N/A'} (Value: `{a.metric_value or 'N/A'}`)\n"
                    f"  * **Detected At**: `{created_str}`"
                )
            return "\n".join(response_lines)
        except Exception as e:
            return f"Error retrieving active alerts: {str(e)}"


    # 9. GENERAL SWITCH FILTER (If a user mentions a specific switch name or IP)
    try:
        switches = Switch.query.all()
        for s in switches:
            if s.switch_name.lower() in message_lower or s.ip_address in message_lower:
                # Return detailed diagnostic for this single switch
                health = SwitchHealth.query.filter_by(switch_id=s.switch_id).first()
                cpu = health.cpu_usage if health else 0.0
                mem = health.memory_usage if health else 0.0
                temp = health.temperature if health else 0.0
                fan_status = health.fan_status if health else "OK"
                power_status = health.power_status if health else "NORMAL"
                
                alerts = Alert.query.filter_by(switch_id=s.switch_id, resolved=False).all()
                down_interfaces = Interface.query.filter_by(switch_id=s.switch_id, operational_status="DOWN").all()
                
                status_emoji = "🟢" if s.status == "ONLINE" else "🔴" if s.status == "OFFLINE" else "🟡"
                
                response = [
                    f"### 🖥️ Switch Diagnostics: **{s.switch_name}**\n",
                    f"* **Status**: {status_emoji} **{s.status}**",
                    f"* **IP Address**: `{s.ip_address}`",
                    f"* **Model**: `{s.model or 'N/A'}` | Location: `{s.location or 'N/A'}`",
                    f"* **Uptime**: `{s.uptime or 'N/A'}`",
                    f"\n**Performance Readings**:",
                    f"  * CPU Usage: **{cpu:.1f}%**",
                    f"  * Memory Usage: **{mem:.1f}%**",
                    f"  * Temperature: **{temp:.1f}°C**",
                    f"  * Fan Status: **{fan_status}** | Power Status: **{power_status}**",
                ]
                
                if alerts:
                    response.append(f"\n⚠️ **Active Alerts ({len(alerts)})**:")
                    for a in alerts:
                        response.append(f"  * [{a.severity}] {a.message}")
                else:
                    response.append("\n✅ No active alerts on this switch.")
                    
                if down_interfaces:
                    response.append(f"\n🔌 **Down Ports ({len(down_interfaces)})**:")
                    response.append(f"  * " + ", ".join(f"`{i.interface_name}`" for i in down_interfaces))
                else:
                    response.append("\n✅ All interfaces are operational.")
                    
                return "\n".join(response)
    except Exception as e:
        return f"Error retrieving switch diagnostics: {str(e)}"

    # 12. MOCK LLM DEFAULT FALLBACK
    return (
        f"I received your question: *\"{message}\"*.\n\n"
        f"Currently, I'm running in local **Mock LLM Diagnostic Mode** with live database access. "
        f"I couldn't identify the specific keyword or switch name in your request.\n\n"
        f"Could you please try asking one of these questions instead?\n"
        f"* *\"How many switches are configured in the network?\"*\n"
        f"* *\"Summarize the network health\"*\n"
        f"* *\"Show me active critical alerts\"*\n"
        f"* *\"Are there any down interfaces or port failures?\"*\n"
        f"* *\"What is the temperature of all switches?\"*\n"
        f"* *\"Which switch has the highest CPU usage?\"*"
    )

@assistant_bp.route(
    "/api/assistant/chat",
    methods=["POST"]
)
@jwt_required()
def chat():
    try:
        user_id = str(get_jwt_identity())
        data = request.get_json() or {}

        message = data.get("message", "").strip()
        if not message:
            return jsonify({"error": "Message is required"}), 400

        # Generate correct response from Mock LLM fallback
        reply_content = mock_llm_response(message)

        # Save exchange in user memory
        add_user_message(user_id, message)
        add_assistant_message(user_id, reply_content)

        return jsonify({
            "reply": reply_content
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500

@assistant_bp.route(
    "/api/assistant/test",
    methods=["GET"]
)
@jwt_required()
def test_jwt():

    return jsonify({

        "user_id":
        get_jwt_identity(),

        "status":
        "jwt working"

    })


@assistant_bp.route(
    "/api/assistant/clear",
    methods=["POST"]
)
@jwt_required()
def clear_chat():
    try:
        user_id = get_jwt_identity()
        clear_user_history(user_id)
        return jsonify({
            "message": "Chat history cleared successfully"
        }), 200
    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500