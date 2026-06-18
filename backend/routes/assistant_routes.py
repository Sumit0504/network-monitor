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

@assistant_bp.route(
    "/api/assistant/chat",
    methods=["POST"]
)
@jwt_required()
def chat():

    try:
        print("=== CHAT HIT ===")
        user_id = str(get_jwt_identity())
        print("USER ID:", user_id)
        data = request.get_json() or {}


        message = data.get("message", "").strip()
        if not message:
            return jsonify({"error": "Message is required"}), 400

        message_lower = message.lower()

        # 1. Match tool based on keywords
        matched_tool = None
        for item in TOOL_MAP:
            if any(keyword in message_lower for keyword in item["keywords"]):
                matched_tool = item["tool"]
                break

        # 2. Prepare system prompt and history
        messages_to_send = [
            SystemMessage(content=(
                "You are NetBot, a helpful Network Monitoring Assistant. "
                "You have live access to network switch data. "
                "Use the provided Data to answer the User Question directly, short, and concisely. "
                "Do not mention database queries, raw table structures, or SQL commands in your answer."
            ))
        ]

        # Get previous conversation memory for this user
        history = get_user_history(user_id)
        for msg in history:
            if msg["role"] == "user":
                messages_to_send.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                messages_to_send.append(AIMessage(content=msg["content"]))

        # 3. Call tool if matched and format the user input
        if matched_tool:
            try:
                result = matched_tool()
            except Exception as tool_err:
                result = f"Error retrieving data: {str(tool_err)}"
            
            current_content = f"""User Question: {message}

Data:
{result}"""
        else:
            current_content = message

        messages_to_send.append(HumanMessage(content=current_content))

        # 4. Invoke the LLM
        response = llm.invoke(messages_to_send)

        # 5. Save the exchange in user memory (saving raw user question)
        add_user_message(user_id, message)
        add_assistant_message(user_id, response.content)

        return jsonify({
            "reply": response.content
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