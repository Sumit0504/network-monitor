from collections import defaultdict

# In-memory dictionary mapping user_id -> list of message dicts:
# {"role": "user" | "assistant", "content": "..."}
_user_histories = defaultdict(list)

def add_user_message(user_id, message_content):
    _user_histories[user_id].append({"role": "user", "content": message_content})
    # Keep last 10 messages to avoid context overflow
    if len(_user_histories[user_id]) > 10:
        _user_histories[user_id] = _user_histories[user_id][-10:]

def add_assistant_message(user_id, reply_content):
    _user_histories[user_id].append({"role": "assistant", "content": reply_content})
    if len(_user_histories[user_id]) > 10:
        _user_histories[user_id] = _user_histories[user_id][-10:]

def get_user_history(user_id):
    return _user_histories[user_id]

def clear_user_history(user_id):
    if user_id in _user_histories:
        _user_histories[user_id] = []
