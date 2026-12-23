import sys
from fastapi import APIRouter
from app.core.config import settings

router = APIRouter()


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "python_version": sys.version.split()[0],
        "models": {
            "job_classifier": {
                "provider": "gemini",
                "type": "generative_ai_classifier",
                "model": settings.GEMINI_MODEL,
                "trained": False,
                "ready": True,
            },
            "topic_classifier": {
                "provider": "gemini",
                "type": "generative_ai_classifier",
                "model": settings.GEMINI_MODEL,
                "trained": False,
                "ready": True,
            },
            "tfidf_skill_matcher": {"ready": True, "type": "stateless-tfidf"},
        },
        "ready": True,
    }
