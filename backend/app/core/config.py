from dataclasses import dataclass
from functools import lru_cache
import os
from pathlib import Path

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BACKEND_DIR / ".env")
load_dotenv()

ALLOWED_EXTENSIONS = frozenset({".pdf", ".txt", ".docx"})
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150
RETRIEVER_TOP_K = 5


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str
    chroma_api_key: str
    chroma_tenant: str
    chroma_database: str
    chroma_collection_name: str
    embedding_model: str
    gemini_model: str
    max_upload_size_mb: int
    max_upload_bytes: int
    cors_origins: list[str]


def _parse_cors_origins() -> list[str]:
    raw_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    )
    frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    origins = [
        origin.strip().rstrip("/")
        for origin in raw_origins.split(",")
        if origin.strip() and origin.strip() != "*"
    ]
    if frontend_url and frontend_url != "*" and frontend_url not in origins:
        origins.append(frontend_url)
    return origins


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    max_upload_size_mb = int(os.getenv("MAX_UPLOAD_SIZE_MB", "20"))
    return Settings(
        gemini_api_key=os.getenv("GEMINI_API_KEY", "").strip(),
        chroma_api_key=os.getenv("CHROMA_API_KEY", "").strip(),
        chroma_tenant=os.getenv("CHROMA_TENANT", "").strip(),
        chroma_database=os.getenv("CHROMA_DATABASE", "").strip(),
        chroma_collection_name=os.getenv("CHROMA_COLLECTION_NAME", "rag_documents").strip()
        or "rag_documents",
        embedding_model=os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-001").strip()
        or "gemini-embedding-001",
        gemini_model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        or "gemini-3.5-flash-lite",
        max_upload_size_mb=max_upload_size_mb,
        max_upload_bytes=max_upload_size_mb * 1024 * 1024,
        cors_origins=_parse_cors_origins(),
    )


def validate_settings(settings: Settings) -> None:
    """Validate required production environment variables at startup."""
    missing: list[str] = []
    if not settings.gemini_api_key:
        missing.append("GEMINI_API_KEY")
    if not settings.chroma_api_key:
        missing.append("CHROMA_API_KEY")
    if not settings.chroma_tenant:
        missing.append("CHROMA_TENANT")
    if not settings.chroma_database:
        missing.append("CHROMA_DATABASE")

    if missing:
        raise RuntimeError(
            "Missing required environment variables: "
            + ", ".join(missing)
            + ". Configure them in backend/.env for local development or Render environment settings for production."
        )
