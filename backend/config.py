from pydantic_settings import BaseSettings
from pydantic import validator
from typing import Optional
import secrets


class Settings(BaseSettings):
    database_url: str
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 15  # Reduced from 30 for better security
    refresh_token_expire_days: int = 7
    
    @validator('secret_key')
    def validate_secret_key(cls, v):
        if len(v) < 32:
            raise ValueError('Secret key must be at least 32 characters')
        if not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(c.isdigit() for c in v):
            raise ValueError('Secret key must contain mixed case and numbers')
        return v
    
    class Config:
        env_file = ".env"


settings = Settings()

# Generate secure key if not provided
if not settings.secret_key or len(settings.secret_key) < 32:
    settings.secret_key = secrets.token_urlsafe(32)
