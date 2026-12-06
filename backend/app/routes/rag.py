import hashlib
import logging
import os
import tempfile
import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Body, File, HTTPException, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool

from app.core.config import ALLOWED_EXTENSIONS
from app.schemas import (
    ChatRequest,
    ChatResponse,
    DocumentListResponse,
    DocumentSummary,
    UploadResponse,
)
from app.services.rag_service import (
    index_document,
    list_indexed_documents,
    retrieve_and_answer,
)

logger = logging.getLogger("docmind")

router = APIRouter()


@router.get("/documents", response_model=DocumentListResponse)
async def get_documents(request: Request) -> DocumentListResponse:
    vectorstore = getattr(request.app.state, "vectorstore", None)
    if vectorstore is None:
        raise HTTPException(status_code=503, detail="Vector database is not initialized.")

    try:
        docs = await run_in_threadpool(list_indexed_documents, vectorstore)
        return DocumentListResponse(
            success=True,
            documents=[DocumentSummary(**doc) for doc in docs],
        )
    except Exception as exc:
        logger.error("LIST DOCUMENTS ERROR (%s): %s", type(exc).__name__, exc)
        raise HTTPException(
            status_code=503,
            detail="Unable to retrieve indexed documents from Chroma Cloud.",
        )


@router.post("/upload", response_model=UploadResponse)
async def upload(request: Request, file: UploadFile = File(...)) -> UploadResponse:
    settings = request.app.state.settings
    vectorstore = getattr(request.app.state, "vectorstore", None)
    if vectorstore is None:
        raise HTTPException(status_code=503, detail="Vector database is not initialized.")

    safe_filename = os.path.basename(file.filename or "").strip()
    if not safe_filename:
        raise HTTPException(status_code=400, detail="Missing uploaded filename.")

    ext = Path(safe_filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Please upload a PDF, DOCX, or TXT file.",
        )

    logger.info("UPLOAD REQUEST RECEIVED: %s", safe_filename)

    temp_path: Optional[str] = None
    try:
        total_bytes = 0
        sha256 = hashlib.sha256()
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_file:
            temp_path = temp_file.name
            while chunk := await file.read(1024 * 1024):
                total_bytes += len(chunk)
                if total_bytes > settings.max_upload_bytes:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds the {settings.max_upload_size_mb} MB upload limit.",
                    )
                sha256.update(chunk)
                temp_file.write(chunk)

        if total_bytes == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        file_hash = sha256.hexdigest()
        document_id = str(uuid.uuid5(uuid.NAMESPACE_URL, f"docmind:{file_hash}"))

        chunk_count, deduplicated = await run_in_threadpool(
            index_document,
            vectorstore,
            temp_path,
            safe_filename,
            document_id,
            file_hash,
        )

        logger.info(
            "UPLOAD COMPLETED: filename=%s document_id=%s chunks=%d deduplicated=%s",
            safe_filename,
            document_id,
            chunk_count,
            deduplicated,
        )

        message = (
            "Document already indexed; reused existing embeddings"
            if deduplicated
            else "Document uploaded successfully"
        )

        return UploadResponse(
            success=True,
            message=message,
            document_id=document_id,
            filename=safe_filename,
            chunks=chunk_count,
            deduplicated=deduplicated,
        )

    except HTTPException:
        raise

    except ValueError as exc:
        logger.warning("UPLOAD VALIDATION ERROR: %s", exc)
        raise HTTPException(status_code=400, detail=str(exc))

    except Exception as exc:
        logger.error("UPLOAD ERROR (%s): %s", type(exc).__name__, exc)
        raise HTTPException(
            status_code=500,
            detail="Document processing failed. Please verify the file and try again.",
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except OSError as exc:
                logger.warning("Could not delete temporary file: %s", exc)


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: Request,
    question: Optional[str] = Query(default=None),
    document_id: Optional[str] = Query(default=None),
    body: Optional[ChatRequest] = Body(default=None),
) -> ChatResponse:
    vectorstore = getattr(request.app.state, "vectorstore", None)
    llm = getattr(request.app.state, "llm", None)
    if vectorstore is None or llm is None:
        raise HTTPException(status_code=503, detail="RAG services are not initialized.")

    resolved_question = (body.question if body is not None else question) or ""
    resolved_document_id = (
        body.document_id if body is not None else document_id
    ) or None

    clean_question = resolved_question.strip()
    if not clean_question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    clean_document_id = resolved_document_id.strip() if resolved_document_id else None

    logger.info(
        "CHAT REQUEST RECEIVED: document_id=%s",
        clean_document_id or "ALL",
    )

    try:
        answer_text, sources = await run_in_threadpool(
            retrieve_and_answer,
            vectorstore,
            llm,
            clean_question,
            clean_document_id,
        )

        return ChatResponse(
            success=True,
            answer=answer_text,
            sources=sources,
            document_id=clean_document_id,
        )

    except HTTPException:
        raise

    except Exception as exc:
        logger.error("CHAT ERROR (%s): %s", type(exc).__name__, exc)
        raise HTTPException(
            status_code=500,
            detail="Failed to generate an answer. Please try again.",
        )
