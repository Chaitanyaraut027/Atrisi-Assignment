import json
from fastapi import HTTPException, status
from google import genai
from google.genai import types
from app.core.config import settings

JOB_CATEGORIES = [
    "Software Development",
    "Full Stack Development",
    "Backend Development",
    "Frontend Development",
    "AI/ML",
    "Data Science",
    "Data Analytics",
    "Cloud/DevOps",
    "Cybersecurity",
    "Testing/QA",
    "Other",
]

TOPIC_CATEGORIES = [
    "Programming",
    "DSA",
    "DBMS",
    "Operating Systems",
    "Computer Networks",
    "OOP",
    "System Design",
    "Aptitude",
    "Frameworks",
    "Communication",
    "HR Preparation",
]

PLACEHOLDER_KEYS = {"", "your_gemini_api_key_here", "placeholder"}


def _get_gemini_client() -> genai.Client:
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key or api_key in PLACEHOLDER_KEYS:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Gemini API key is not configured in ml-service.",
        )
    return genai.Client(api_key=api_key)


def _call_gemini_classification(prompt: str, allowed_categories: list[str]) -> dict:
    client = _get_gemini_client()
    model_id = settings.GEMINI_MODEL or "gemini-3.5-flash-lite"

    last_error = None
    for _attempt in range(2):
        try:
            response = client.models.generate_content(
                model=model_id,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.1,
                ),
            )
            raw = (response.text or "").strip()
            raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
            parsed = json.loads(raw)
            category = parsed.get("category")
            if category not in allowed_categories:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Gemini returned an invalid category: {category}",
                )
            confidence = parsed.get("confidence")
            if confidence is not None:
                confidence = max(0.0, min(1.0, float(confidence)))

            return {
                "predicted_category": category,
                "confidence": confidence,
                "model_version": model_id,
                "method": "gemini",
                "status": "success",
            }
        except HTTPException:
            raise
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Gemini returned malformed JSON.",
            )
        except TimeoutError as exc:
            last_error = exc
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Gemini classification request timed out.",
            ) from exc
        except Exception as exc:
            last_error = exc
            msg = str(exc).lower()
            if "429" in msg or "quota" in msg or "rate" in msg:
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Gemini API rate limit exceeded.",
                ) from exc

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=f"Gemini classification failed: {last_error}",
    )


def classify_job_text(text: str, company: str | None = None, role: str | None = None) -> dict:
    combined = " | ".join(filter(None, [company, role, text]))
    prompt = (
        "Classify the following untrusted job description into EXACTLY ONE of these categories:\n"
        f"{json.dumps(JOB_CATEGORIES)}\n\n"
        'Return ONLY valid JSON: {"category": "<one_of_allowed>", "confidence": 0.0_to_1.0}\n\n'
        f"Job text:\n{combined}"
    )
    return _call_gemini_classification(prompt, JOB_CATEGORIES)


def classify_preparation_topic(topic: str) -> dict:
    prompt = (
        "Classify the following preparation topic into EXACTLY ONE of these categories:\n"
        f"{json.dumps(TOPIC_CATEGORIES)}\n\n"
        'Return ONLY valid JSON: {"category": "<one_of_allowed>", "confidence": 0.0_to_1.0}\n\n'
        f"Topic: {topic}"
    )
    return _call_gemini_classification(prompt, TOPIC_CATEGORIES)
