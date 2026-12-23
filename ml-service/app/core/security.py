from fastapi import Header, HTTPException, status
from app.core.config import settings


def verify_internal_api_key(x_api_key: str | None = Header(default=None)):
    expected = (settings.ML_SERVICE_API_KEY or "").strip()
    if not expected:
        return True
    if x_api_key != expected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing internal service API key.",
        )
    return True
