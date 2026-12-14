from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "FasalDoctor API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Primary Database: PostgreSQL
    DATABASE_URL: str = (
        "postgresql+psycopg://fasaldoctor:fasaldoctor_pass@localhost:5432/fasaldoctor"
    )

    # JWT Configuration
    JWT_SECRET_KEY: str = "dev-secret-change-before-production-fasaldoctor-2026"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # CORS
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://localhost:8081,http://localhost:19006,*"

    # File Storage
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_MB: int = 10
    PUBLIC_BASE_URL: str = "http://localhost:8000"

    # AI / External Integrations
    MOBILENETV2_MODEL_PATH: str = ""
    MOBILENETV2_LABELS_PATH: str = ""

    FASTER_WHISPER_ENABLED: bool = False
    FASTER_WHISPER_MODEL_SIZE: str = "base"
    FASTER_WHISPER_DEVICE: str = "cpu"
    FASTER_WHISPER_COMPUTE_TYPE: str = "int8"

    WEATHER_PROVIDER: str = "open-meteo"
    OPENWEATHER_API_KEY: str = ""

    LLM_PROVIDER: str = "auto"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-2.0-flash"
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"

    SEED_DEMO_DATA: bool = True

    @property
    def cors_origin_list(self) -> List[str]:
        origins = [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]
        return origins or ["*"]

    @property
    def upload_path(self) -> Path:
        p = Path(self.UPLOAD_DIR)
        if not p.is_absolute():
            p = Path(__file__).resolve().parents[2] / p
        p.mkdir(parents=True, exist_ok=True)
        return p


@lru_cache
def get_settings() -> Settings:
    return Settings()
