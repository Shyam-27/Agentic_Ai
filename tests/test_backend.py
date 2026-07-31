import pytest
from fastapi.testclient import TestClient
from backend.main import app
from backend.database import init_db

@pytest.fixture(autouse=True)
def setup_database():
    init_db()

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "app_name" in data

def test_session_lifecycle():
    # 1. Create Session
    create_res = client.post("/api/sessions", json={"title": "Test Session", "llm_provider": "ollama", "llm_model": "llama3.2"})
    assert create_res.status_code == 201
    sess_data = create_res.json()
    session_id = sess_data["session_id"]
    assert sess_data["title"] == "Test Session"

    # 2. Get Session Details
    get_res = client.get(f"/api/sessions/{session_id}")
    assert get_res.status_code == 200
    assert get_res.json()["session_id"] == session_id

    # 3. List Sessions
    list_res = client.get("/api/sessions")
    assert list_res.status_code == 200
    assert any(s["session_id"] == session_id for s in list_res.json())

    # 4. Delete Session
    del_res = client.delete(f"/api/sessions/{session_id}")
    assert del_res.status_code == 204

def test_settings_models():
    res = client.get("/api/settings/models")
    assert res.status_code == 200
    data = res.json()
    assert "providers" in data
    assert "ollama" in data["providers"]
