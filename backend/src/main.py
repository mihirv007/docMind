import logging
import os
import tempfile
import uuid
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv
from fastapi import Body, FastAPI, File, HTTPException, Query, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from langchain_community.document_loaders import (
    Docx2txtLoader,
    PyPDFLoader,
    TextLoader,
)
from langchain_chroma import Chroma
from langchain_google_genai import (
    ChatGoogleGenerativeAI,
    GoogleGenerativeAIEmbeddings,
)
from langchain_text_splitters import RecursiveCharacterTextSplitter


# =========================
# CONFIG
# =========================

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("docmind")

SRC_DIR = Path(__file__).resolve().parent
BACKEND_DIR = SRC_DIR.parent

load_dotenv(SRC_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env")
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY not found in environment or .env")

os.environ["GOOGLE_API_KEY"] = GEMINI_API_KEY

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".docx"}
MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "20"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

raw_cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in raw_cors_origins.split(",")
    if origin.strip()
]

raw_chroma_dir = os.getenv("CHROMA_PERSIST_DIRECTORY", "./chroma_db")
chroma_path = Path(raw_chroma_dir)
if not chroma_path.is_absolute():
    chroma_path = (BACKEND_DIR / chroma_path).resolve()
CHROMA_PERSIST_DIRECTORY = str(chroma_path)

logger.info("Gemini API key loaded: %s", bool(GEMINI_API_KEY))
logger.info("Configured CORS origins: %s", CORS_ORIGINS)
logger.info("ChromaDB persist directory: %s", CHROMA_PERSIST_DIRECTORY)


# =========================
# SCHEMAS
# =========================


class HealthResponse(BaseModel):
    status: str


class UploadResponse(BaseModel):
    success: bool
    message: str
    document_id: str
    filename: str
    chunks: int


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1)
    document_id: Optional[str] = None


class ChatResponse(BaseModel):
    success: bool
    answer: str
    sources: list[dict[str, Any]]
    document_id: Optional[str] = None


app = FastAPI(title="DocMind API")


# =========================
# FRONTEND CONNECTION
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# EMBEDDINGS
# =========================

logger.info("Loading embedding model...")

try:
    embeddings = GoogleGenerativeAIEmbeddings(
        model="gemini-embedding-001"
    )
    logger.info("Embedding model loaded successfully.")
except Exception as e:
    logger.error("ERROR loading embedding model: %s", type(e).__name__)
    raise


# =========================
# CHROMA DATABASE
# =========================

try:
    vectorstore = Chroma(
        collection_name="rag_documents",
        embedding_function=embeddings,
        persist_directory=CHROMA_PERSIST_DIRECTORY,
    )
    logger.info("ChromaDB connected successfully.")
except Exception as e:
    logger.error("ERROR connecting to ChromaDB: %s", type(e).__name__)
    raise


# =========================
# GEMINI
# =========================

try:
    llm = ChatGoogleGenerativeAI(
        model=GEMINI_MODEL,
        temperature=0,
        max_retries=5,
    )
    logger.info("Gemini LLM initialized successfully (%s).", GEMINI_MODEL)
except Exception as e:
    logger.error("ERROR initializing Gemini: %s", type(e).__name__)
    raise


# =========================
# DOCUMENT LOADER
# =========================


def load_document(file_path: str, filename: str):
    logger.info("Loading document: %s", filename)
    lower_name = filename.lower()

    if lower_name.endswith(".pdf"):
        loader = PyPDFLoader(file_path)
    elif lower_name.endswith(".txt"):
        loader = TextLoader(file_path, encoding="utf-8")
    elif lower_name.endswith(".docx"):
        loader = Docx2txtLoader(file_path)
    else:
        raise ValueError("Unsupported file type. Supported formats: PDF, TXT, DOCX.")

    documents = loader.load()
    logger.info("Document loaded successfully. Pages/documents: %d", len(documents))
    return documents


