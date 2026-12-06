from fastapi import APIRouter, HTTPException, Request

from app.schemas import HealthResponse

router = APIRouter()


@router.get("/", response_model=HealthResponse)
async def root() -> HealthResponse:
    return HealthResponse(status="Backend is running")


@router.get("/health", response_model=HealthResponse)
async def health_check(request: Request) -> HealthResponse:
    vectorstore = getattr(request.app.state, "vectorstore", None)
    llm = getattr(request.app.state, "llm", None)
    if vectorstore is None or llm is None:
        raise HTTPException(status_code=503, detail="Backend services are not initialized.")
    return HealthResponse(status="ok", service="docmind-api")
