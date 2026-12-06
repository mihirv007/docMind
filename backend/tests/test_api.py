from contextlib import asynccontextmanager
from dataclasses import replace
import io
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from docx import Document as DocxDocument
from fastapi.testclient import TestClient
from langchain_core.documents import Document

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import Settings, validate_settings  # noqa: E402
from app.main import create_app  # noqa: E402
from app.services.rag_service import create_vectorstore  # noqa: E402


def make_test_settings(**overrides) -> Settings:
    base = Settings(
        gemini_api_key="test-gemini-key",
        chroma_api_key="test-chroma-key",
        chroma_tenant="test-tenant",
        chroma_database="test-db",
        chroma_collection_name="rag_documents",
        embedding_model="gemini-embedding-001",
        gemini_model="gemini-3.5-flash-lite",
        max_upload_size_mb=20,
        max_upload_bytes=20 * 1024 * 1024,
        cors_origins=["http://localhost:5173", "https://docmind.vercel.app"],
    )
    return replace(base, **overrides)


class DocMindApiTests(unittest.TestCase):
    def setUp(self):
        self.mock_vectorstore = MagicMock()
        self.mock_llm = MagicMock()
        self.app = create_app()
        self.app.state.settings = make_test_settings()
        self.app.state.vectorstore = self.mock_vectorstore
        self.app.state.llm = self.mock_llm

        @asynccontextmanager
        async def noop_lifespan(_app):
            yield

        self.app.router.lifespan_context = noop_lifespan
        self.client = TestClient(self.app)

    def test_validate_settings_requires_gemini_and_chroma_cloud_vars(self):
        with self.assertRaises(RuntimeError) as ctx:
            validate_settings(
                make_test_settings(
                    gemini_api_key="",
                    chroma_api_key="",
                    chroma_tenant="",
                    chroma_database="",
                )
            )
        msg = str(ctx.exception)
        self.assertIn("GEMINI_API_KEY", msg)
        self.assertIn("CHROMA_API_KEY", msg)
        self.assertIn("CHROMA_TENANT", msg)
        self.assertIn("CHROMA_DATABASE", msg)

    def test_create_vectorstore_uses_chroma_cloud_credentials(self):
        settings = make_test_settings()
        with patch("app.services.rag_service.GoogleGenerativeAIEmbeddings") as mock_emb, patch(
            "app.services.rag_service.Chroma"
        ) as mock_chroma:
            create_vectorstore(settings)

        mock_emb.assert_called_once_with(
            model="gemini-embedding-001",
            google_api_key="test-gemini-key",
        )
        mock_chroma.assert_called_once_with(
            collection_name="rag_documents",
            embedding_function=mock_emb.return_value,
            chroma_cloud_api_key="test-chroma-key",
            tenant="test-tenant",
            database="test-db",
        )

    def test_health_and_cors(self):
        with patch.dict(
            "os.environ",
            {"CORS_ORIGINS": "http://localhost:5173,https://docmind.vercel.app"},
            clear=False,
        ):
            from app.core.config import get_settings

            get_settings.cache_clear()
            app = create_app()
            app.state.vectorstore = self.mock_vectorstore
            app.state.llm = self.mock_llm

            @asynccontextmanager
            async def noop_lifespan(_app):
                yield

            app.router.lifespan_context = noop_lifespan
            client = TestClient(app)

            root_res = client.get("/", headers={"Origin": "https://docmind.vercel.app"})
            self.assertEqual(root_res.status_code, 200)
            self.assertEqual(root_res.json()["status"], "Backend is running")
            self.assertEqual(
                root_res.headers.get("access-control-allow-origin"),
                "https://docmind.vercel.app",
            )

            health_res = client.get("/health")
            self.assertEqual(health_res.status_code, 200)
            self.assertEqual(
                health_res.json(),
                {"status": "ok", "service": "docmind-api"},
            )
            get_settings.cache_clear()

    def test_upload_rejects_unsupported_extension(self):
        response = self.client.post(
            "/upload",
            files={"file": ("notes.md", b"hello", "text/markdown")},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("Unsupported file type", response.json()["detail"])

    def test_upload_rejects_empty_file(self):
        response = self.client.post(
            "/upload",
            files={"file": ("empty.txt", b"", "text/plain")},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("empty", response.json()["detail"].lower())

    def test_upload_rejects_whitespace_only_text(self):
        response = self.client.post(
            "/upload",
            files={"file": ("blank.txt", b"   \n\t  ", "text/plain")},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("No readable text", response.json()["detail"])

    def test_upload_rejects_oversized_file(self):
        self.app.state.settings = make_test_settings(max_upload_size_mb=1, max_upload_bytes=5)
        response = self.client.post(
            "/upload",
            files={"file": ("big.txt", b"123456", "text/plain")},
        )
        self.assertEqual(response.status_code, 413)

    def test_upload_tags_chunks_with_document_id(self):
        self.mock_vectorstore.get.return_value = {"ids": []}
        response = self.client.post(
            "/upload",
            files={
                "file": (
                    "../sample.txt",
                    b"DocMind enables RAG over PDF, DOCX, and TXT files.",
                    "text/plain",
                )
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["success"])
        self.assertEqual(payload["filename"], "sample.txt")
        self.assertGreaterEqual(payload["chunks"], 1)
        self.assertTrue(payload["document_id"])
        self.assertFalse(payload["deduplicated"])

        self.mock_vectorstore.add_documents.assert_called_once()
        stored_chunks = self.mock_vectorstore.add_documents.call_args[0][0]
        self.assertEqual(len(stored_chunks), payload["chunks"])
        for chunk in stored_chunks:
            self.assertEqual(chunk.metadata["document_id"], payload["document_id"])
            self.assertEqual(chunk.metadata["filename"], "sample.txt")

    def test_upload_supports_docx_files(self):
        docx_buffer = io.BytesIO()
        docx_doc = DocxDocument()
        docx_doc.add_paragraph("DocMind DOCX extraction verification.")
        docx_doc.save(docx_buffer)
        docx_buffer.seek(0)

        self.mock_vectorstore.get.return_value = {"ids": []}
        response = self.client.post(
            "/upload",
            files={
                "file": (
                    "report.docx",
                    docx_buffer.getvalue(),
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                )
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["filename"], "report.docx")
        self.assertEqual(payload["chunks"], 1)
        stored_chunks = self.mock_vectorstore.add_documents.call_args[0][0]
        self.assertIn("DocMind DOCX extraction verification.", stored_chunks[0].page_content)

    def test_upload_deduplicates_identical_file(self):
        self.mock_vectorstore.get.return_value = {"ids": ["id1", "id2"]}
        response = self.client.post(
            "/upload",
            files={"file": ("dup.txt", b"Repeated content", "text/plain")},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["deduplicated"])
        self.assertEqual(payload["chunks"], 2)
        self.mock_vectorstore.add_documents.assert_not_called()

    def test_list_documents_aggregates_chroma_metadata(self):
        self.mock_vectorstore.get.return_value = {
            "metadatas": [
                {"document_id": "doc-a", "filename": "alpha.pdf"},
                {"document_id": "doc-a", "filename": "alpha.pdf"},
                {"document_id": "doc-b", "filename": "beta.txt"},
                {"source": "legacy.txt"},
            ]
        }
        response = self.client.get("/documents")

        self.assertEqual(response.status_code, 200)
        docs = response.json()["documents"]
        self.assertEqual(
            docs,
            [
                {"document_id": "doc-a", "filename": "alpha.pdf", "chunks": 2},
                {"document_id": "doc-b", "filename": "beta.txt", "chunks": 1},
            ],
        )

    def test_chat_rejects_empty_question(self):
        response = self.client.post("/chat", json={"question": "   "})
        self.assertEqual(response.status_code, 400)

    def test_chat_filters_by_document_id_and_returns_answer(self):
        mock_retriever = MagicMock()
        mock_retriever.invoke.return_value = [
            Document(
                page_content="DocMind uses Chroma Cloud for persistent storage.",
                metadata={"document_id": "doc-123", "filename": "arch.txt"},
            )
        ]
        self.mock_vectorstore.as_retriever.return_value = mock_retriever
        self.mock_llm.invoke.return_value = SimpleNamespace(
            content="DocMind uses Chroma Cloud."
        )

        response = self.client.post(
            "/chat",
            json={"question": "What database does DocMind use?", "document_id": "doc-123"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["success"])
        self.assertEqual(payload["answer"], "DocMind uses Chroma Cloud.")
        self.assertEqual(payload["document_id"], "doc-123")
        self.assertEqual(len(payload["sources"]), 1)
        self.mock_vectorstore.as_retriever.assert_called_once_with(
            search_kwargs={"k": 5, "filter": {"document_id": "doc-123"}}
        )

    def test_chat_returns_fallback_when_no_chunks_match(self):
        mock_retriever = MagicMock()
        mock_retriever.invoke.return_value = []
        self.mock_vectorstore.as_retriever.return_value = mock_retriever

        response = self.client.post(
            "/chat?question=Unknown&document_id=missing-doc"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["answer"],
            "I don't know based on the uploaded documents.",
        )
        self.mock_llm.invoke.assert_not_called()


if __name__ == "__main__":
    unittest.main()
