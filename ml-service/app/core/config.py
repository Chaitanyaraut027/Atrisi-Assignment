from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    ML_SERVICE_PORT: int = 8001
    ML_SERVICE_ENV: str = "development"
    ML_SERVICE_API_KEY: str = ""
    ML_ARTIFACTS_DIR: str = "artifacts"
    ML_TFIDF_SIMILARITY_THRESHOLD: float = 0.45
    ALLOWED_ORIGINS: str = "http://localhost:5000"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"


settings = Settings()
