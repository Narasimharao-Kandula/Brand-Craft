from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    SECRET_KEY: str = "changethis_use_python_secrets_token_hex_32"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    HF_API_KEY: str = ""
    GEMINI_API_KEY: Optional[str] = None
    DATABASE_URL: str = "sqlite:///./brandcraft.db"
    APP_NAME: str = "BrandCraft"
    FRONTEND_URL: str = "http://localhost:5500"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
