from pydantic import BaseModel, Field


class SkillMatchRequest(BaseModel):
    student_skills: list[str] = Field(default_factory=list)
    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)


class SkillMatchItem(BaseModel):
    required_skill: str
    matched_student_skill: str
    similarity: float


class SkillMatchResponse(BaseModel):
    matched_skills: list[SkillMatchItem]
    related_skills: list[SkillMatchItem]
    missing_skills: list[str]
    matching_method: str
    disclaimer: str
