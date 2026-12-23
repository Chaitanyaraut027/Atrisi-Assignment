from fastapi import APIRouter, Depends
from app.core.config import settings
from app.core.security import verify_internal_api_key

router = APIRouter(prefix="/api/v1/models", dependencies=[Depends(verify_internal_api_key)])


@router.get("")
def list_models():
    return {
        "models": [
            {
                "name": "job_classifier",
                "provider": "gemini",
                "type": "generative_ai_classifier",
                "model": settings.GEMINI_MODEL,
                "trained": False,
            },
            {
                "name": "topic_classifier",
                "provider": "gemini",
                "type": "generative_ai_classifier",
                "model": settings.GEMINI_MODEL,
                "trained": False,
            },
            {
                "name": "tfidf_skill_matcher",
                "provider": "scikit-learn",
                "type": "TF-IDF + Cosine Similarity",
                "trained": False,
            },
            {
                "name": "recommendation_ranker",
                "provider": "deterministic",
                "type": "deterministic_baseline",
                "trained": False,
            },
        ]
    }
