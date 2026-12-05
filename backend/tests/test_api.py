import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient
from langchain_core.documents import Document

BACKEND_SRC = Path(__file__).resolve().parent.parent / "src"
if str(BACKEND_SRC) not in sys.path:
    sys.path.insert(0, str(BACKEND_SRC))

import main  # noqa: E402


class DocMindApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)

    def test_health_and_cors(self):
        response = self.client.get("/", headers={"Origin": "http://localhost:5173"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "Backend is running"})
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:5173",
        )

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
        with patch.object(main, "MAX_UPLOAD_BYTES", 5):
            response = self.client.post(
                "/upload",
                files={"file": ("big.txt", b"123456", "text/plain")},
            )
        self.assertEqual(response.status_code, 413)

    def test_upload_tags_chunks_with_document_id(self):
        mock_vectorstore = MagicMock()
        with patch.object(main, "vectorstore", mock_vectorstore):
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

        mock_vectorstore.add_documents.assert_called_once()
        stored_chunks = mock_vectorstore.add_documents.call_args[0][0]
        self.assertEqual(len(stored_chunks), payload["chunks"])
        for chunk in stored_chunks:
            self.assertEqual(chunk.metadata["document_id"], payload["document_id"])
            self.assertEqual(chunk.metadata["filename"], "sample.txt")

    def test_chat_rejects_empty_question(self):
        response = self.client.post("/chat", json={"question": "   "})
        self.assertEqual(response.status_code, 400)

    def test_chat_filters_by_document_id_and_returns_answer(self):
        mock_retriever = MagicMock()
        mock_retriever.invoke.return_value = [
            Document(
                page_content="DocMind uses ChromaDB for persistent storage.",
                metadata={"document_id": "doc-123", "filename": "arch.txt"},
            )
        ]
        mock_vectorstore = MagicMock()
        mock_vectorstore.as_retriever.return_value = mock_retriever
        mock_llm = MagicMock()
        mock_llm.invoke.return_value = SimpleNamespace(
            content="DocMind uses ChromaDB."
        )

        with patch.object(main, "vectorstore", mock_vectorstore), patch.object(
            main, "llm", mock_llm
        ):
            response = self.client.post(
                "/chat",
                json={"question": "What database does DocMind use?", "document_id": "doc-123"},
            )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertTrue(payload["success"])
        self.assertEqual(payload["answer"], "DocMind uses ChromaDB.")
        self.assertEqual(payload["document_id"], "doc-123")
        self.assertEqual(len(payload["sources"]), 1)
        mock_vectorstore.as_retriever.assert_called_once_with(
            search_kwargs={"k": 5, "filter": {"document_id": "doc-123"}}
        )

    def test_chat_returns_fallback_when_no_chunks_match(self):
        mock_retriever = MagicMock()
        mock_retriever.invoke.return_value = []
        mock_vectorstore = MagicMock()
        mock_vectorstore.as_retriever.return_value = mock_retriever
        mock_llm = MagicMock()

        with patch.object(main, "vectorstore", mock_vectorstore), patch.object(
            main, "llm", mock_llm
        ):
            response = self.client.post(
                "/chat?question=Unknown&document_id=missing-doc"
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["answer"],
            "I don't know based on the uploaded documents.",
        )
        mock_llm.invoke.assert_not_called()


if __name__ == "__main__":
    unittest.main()
