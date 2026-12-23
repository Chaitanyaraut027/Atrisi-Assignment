from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.schemas.recommendation import (
    RecommendationRankRequest,
    RecommendationRankResponse,
)
from app.services.recommendation_service import rank_topics_baseline

router = APIRouter(prefix="/api/v1/recommendations", dependencies=[Depends(verify_internal_api_key)])


@router.post("/rank", response_model=RecommendationRankResponse)
def rank_recommendations(payload: RecommendationRankRequest):
    return rank_topics_baseline(payload.topics)
