from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    APP_ENV: str = "development"
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000
    DATA_DIR: str = "./data"
    LOG_LEVEL: str = "INFO"
    FRONTEND_URLS: str = "http://localhost:5173,http://localhost:3000"
    API_BASE_URL: str = "https://multi-agent-travel-booking-kiqu.vercel.app"

    @property
    def data_path(self) -> Path:
        return Path(self.DATA_DIR)

    @property
    def cors_origins(self) -> list:
        """Parse FRONTEND_URLS into list of CORS origins."""
        return [url.strip() for url in self.FRONTEND_URLS.split(",")]

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
