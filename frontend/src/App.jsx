import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { ChatPanel } from "./components/ChatPanel";
import { DocumentUpload } from "./components/DocumentUpload";
import { askQuestion, checkHealth, uploadDocument } from "./services/api";

const ALLOWED_EXTENSIONS = [".pdf", ".txt", ".docx"];

const INITIAL_UPLOAD_STATE = {
  status: "idle",
  message: "",
  loadedBytes: 0,
  totalBytes: null,
  percent: null,
};

function createMessage(role, content, extra = {}) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    role,
    content,
    ...extra,
  };
}

function hasAllowedExtension(filename) {
  const lower = filename.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [uploadState, setUploadState] = useState(INITIAL_UPLOAD_STATE);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");

  const verifyBackend = useCallback(async () => {
    setBackendStatus("checking");
    try {
      await checkHealth();
      setBackendStatus("connected");
    } catch {
      setBackendStatus("unreachable");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    checkHealth({ signal: controller.signal })
      .then(() => setBackendStatus("connected"))
      .catch((error) => {
        if (error?.name !== "AbortError") {
          setBackendStatus("unreachable");
        }
      });

    return () => controller.abort();
  }, []);

  const handleSelectFile = (file) => {
    setSelectedFile(file);
    if (uploadState.status === "error" || uploadState.status === "success") {
      setUploadState(INITIAL_UPLOAD_STATE);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "error",
        message: "Please select a PDF, DOCX, or TXT document first.",
      });
      return false;
    }

    if (!hasAllowedExtension(selectedFile.name)) {
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "error",
        message: "Unsupported file type. Please choose a PDF, DOCX, or TXT file.",
      });
      return false;
    }

    setUploadState({
      status: "uploading",
      message: "",
      loadedBytes: 0,
      totalBytes: selectedFile.size || null,
      percent: 0,
    });

    try {
      const data = await uploadDocument(selectedFile, {
        onUploadProgress: ({ loaded, total, percent }) => {
          setUploadState((prev) => {
            if (prev.status !== "uploading") return prev;
            return {
              ...prev,
              loadedBytes: loaded,
              totalBytes: total,
              percent,
            };
          });
        },
        onProcessingStart: () => {
          setUploadState((prev) => ({
            ...prev,
            status: "processing",
            percent: null,
          }));
        },
      });

      const uploadedDoc = {
        documentId: data.document_id,
        filename: data.filename,
        chunks: data.chunks,
      };

      setUploadedDocuments((prev) => [uploadedDoc, ...prev]);
      setActiveDocumentId(data.document_id);
      setBackendStatus("connected");

      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "success",
        message: `Uploaded ${data.filename} (${data.chunks} chunks indexed, ID: ${data.document_id.slice(0, 8)}...).`,
      });

      setMessages((prev) => [
        ...prev,
        createMessage(
          "system",
          `${data.filename} processed successfully (${data.chunks} chunks ready).`
        ),
      ]);

      setSelectedFile(null);
      return true;
    } catch (error) {
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "error",
        message: error.message || "Document upload failed.",
      });
      return false;
    }
  };

  const handleSendMessage = async () => {
    const trimmed = question.trim();
    if (!trimmed || isSending) {
      return;
    }

    setMessages((prev) => [...prev, createMessage("user", trimmed)]);
    setQuestion("");
    setIsSending(true);

    try {
      const data = await askQuestion({
        question: trimmed,
        documentId: activeDocumentId,
      });

      setBackendStatus("connected");
      setMessages((prev) => [
        ...prev,
        createMessage("assistant", data.answer, {
          sources: data.sources || [],
          documentId: data.document_id || activeDocumentId,
        }),
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        createMessage("assistant", `Error: ${error.message}`, {
          isError: true,
        }),
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const activeDocument =
    uploadedDocuments.find((doc) => doc.documentId === activeDocumentId) || null;
  const isUploading =
    uploadState.status === "uploading" || uploadState.status === "processing";

  return (
    <div className="app">
      <header>
        <h1>DocMind</h1>
        <p>Chat with your documents</p>
        <div className={`connection-pill ${backendStatus}`}>
          {backendStatus === "connected" && "API connected"}
          {backendStatus === "checking" && "Checking API..."}
          {backendStatus === "unreachable" && (
            <>
              <span>API unreachable</span>
              <button
                type="button"
                className="retry-link"
                onClick={verifyBackend}
              >
                Retry
              </button>
            </>
          )}
        </div>
      </header>

      <DocumentUpload
        selectedFile={selectedFile}
        onSelectFile={handleSelectFile}
        onUpload={handleUpload}
        uploadState={uploadState}
        onDismissStatus={() => setUploadState(INITIAL_UPLOAD_STATE)}
        uploadedDocuments={uploadedDocuments}
        activeDocumentId={activeDocumentId}
        onSelectActiveDocument={setActiveDocumentId}
      />

      <ChatPanel
        messages={messages}
        question={question}
        onQuestionChange={setQuestion}
        onSendMessage={handleSendMessage}
        isSending={isSending}
        isUploading={isUploading}
        activeDocument={activeDocument}
      />
    </div>
  );
}

export default App;
