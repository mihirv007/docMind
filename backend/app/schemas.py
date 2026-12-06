from typing import Any, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    service: str = "docmind-api"


class UploadResponse(BaseModel):
    success: bool
    message: str
    document_id: str
    filename: str
    chunks: int
    deduplicated: bool = False


class DocumentSummary(BaseModel):
    document_id: str
    filename: str
    chunks: int


class DocumentListResponse(BaseModel):
    success: bool
    documents: list[DocumentSummary]


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    document_id: Optional[str] = None


class ChatResponse(BaseModel):
    success: bool
    answer: str
    sources: list[dict[str, Any]]
    document_id: Optional[str] = None
