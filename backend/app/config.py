from pydantic_settings import BaseSettings, SettingsConfigDict
from urllib.parse import quote_plus


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "BTC Backend"
    ENV: str = "development"
    DEBUG: bool = True
    REGISTRATION_EMAIL_OTP_REQUIRED: bool = True
    LOGIN_EMAIL_OTP_ENABLED: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:8080"
    # Links in outbound emails (set-password, etc.) — use production domain even when API runs locally
    PUBLIC_SITE_URL: str = "https://www.bengalurutechcommunity.com"

    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_USER: str = "root"
    MYSQL_PASSWORD: str = ""
    MYSQL_DB: str = "BTC"

    JWT_SECRET: str = "change-this-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    REDIS_URL: str = "redis://localhost:6379/0"
    SMTP_HOST: str = "smtp.zeptomail.in"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = "emailapikey"
    SMTP_PASSWORD: str = ""
    SMTP_USE_TLS: bool = True
    SMTP_FROM_EMAIL: str = "no-reply@bengalurutechcommunity.com"

    API_PUBLIC_URL: str = "http://127.0.0.1:8001"
    UPLOAD_DIR: str = "uploads"
    MAX_AVATAR_BYTES: int = 2 * 1024 * 1024

    # Optional S3-compatible storage (when set, avatars can use object storage in production)
    S3_ENDPOINT: str | None = None
    S3_BUCKET: str | None = None
    S3_ACCESS_KEY: str | None = None
    S3_SECRET_KEY: str | None = None
    S3_PUBLIC_BASE_URL: str | None = None

    @property
    def email_site_url(self) -> str:
        return (self.PUBLIC_SITE_URL or self.FRONTEND_URL).rstrip("/")

    @property
    def database_url(self) -> str:
        password = quote_plus(self.MYSQL_PASSWORD)
        return (
            f"mysql+aiomysql://{self.MYSQL_USER}:{password}"
            f"@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DB}"
        )


settings = Settings()
