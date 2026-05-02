from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Resolves to backend/.env regardless of where uvicorn is launched from
_ENV_FILE = Path(__file__).parent / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=_ENV_FILE, env_file_encoding="utf-8")

    supabase_url: str
    supabase_service_role_key: str
    openai_api_key: str
    resend_api_key: str = ""
    digest_from_email: str = "noreply@yourdomain.com"
    app_base_url: str = "http://localhost:3000"
    digest_schedule_hour: int = 7
    # Comma-separated list of allowed CORS origins (production + local)
    cors_origins: str = "http://localhost:3000"


settings = Settings()
