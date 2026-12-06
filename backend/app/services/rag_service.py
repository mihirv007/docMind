import logging
from typing import Any, Optional

from langchain_chroma import Chroma
from langchain_google_genai import (
    ChatGoogleGenerativeAI,
    GoogleGenerativeAIEmbeddings,
)

from app.core.config import RETRIEVER_TOP_K, Settings
from app.services.document_processor import prepare_document_chunks

logger = logging.getLogger("docmind")

FALLBACK_ANSWER = "I don't know based on the uploaded documents."


def create_vectorstore(settings: Settings) -> Chroma:
    """Connect LangChain Chroma vectorstore to Chroma Cloud."""
    embeddings = GoogleGenerativeAIEmbeddings(
        model=settings.embedding_model,
        google_api_key=settings.gemini_api_key,
    )
    logger.info("Embedding model initialized (%s).", settings.embedding_model)

    try:
        vectorstore = Chroma(
            collection_name=settings.chroma_collection_name,
            embedding_function=embeddings,
            chroma_cloud_api_key=settings.chroma_api_key,
            tenant=settings.chroma_tenant,
            database=settings.chroma_database,
        )
    except Exception as exc:
        logger.error("Failed to connect to Chroma Cloud (%s): %s", type(exc).__name__, exc)
        raise RuntimeError("Unable to connect to Chroma Cloud vector database.") from exc

    logger.info(
        "Chroma Cloud connected (tenant=%s, database=%s, collection=%s).",
        settings.chroma_tenant,
        settings.chroma_database,
        settings.chroma_collection_name,
    )
    return vectorstore


def create_llm(settings: Settings) -> ChatGoogleGenerativeAI:
    llm = ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
        temperature=0,
        max_retries=5,
    )
    logger.info("Gemini LLM initialized (%s).", settings.gemini_model)
    return llm


def normalize_llm_content(content: Any) -> str:
    """Normalize LangChain response content (str or content parts list) into plain text."""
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


def format_retrieved_context(documents: list[Any]) -> str:
    """Format retrieved chunks with source/page headers for grounded LLM synthesis."""
    formatted_chunks: list[str] = []
    for doc in documents:
        metadata = doc.metadata or {}
        source_name = metadata.get("filename") or metadata.get("source") or "Document"
        page = metadata.get("page")
        page_label = f", Page {page + 1}" if isinstance(page, int) else ""
        formatted_chunks.append(f"[Source: {source_name}{page_label}]\n{doc.page_content}")
    return "\n\n".join(formatted_chunks)


def build_rag_prompt(context: str, question: str) -> str:
    return (
        "You are a helpful document assistant.\n\n"
        "Answer the user's question using ONLY the provided context excerpts below.\n"
        "Do not use outside knowledge or invent facts that are not supported by the context.\n\n"
        f'If the answer is not present in the context, reply exactly with:\n"{FALLBACK_ANSWER}"\n\n'
        f"Context:\n\n{context}\n\n"
        f"Question:\n\n{question}\n\n"
        "Answer:\n"
    )


def get_existing_document_chunks(vectorstore: Chroma, document_id: str) -> int:
    """Return the count of already-indexed chunks for a document_id (0 if absent)."""
    result = vectorstore.get(where={"document_id": document_id}, include=[])
    ids = result.get("ids") if isinstance(result, dict) else []
    return len(ids or [])


def index_document(
    vectorstore: Chroma,
    file_path: str,
    safe_filename: str,
    document_id: str,
    file_hash: str,
) -> tuple[int, bool]:
    """Index a document once into Chroma Cloud, reusing existing vectors if duplicate."""
    existing_chunks = get_existing_document_chunks(vectorstore, document_id)
    if existing_chunks > 0:
        return existing_chunks, True

    chunks = prepare_document_chunks(
        file_path,
        safe_filename,
        document_id,
        file_hash=file_hash,
    )
    chunk_ids = [f"{document_id}:{index}" for index in range(len(chunks))]
    vectorstore.add_documents(chunks, ids=chunk_ids)
    return len(chunks), False


def list_indexed_documents(vectorstore: Chroma) -> list[dict[str, Any]]:
    """Aggregate unique indexed documents and chunk counts from Chroma Cloud metadata."""
    result = vectorstore.get(include=["metadatas"])
    metadatas = result.get("metadatas") if isinstance(result, dict) else []

    by_doc: dict[str, dict[str, Any]] = {}
    for metadata in metadatas or []:
        if not isinstance(metadata, dict):
            continue
        doc_id = metadata.get("document_id")
        if not doc_id:
            continue
        if doc_id not in by_doc:
            by_doc[doc_id] = {
                "document_id": doc_id,
                "filename": metadata.get("filename") or metadata.get("source") or "Document",
                "chunks": 0,
            }
        by_doc[doc_id]["chunks"] += 1

    return list(by_doc.values())


def retrieve_and_answer(
    vectorstore: Chroma,
    llm: ChatGoogleGenerativeAI,
    question: str,
    document_id: Optional[str] = None,
) -> tuple[str, list[dict[str, Any]]]:
    """Retrieve matching chunks (scoped by document_id when set) and generate an answer."""
    search_kwargs: dict[str, Any] = {"k": RETRIEVER_TOP_K}
    if document_id:
        search_kwargs["filter"] = {"document_id": document_id}

    retriever = vectorstore.as_retriever(search_kwargs=search_kwargs)
    documents = retriever.invoke(question)

    if not documents:
        return FALLBACK_ANSWER, []

    context = format_retrieved_context(documents)
    response = llm.invoke(build_rag_prompt(context, question))
    answer_text = normalize_llm_content(response.content)
    sources = [doc.metadata for doc in documents]
    return answer_text, sources