def _extract_and_index_document(
    file_path: str,
    safe_filename: str,
    document_id: str,
) -> int:
    """Load, chunk, tag with document metadata, and store in ChromaDB."""
    documents = load_document(file_path, safe_filename)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=150,
    )
    chunks = [
        chunk
        for chunk in splitter.split_documents(documents)
        if chunk.page_content and chunk.page_content.strip()
    ]

    if not chunks:
        raise ValueError("No readable text could be extracted from the uploaded document.")

    for chunk_index, chunk in enumerate(chunks):
        chunk.metadata["document_id"] = document_id
        chunk.metadata["filename"] = safe_filename
        chunk.metadata["chunk_index"] = chunk_index
        # Replace temp path source with user-facing filename
        chunk.metadata["source"] = safe_filename

    vectorstore.add_documents(chunks)
    return len(chunks)


def _normalize_llm_content(content: Any) -> str:
    """Convert LangChain response content (str or content parts list) into plain text."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: list[str] = []
        for item in content:
            if isinstance(item, str):
                parts.append(item)
            elif isinstance(item, dict) and "text" in item:
                parts.append(str(item["text"]))
        return "\n".join(parts).strip()
    return str(content)


# =========================
# HEALTH CHECK
# =========================


@app.get("/", response_model=HealthResponse)
async def root() -> HealthResponse:
    return HealthResponse(status="Backend is running")


# =========================
# UPLOAD DOCUMENT
# =========================


@app.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...)) -> UploadResponse:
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
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as temp_file:
            temp_path = temp_file.name
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds the {MAX_UPLOAD_SIZE_MB} MB upload limit.",
                    )
                temp_file.write(chunk)

        if total_bytes == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        document_id = str(uuid.uuid4())
        chunk_count = await run_in_threadpool(
            _extract_and_index_document,
            temp_path,
            safe_filename,
            document_id,
        )

        logger.info(
            "UPLOAD COMPLETED: filename=%s document_id=%s chunks=%d",
            safe_filename,
            document_id,
            chunk_count,
        )

        return UploadResponse(
            success=True,
            message="Document uploaded successfully",
            document_id=document_id,
            filename=safe_filename,
            chunks=chunk_count,
        )

    except HTTPException:
        raise

    except ValueError as e:
        logger.warning("UPLOAD VALIDATION ERROR: %s", str(e))
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        logger.error("UPLOAD ERROR (%s): %s", type(e).__name__, str(e))
        raise HTTPException(
            status_code=500,
            detail="Document processing failed. Please verify the file and try again.",
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except OSError as e:
                logger.warning("Could not delete temporary file: %s", e)


# =========================
# CHAT
# =========================


@app.post("/chat", response_model=ChatResponse)
async def chat(
    question: Optional[str] = Query(default=None),
    document_id: Optional[str] = Query(default=None),
    body: Optional[ChatRequest] = Body(default=None),
) -> ChatResponse:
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
        search_kwargs: dict[str, Any] = {"k": 5}
        if clean_document_id:
            search_kwargs["filter"] = {"document_id": clean_document_id}

        retriever = vectorstore.as_retriever(search_kwargs=search_kwargs)
        documents = await run_in_threadpool(retriever.invoke, clean_question)

        if not documents:
            return ChatResponse(
                success=True,
                answer="I don't know based on the uploaded documents.",
                sources=[],
                document_id=clean_document_id,
            )

        context = "\n\n".join(doc.page_content for doc in documents)

        prompt = f"""
You are a helpful document chatbot.

Answer using ONLY the provided context.

If the answer is not present in the context,
say:

"I don't know based on the uploaded documents."

Context:

{context}

Question:

{clean_question}

Answer:
"""

        response = await run_in_threadpool(llm.invoke, prompt)
        answer_text = _normalize_llm_content(response.content)

        return ChatResponse(
            success=True,
            answer=answer_text,
            sources=[doc.metadata for doc in documents],
            document_id=clean_document_id,
        )

    except HTTPException:
        raise

    except Exception as e:
        logger.error("CHAT ERROR (%s): %s", type(e).__name__, str(e))
        raise HTTPException(
            status_code=500,
            detail="Failed to generate an answer. Please try again.",
        )
