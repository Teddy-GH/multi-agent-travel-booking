from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    APP_ENV: str = "development"
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000
    DATA_DIR: str = "./data"
    LOG_LEVEL: str = "INFO"

    @property
    def data_path(self) -> Path:
        return Path(self.DATA_DIR)

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
