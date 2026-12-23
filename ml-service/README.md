# PlacementAI — Traditional ML Microservice (FastAPI + Scikit-learn)

An independently deployable Python FastAPI microservice for traditional machine learning tasks in PlacementAI, complementing the Node.js + Gemini generative AI backend.

## Responsibilities

- **Job & Preparation Topic Classification:** TF-IDF + Scikit-learn (`LogisticRegression`, `MultinomialNB`, `LinearSVC`) pipelines (`training/train_classifier.py`).
- **Traditional Skill Matching:** TF-IDF character n-gram vectorization + cosine similarity (`app/services/skill_matching_service.py`).
- **Recommendation Ranking Baseline:** Deterministic baseline (`app/services/recommendation_service.py`) until labelled historical student outcome data is available.

## Setup & Startup

```bash
cd ml-service
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

## Endpoints

- `GET /health` — Service readiness & model status.
- `GET /api/v1/models` — Loaded model metadata & versions.
- `POST /api/v1/classify/job` — Classify job announcement text.
- `POST /api/v1/classify/preparation-topic` — Classify preparation topic.
- `POST /api/v1/matching/skills` — TF-IDF + cosine similarity skill matching.
- `POST /api/v1/recommendations/rank` — Deterministic baseline topic ranking.

## Running Tests

```bash
cd ml-service
python -m pytest -v
```
