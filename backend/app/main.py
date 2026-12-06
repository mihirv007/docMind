from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings, validate_settings
from app.routes.health import router as health_router
from app.routes.rag import router as rag_router
from app.services.rag_service import create_llm, create_vectorstore

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("docmind")


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    validate_settings(settings)
    app.state.settings = settings
    app.state.vectorstore = create_vectorstore(settings)
    app.state.llm = create_llm(settings)
    logger.info("DocMind API startup complete.")
    yield
    app.state.vectorstore = None
    app.state.llm = None
    logger.info("DocMind API shutdown complete.")


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(title="DocMind API", lifespan=lifespan)
    application.state.settings = settings
    application.state.vectorstore = None
    application.state.llm = None

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(health_router)
    application.include_router(rag_router)
    return application


app = create_app()
