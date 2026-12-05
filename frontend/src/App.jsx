import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import { ChatPanel } from "./components/ChatPanel";
import { DocumentLibrary } from "./components/DocumentLibrary";
import { DocumentUpload } from "./components/DocumentUpload";
import { LandingView } from "./components/LandingView";
import { Navbar } from "./components/Navbar";
import { askQuestion, checkHealth, uploadDocument } from "./services/api";

const ALLOWED_EXTENSIONS = [".pdf", ".txt", ".docx"];

const INITIAL_UPLOAD_STATE = {
  status: "idle",
  message: "",
  filename: "",
  documentId: null,
  chunks: 0,
  loadedBytes: 0,
  totalBytes: null,
  percent: null,
};

function formatTimeNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createMessage(role, content, extra = {}) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    role,
    content,
    timestamp: formatTimeNow(),
    ...extra,
  };
}

function hasAllowedExtension(filename) {
  const lower = filename.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function App() {
  const [activeView, setActiveView] = useState("landing");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadState, setUploadState] = useState(INITIAL_UPLOAD_STATE);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [recentQueries, setRecentQueries] = useState([]);
  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [backendStatus, setBackendStatus] = useState("checking");

  const uploadAbortRef = useRef(null);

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

  const switchView = useCallback((viewName) => {
    setActiveView(viewName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const scrollToHowItWorks = useCallback(() => {
    if (activeView !== "landing") {
      setActiveView("landing");
      setTimeout(() => {
        document
          .getElementById("how-it-works")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 100);
      return;
    }
    document
      .getElementById("how-it-works")
      ?.scrollIntoView({ behavior: "smooth" });
  }, [activeView]);

  const openUploadModal = useCallback(() => {
    setUploadState(INITIAL_UPLOAD_STATE);
    setSelectedFile(null);
    setIsUploadModalOpen(true);
  }, []);

  const closeUploadModal = useCallback(() => {
    if (uploadAbortRef.current) {
      uploadAbortRef.current.abort();
      uploadAbortRef.current = null;
    }
    setIsUploadModalOpen(false);
    setUploadState(INITIAL_UPLOAD_STATE);
    setSelectedFile(null);
  }, []);

  const handleFilePicked = useCallback(async (file) => {
    if (!file) {
      return;
    }

    setSelectedFile(file);

    if (!hasAllowedExtension(file.name)) {
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "error",
        filename: file.name,
        message:
          "Unsupported file type. Please choose a PDF, DOCX, or TXT file.",
      });
      return;
    }

    const controller = new AbortController();
    uploadAbortRef.current = controller;

    setUploadState({
      ...INITIAL_UPLOAD_STATE,
      status: "uploading",
      filename: file.name,
      loadedBytes: 0,
      totalBytes: file.size || null,
      percent: 0,
    });

    try {
      const data = await uploadDocument(file, {
        signal: controller.signal,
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

      uploadAbortRef.current = null;

      const uploadedDoc = {
        documentId: data.document_id,
        filename: data.filename,
        chunks: data.chunks,
        uploadedAt: formatTimeNow(),
      };

      setUploadedDocuments((prev) => [uploadedDoc, ...prev]);
      setActiveDocumentId(data.document_id);
      setBackendStatus("connected");

      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "success",
        filename: data.filename,
        documentId: data.document_id,
        chunks: data.chunks,
        message: `${data.filename} indexed (${data.chunks} chunks).`,
      });

      setMessages((prev) => [
        ...prev,
        createMessage(
          "system",
          `${data.filename} processed successfully (${data.chunks} chunks ready).`
        ),
      ]);
    } catch (error) {
      uploadAbortRef.current = null;
      if (error?.message === "Upload was cancelled.") {
        return;
      }
      setUploadState({
        ...INITIAL_UPLOAD_STATE,
        status: "error",
        filename: file.name,
        message: error.message || "Document upload failed.",
      });
    }
  }, []);

  const handleGoToChatFromModal = useCallback(() => {
    setIsUploadModalOpen(false);
    setUploadState(INITIAL_UPLOAD_STATE);
    setSelectedFile(null);
    switchView("chat");
  }, [switchView]);

  const handleSendMessage = useCallback(
    async (overrideQuestion) => {
      const raw =
        typeof overrideQuestion === "string" ? overrideQuestion : question;
      const trimmed = raw.trim();
      if (!trimmed || isSending) {
        return;
      }

      setMessages((prev) => [...prev, createMessage("user", trimmed)]);
      setRecentQueries((prev) =>
        [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 5)
      );
      if (typeof overrideQuestion !== "string") {
        setQuestion("");
      }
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
    },
    [question, isSending, activeDocumentId]
  );

  const handleResetChat = useCallback(() => {
    setMessages([]);
    setQuestion("");
  }, []);

  const handleSelectDocumentAndChat = useCallback(
    (documentId) => {
      setActiveDocumentId(documentId);
      switchView("chat");
    },
    [switchView]
  );

  const isUploading =
    uploadState.status === "uploading" || uploadState.status === "processing";

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased text-plum">
      <Navbar
        activeView={activeView}
        onSwitchView={switchView}
        onScrollToHowItWorks={scrollToHowItWorks}
        onOpenUploadModal={openUploadModal}
        documentCount={uploadedDocuments.length}
        backendStatus={backendStatus}
        onRetryHealth={verifyBackend}
      />

      <main className="flex-1 flex flex-col">
        {activeView === "landing" && (
          <LandingView
            onOpenUploadModal={openUploadModal}
            onOpenChat={() => switchView("chat")}
          />
        )}

        {activeView === "chat" && (
          <ChatPanel
            messages={messages}
            question={question}
            onQuestionChange={setQuestion}
            onSendMessage={handleSendMessage}
            onResetChat={handleResetChat}
            onOpenUploadModal={openUploadModal}
            isSending={isSending}
            isUploading={isUploading}
            uploadedDocuments={uploadedDocuments}
            activeDocumentId={activeDocumentId}
            onSelectActiveDocument={setActiveDocumentId}
            recentQueries={recentQueries}
          />
        )}

        {activeView === "library" && (
          <DocumentLibrary
            uploadedDocuments={uploadedDocuments}
            activeDocumentId={activeDocumentId}
            onSelectDocumentAndChat={handleSelectDocumentAndChat}
            onOpenUploadModal={openUploadModal}
          />
        )}
      </main>

      <DocumentUpload
        isOpen={isUploadModalOpen}
        onClose={closeUploadModal}
        selectedFile={selectedFile}
        onFilePicked={handleFilePicked}
        uploadState={uploadState}
        onResetUpload={() => {
          setUploadState(INITIAL_UPLOAD_STATE);
          setSelectedFile(null);
        }}
        onGoToChat={handleGoToChatFromModal}
      />
    </div>
  );
}

export default App;
