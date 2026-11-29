from functools import lru_cache
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
LOCAL_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(str(ROOT_ENV_PATH), str(LOCAL_ENV_PATH)),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    AI_SERVICE_PORT: int = 8000
    AI_SERVICE_SECRET: str = "dev-internal-ai-secret-change-me"
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_TIMEOUT_SECONDS: int = 45

    CHROMA_PERSIST_DIRECTORY: str = "./chroma_data"
    CHROMA_COLLECTION_NAME: str = "hiresense_resumes"
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    EMBEDDING_BACKEND: str = "auto"

    RAG_CHUNK_SIZE: int = 800
    RAG_CHUNK_OVERLAP: int = 150
    RAG_TOP_K: int = 5

    MAX_PDF_SIZE_BYTES: int = 5 * 1024 * 1024  # 5 MB
    FRONTEND_URL: str = "http://localhost:5173"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
