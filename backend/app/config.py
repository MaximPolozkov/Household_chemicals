from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg2://himiya:himiya@db:5432/himiya"
    SECRET_KEY: str = "change-me-in-production"
    ADMIN_LOGIN: str = "pipl1984"
    ADMIN_PASSWORD: str = "Gtynfujy1984!"
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"
    UPLOAD_DIR: str = "uploads"

    # --- MAX: автоматическая отправка заказов через бота ---
    MAX_BOT_TOKEN: str = ""
    MAX_CHAT_ID: str = ""
    MAX_USER_ID: str = ""
    MAX_API_URL: str = "https://platform-api2.max.ru"
    MAX_BOT_URL: str = "https://max.ru/id860224771592_bot"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()
