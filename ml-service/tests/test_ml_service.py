from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient
from app.core.config import settings
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["models"]["job_classifier"]["provider"] == "gemini"
    assert body["models"]["job_classifier"]["type"] == "generative_ai_classifier"
    assert body["models"]["job_classifier"]["trained"] is False


def test_models_endpoint():
    res = client.get("/api/v1/models")
    assert res.status_code == 200
    models = res.json()["models"]
    assert len(models) == 4
    assert models[0]["provider"] == "gemini"
    assert models[2]["provider"] == "scikit-learn"
    assert models[3]["provider"] == "deterministic"


def test_classify_job_success():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(
        text='{"category": "Backend Development", "confidence": 0.92}'
    )

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/job",
            json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
        )

    assert res.status_code == 200
    data = res.json()
    assert data["predicted_category"] == "Backend Development"
    assert data["method"] == "gemini"
    assert data["status"] == "success"


def test_classify_topic_success():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(
        text='{"category": "DSA", "confidence": 0.95}'
    )

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/preparation-topic",
            json={"topic": "Binary Search Trees and Graph Traversal"},
        )

    assert res.status_code == 200
    assert res.json()["predicted_category"] == "DSA"
    assert res.json()["method"] == "gemini"


def test_classify_empty_text_returns_422():
    res = client.post("/api/v1/classify/job", json={"text": ""})
    assert res.status_code == 422


def test_classify_missing_api_key_returns_500():
    settings.GEMINI_API_KEY = ""
    res = client.post(
        "/api/v1/classify/job",
        json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
    )
    assert res.status_code == 500


def test_classify_malformed_gemini_json_returns_422():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(text="{ bad json")

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/job",
            json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
        )
    assert res.status_code == 422


def test_classify_invalid_category_returns_422():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.return_value = SimpleNamespace(
        text='{"category": "NonExistentCategory", "confidence": 0.5}'
    )

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/job",
            json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
        )
    assert res.status_code == 422


def test_classify_gemini_timeout_returns_504():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = TimeoutError("Timed out")

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/job",
            json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
        )
    assert res.status_code == 504


def test_classify_gemini_rate_limit_returns_429():
    settings.GEMINI_API_KEY = "test-gemini-key"
    mock_client = MagicMock()
    mock_client.models.generate_content.side_effect = Exception("429 Quota exceeded")

    with patch("app.services.classification_service.genai.Client", return_value=mock_client):
        res = client.post(
            "/api/v1/classify/job",
            json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
        )
    assert res.status_code == 429


def test_internal_api_key_auth_failure_returns_401():
    settings.ML_SERVICE_API_KEY = "secret-internal-key"
    res = client.post(
        "/api/v1/classify/job",
        json={"text": "Hiring Backend Engineer with Node.js and PostgreSQL"},
    )
    settings.ML_SERVICE_API_KEY = ""
    assert res.status_code == 401


def test_tfidf_skill_matching_exact_and_missing():
    res = client.post(
        "/api/v1/matching/skills",
        json={
            "student_skills": ["JavaScript", "React"],
            "required_skills": ["javascript", "PostgreSQL"],
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["matching_method"] == "tfidf-cosine-similarity"
    assert len(data["matched_skills"]) == 1
    assert data["missing_skills"] == ["PostgreSQL"]


def test_recommendations_baseline():
    res = client.post(
        "/api/v1/recommendations/rank",
        json={
            "topics": [
                {"topic": "SQL", "priority_score": 85},
                {"topic": "HTML", "priority_score": 30},
            ]
        },
    )
    assert res.status_code == 200
    assert res.json()["ranked_topics"][0]["topic"] == "SQL"
