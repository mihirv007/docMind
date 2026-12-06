from pathlib import Path

from docx import Document as DocxDocument
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

from app.core.config import CHUNK_OVERLAP, CHUNK_SIZE

_TEXT_SPLITTER = RecursiveCharacterTextSplitter(
    chunk_size=CHUNK_SIZE,
    chunk_overlap=CHUNK_OVERLAP,
)


def _load_pdf(file_path: str, safe_filename: str) -> list[Document]:
    reader = PdfReader(file_path)
    documents: list[Document] = []
    for page_index, page in enumerate(reader.pages):
        text = (page.extract_text() or "").strip()
        if text:
            documents.append(
                Document(
                    page_content=text,
                    metadata={"source": safe_filename, "page": page_index},
                )
            )
    return documents


def _load_docx(file_path: str, safe_filename: str) -> list[Document]:
    doc = DocxDocument(file_path)
    parts: list[str] = [
        paragraph.text.strip()
        for paragraph in doc.paragraphs
        if paragraph.text and paragraph.text.strip()
    ]

    for table in doc.tables:
        for row in table.rows:
            row_text = " | ".join(
                cell.text.strip() for cell in row.cells if cell.text.strip()
            )
            if row_text:
                parts.append(row_text)

    full_text = "\n\n".join(parts).strip()
    if not full_text:
        return []
    return [Document(page_content=full_text, metadata={"source": safe_filename})]


def _load_txt(file_path: str, safe_filename: str) -> list[Document]:
    try:
        text = Path(file_path).read_text(encoding="utf-8")
    except UnicodeDecodeError:
        text = Path(file_path).read_text(encoding="latin-1")

    if not text.strip():
        return []
    return [Document(page_content=text, metadata={"source": safe_filename})]


def load_document(file_path: str, safe_filename: str) -> list[Document]:
    """Load text pages/sections from a PDF, DOCX, or TXT file."""
    lower_name = safe_filename.lower()

    if lower_name.endswith(".pdf"):
        return _load_pdf(file_path, safe_filename)
    if lower_name.endswith(".docx"):
        return _load_docx(file_path, safe_filename)
    if lower_name.endswith(".txt"):
        return _load_txt(file_path, safe_filename)

    raise ValueError("Unsupported file type. Supported formats: PDF, TXT, DOCX.")


def prepare_document_chunks(
    file_path: str,
    safe_filename: str,
    document_id: str,
    file_hash: str | None = None,
) -> list[Document]:
    """Extract, split, and tag chunks with document metadata for indexing."""
    documents = load_document(file_path, safe_filename)
    chunks = [
        chunk
        for chunk in _TEXT_SPLITTER.split_documents(documents)
        if chunk.page_content and chunk.page_content.strip()
    ]

    if not chunks:
        raise ValueError("No readable text could be extracted from the uploaded document.")

    for chunk_index, chunk in enumerate(chunks):
        chunk.metadata["document_id"] = document_id
        chunk.metadata["filename"] = safe_filename
        chunk.metadata["chunk_index"] = chunk_index
        chunk.metadata["source"] = safe_filename
        if file_hash:
            chunk.metadata["file_hash"] = file_hash

    return chunks
