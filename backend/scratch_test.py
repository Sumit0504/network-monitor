from app import app
from flask_jwt_extended import create_access_token
from models import db, User

with app.app_context():
    # Find a user or create one
    user = User.query.first()
    if not user:
        user = User(username="testuser", email="test@test.com", password_hash="123", role="OPERATOR", is_verified=True)
        db.session.add(user)
        db.session.commit()
    
    # Generate token
    token = create_access_token(identity=str(user.user_id))
    print("TOKEN:", token)
    
    # Call using test client
    client = app.test_client()
    res = client.post("/api/assistant/chat", 
                      headers={"Authorization": f"Bearer {token}"},
                      json={"message": "Which switch is offline?"})
    print("STATUS CODE:", res.status_code)
    print("RESPONSE DATA:", res.get_data(as_text=True))
