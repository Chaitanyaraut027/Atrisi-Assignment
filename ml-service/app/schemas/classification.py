from pydantic import BaseModel, Field


class JobClassificationRequest(BaseModel):
    text: str = Field(..., min_length=5, max_length=50000)
    company: str | None = None
    role: str | None = None


class TopicClassificationRequest(BaseModel):
    topic: str = Field(..., min_length=2, max_length=500)


class ClassificationResponse(BaseModel):
    predicted_category: str
    confidence: float | None = None
    model_version: str
    method: str = "gemini"
    status: str = "success"
