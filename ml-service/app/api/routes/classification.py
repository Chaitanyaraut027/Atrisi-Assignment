from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.schemas.classification import (
    ClassificationResponse,
    JobClassificationRequest,
    TopicClassificationRequest,
)
from app.services.classification_service import (
    classify_job_text,
    classify_preparation_topic,
)

router = APIRouter(prefix="/api/v1/classify", dependencies=[Depends(verify_internal_api_key)])


@router.post("/job", response_model=ClassificationResponse)
def classify_job(payload: JobClassificationRequest):
    return classify_job_text(payload.text, payload.company, payload.role)


@router.post("/preparation-topic", response_model=ClassificationResponse)
def classify_topic(payload: TopicClassificationRequest):
    return classify_preparation_topic(payload.topic)
