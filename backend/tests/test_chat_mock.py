import os
import sys

from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
from main import AI_FALLBACK, AI_MOCK, OPENROUTER_API_KEY, SESSIONS, app


def test_chat_mock_returns_suggested_updates(monkeypatch):
    monkeypatch.setattr("main.OPENROUTER_API_KEY", "test-key")
    monkeypatch.setattr("main.AI_MOCK", True)
    monkeypatch.setattr("main.AI_FALLBACK", True)

    SESSIONS.clear()
    client = TestClient(app)

    login_response = client.post(
        "/api/login",
        json={"username": "user", "password": "password"},
    )
    assert login_response.status_code == 200

    chat_response = client.post(
        "/api/chat",
        json={"message": "Suggest board updates."},
    )
    assert chat_response.status_code == 200

    data = chat_response.json()
    assert data["reply"].startswith("Mock AI:")
    assert isinstance(data.get("suggested_updates"), list)
    assert len(data["suggested_updates"]) >= 1

    move_update = data["suggested_updates"][0]
    assert move_update["op"] == "move"
    assert move_update["cardId"]
    assert move_update["toColumnId"] == "col-progress"

    create_update = data["suggested_updates"][1]
    assert create_update["op"] == "create"
    assert create_update["card"]["title"] == "Investigate AI connectivity"
    assert create_update["toColumnId"] == "col-backlog"
