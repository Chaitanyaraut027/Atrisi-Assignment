from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.schemas.matching import SkillMatchRequest, SkillMatchResponse
from app.services.skill_matching_service import match_skills_tfidf

router = APIRouter(prefix="/api/v1/matching", dependencies=[Depends(verify_internal_api_key)])


@router.post("/skills", response_model=SkillMatchResponse)
def match_skills(payload: SkillMatchRequest):
    return match_skills_tfidf(
        payload.student_skills,
        payload.required_skills,
        payload.preferred_skills,
    )
