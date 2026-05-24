"""
AI Service Configuration.
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment."""

    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4")
    ai_service_api_key: str = os.getenv("AI_SERVICE_API_KEY", "")
    max_tokens: int = 2000
    temperature: float = 0.7

    class Config:
        env_file = "../.env"


settings = Settings()
