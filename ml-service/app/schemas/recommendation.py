from pydantic import BaseModel, Field


class RecommendationTopicInput(BaseModel):
    topic: str
    priority_score: float = 50.0
    category: str | None = None


class RecommendationRankRequest(BaseModel):
    topics: list[RecommendationTopicInput] = Field(default_factory=list)
    job_category: str | None = None


class RecommendationRankResponse(BaseModel):
    ranked_topics: list[RecommendationTopicInput]
    algorithm: str
    model_version: str
    note: str
