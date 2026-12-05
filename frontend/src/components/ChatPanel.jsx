import { useEffect, useRef, useState } from "react";

function getFileExtension(filename = "") {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase() : "RAG";
}

const SUGGESTED_PROMPTS = [
  {
    tag: "Quick Summary",
    tagColor: "text-coral",
    label: "“Summarize this document in 3 key takeaways”",
    query: "Summarize this document in 3 key takeaways.",
  },
  {
    tag: "Key Highlights",
    tagColor: "text-mustard-dark",
    label: "“What are the primary topics and main conclusions?”",
    query: "What are the primary topics and main conclusions?",
  },
  {
    tag: "Plain English",
    tagColor: "text-sage",
    label: "“Explain the core concepts in simple terms”",
    query: "Explain the core concepts in simple terms.",
  },
  {
    tag: "Data & Figures",
    tagColor: "text-plum",
    label: "“Find important facts, metrics, and dates mentioned”",
    query: "Find important facts, metrics, and dates mentioned across this document.",
  },
];

function normalizeSources(sources) {
  if (!Array.isArray(sources)) {
    return [];
  }
  return sources.filter((source) => source && typeof source === "object");
}

export function ChatPanel({
  messages,
  question,
  onQuestionChange,
  onSendMessage,
  onResetChat,
  onOpenUploadModal,
  isSending,
  isUploading,
  uploadedDocuments,
  activeDocumentId,
  onSelectActiveDocument,
  recentQueries,
}) {
  const messagesEndRef = useRef(null);
  const [showWorkspaceInfo, setShowWorkspaceInfo] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const activeDocument =
    uploadedDocuments.find((doc) => doc.documentId === activeDocumentId) || null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSendMessage();
  };

  const extLabel = activeDocument
    ? getFileExtension(activeDocument.filename)
    : "RAG";

  return (
    <div className="flex-1 flex flex-col" id="view-chat">
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex gap-6 min-h-[calc(100vh-5rem)]">
        {/* LEFT SIDEBAR */}
        <aside className="hidden lg:flex w-72 flex-col justify-between bg-white/80 backdrop-blur rounded-3xl border border-[#e6d6c2] p-5 shadow-warm-sm shrink-0">
          <div className="space-y-6">
            {/* Sidebar Header & Action */}
            <div className="space-y-4">
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 bg-coral hover:bg-coral-hover text-white font-semibold text-sm py-3 px-4 rounded-2xl shadow-coral-glow transition-all"
                onClick={onResetChat}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 4v16m8-8H4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                </svg>
                <span>New Conversation</span>
              </button>
            </div>

            {/* Uploaded Document Cards in Sidebar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-plum-muted uppercase tracking-wider px-1">
                <span>Active Document</span>
                <span className="text-sage text-[10px] font-bold">
                  {activeDocument
                    ? "● Ready"
                    : uploadedDocuments.length > 0
                      ? "● All Docs"
                      : "No file yet"}
                </span>
              </div>

              {uploadedDocuments.length === 0 ? (
                <div className="p-3.5 rounded-2xl bg-cream-100 border border-[#e6d6c2] text-xs text-plum-muted space-y-1">
                  <p className="font-semibold text-plum">
                    No document selected yet
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Upload a PDF, DOCX, or TXT file to scope retrieval to that
                    document, or query previously indexed ChromaDB chunks.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {uploadedDocuments.map((doc) => {
                    const isSelected = activeDocumentId === doc.documentId;
                    return (
                      <button
                        key={doc.documentId}
                        type="button"
                        onClick={() => onSelectActiveDocument(doc.documentId)}
                        className={`w-full text-left p-3.5 rounded-2xl flex items-start gap-3 relative overflow-hidden transition-all ${
                          isSelected
                            ? "bg-cream-200/90 border border-coral/30 shadow-sm"
                            : "bg-cream-50/70 hover:bg-cream-100 border border-[#e6d6c2]"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 absolute left-0 top-0 bottom-0 bg-coral" />
                        )}
                        <div className="w-9 h-9 rounded-xl bg-coral/15 text-coral flex items-center justify-center shrink-0">
                          <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              clipRule="evenodd"
                              d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                              fillRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-plum truncate">
                            {doc.filename}
                          </h4>
                          <p className="text-[10px] text-plum-muted">
                            {doc.chunks} chunks • ID{" "}
                            {doc.documentId.slice(0, 8)}
                          </p>
                          <div className="mt-1 flex items-center gap-1 text-[9px] text-sage font-semibold">
                            <span>Indexed in ChromaDB</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  {uploadedDocuments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onSelectActiveDocument(null)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        activeDocumentId === null
                          ? "bg-plum text-cream"
                          : "bg-cream-100 text-plum-muted hover:text-plum"
                      }`}
                    >
                      Query all uploaded documents
                    </button>
                  )}
                </div>
              )}

              {/* Switch or Upload button */}
              <button
                type="button"
                className="w-full text-center text-xs font-medium text-plum-muted hover:text-coral py-2 border border-dashed border-[#dcc7ac] rounded-xl hover:bg-cream-100 transition-colors"
                onClick={onOpenUploadModal}
              >
                + Switch or Add Document
              </button>
            </div>

            {/* Recent Queries */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-plum-muted uppercase tracking-wider px-1">
                Recent Queries
              </div>
              {recentQueries.length === 0 ? (
                <p className="px-2 text-[11px] text-plum-muted">
                  Your recent questions will appear here.
                </p>
              ) : (
                <div className="space-y-1">
                  {recentQueries.map((item, idx) => (
                    <button
                      key={`${idx}-${item}`}
                      type="button"
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-plum hover:bg-cream-200 transition-colors truncate flex items-center gap-2"
                      onClick={() => onSendMessage(item)}
                      disabled={isSending}
                    >
                      <span
                        className={
                          idx % 3 === 0
                            ? "text-coral"
                            : idx % 3 === 1
                              ? "text-mustard-dark"
                              : "text-sage"
                        }
                      >
                        ›
                      </span>
                      <span className="truncate">{item}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Footer Settings */}
          <div className="pt-4 border-t border-[#ebdcca]/80 space-y-2">
            {showWorkspaceInfo && (
              <div className="p-2.5 rounded-xl bg-cream-100 border border-[#e6d6c2] text-[11px] text-plum-muted space-y-0.5">
                <p className="font-semibold text-plum">RAG Configuration</p>
                <p>Top-k retrieval: 5 chunks • ChromaDB</p>
                <p className="truncate">
                  Scope:{" "}
                  {activeDocumentId
                    ? activeDocumentId.slice(0, 12) + "..."
                    : "All indexed chunks"}
                </p>
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-plum-muted">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-cream-300 flex items-center justify-center font-bold text-[10px] text-plum">
                  DM
                </div>
                <span className="font-medium">User Workspace</span>
              </div>
              <button
                type="button"
                aria-label="Toggle workspace retrieval info"
                className="p-1.5 hover:text-plum rounded-lg hover:bg-cream-200 transition-colors"
                onClick={() => setShowWorkspaceInfo((prev) => !prev)}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN CHAT SURFACE */}
        <section className="flex-1 flex flex-col bg-white/90 backdrop-blur rounded-3xl border border-[#e6d6c2] shadow-warm-sm overflow-hidden relative min-w-0">
          {/* Chat Top Bar */}
          <div className="px-4 sm:px-6 py-4 border-b border-[#ebdcca]/80 flex flex-wrap items-center justify-between gap-3 bg-cream-50/70">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 rounded-xl bg-cream-200 text-plum shrink-0"
                onClick={onOpenUploadModal}
                aria-label="Upload or switch document"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 6h16M4 12h16M4 18h16"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
              </button>
              <div className="w-9 h-9 rounded-xl bg-coral/10 text-coral flex items-center justify-center font-bold text-xs shrink-0">
                {extLabel}
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-base font-bold text-plum flex items-center gap-2 flex-wrap">
                  <span className="truncate max-w-[220px] sm:max-w-xs">
                    {activeDocument
                      ? `Chat with ${activeDocument.filename}`
                      : "Chat with Your Documents"}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sage/15 text-sage shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-sage mr-1" />
                    Ready
                  </span>
                </h3>
                <p className="text-[11px] text-plum-muted truncate">
                  {activeDocument
                    ? `Grounded in ${activeDocument.chunks} semantic knowledge chunks (ID: ${activeDocument.documentId.slice(0, 8)}...)`
                    : uploadedDocuments.length > 0
                      ? `Querying across ${uploadedDocuments.length} uploaded documents`
                      : "Upload a PDF, DOCX, or TXT file or query indexed ChromaDB documents"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {uploadedDocuments.length > 0 && (
                <select
                  aria-label="Select active document scope"
                  value={activeDocumentId ?? ""}
                  onChange={(e) =>
                    onSelectActiveDocument(e.target.value || null)
                  }
                  className="lg:hidden text-xs bg-cream-100 border border-[#e2d2bd] rounded-full px-3 py-1.5 text-plum font-medium max-w-[160px]"
                >
                  {uploadedDocuments.map((doc) => (
                    <option key={doc.documentId} value={doc.documentId}>
                      {doc.filename}
                    </option>
                  ))}
                  {uploadedDocuments.length > 1 && (
                    <option value="">All documents</option>
                  )}
                </select>
              )}
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-200 hover:bg-cream-300 text-xs font-semibold text-plum transition-colors"
                onClick={onOpenUploadModal}
              >
                <svg
                  className="w-3.5 h-3.5 text-plum-muted"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                </svg>
                <span>{activeDocument ? "Switch File" : "Upload File"}</span>
              </button>
            </div>
          </div>

          {/* Chat Conversation Scroll Area */}
          <div
            className="flex-1 overflow-y-auto p-6 space-y-6"
            id="chat-messages-container"
            aria-live="polite"
          >
            {/* Empty State Welcome & Suggested Prompts */}
            {messages.length === 0 && !isSending && (
              <div
                className="text-center max-w-xl mx-auto py-6 space-y-5"
                id="empty-state-welcome"
              >
                <div className="w-16 h-16 rounded-2xl bg-coral/10 text-coral flex items-center justify-center mx-auto shadow-sm">
                  <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-3xl font-bold text-plum">
                    What would you like to know?
                  </h3>
                  <p className="text-sm text-plum-muted">
                    Ask questions and get answers grounded in{" "}
                    <span className="font-semibold text-plum">
                      {activeDocument
                        ? activeDocument.filename
                        : "your uploaded documents"}
                    </span>
                    .
                  </p>
                </div>

                {/* Suggested Questions Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
                  {SUGGESTED_PROMPTS.map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      disabled={isSending || isUploading}
                      onClick={() => onSendMessage(item.query)}
                      className="p-3.5 rounded-2xl bg-cream-100 hover:bg-cream-200 border border-[#e8dcca] text-left transition-all hover:scale-[1.01] group disabled:opacity-50"
                    >
                      <div
                        className={`flex items-center justify-between text-xs font-bold mb-1 ${item.tagColor}`}
                      >
                        <span>{item.tag}</span>
                        <span className="group-hover:translate-x-1 transition-transform">
                          →
                        </span>
                      </div>
                      <p className="text-xs text-plum font-medium">
                        {item.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Dynamic Real Conversation Messages */}
            <div className="space-y-6">
              {messages.map((message) => {
                if (message.role === "system") {
                  return (
                    <div key={message.id} className="flex justify-center">
                      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sage-light border border-sage/30 text-sage-dark text-xs font-semibold shadow-warm-sm">
                        <span className="w-2 h-2 rounded-full bg-sage" />
                        <span>{message.content}</span>
                      </div>
                    </div>
                  );
                }

                if (message.role === "user") {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-xl bg-coral text-white rounded-3xl rounded-tr-md p-4 sm:p-5 shadow-coral-glow space-y-1">
                        <div className="flex items-center justify-between gap-4 text-[11px] opacity-80 mb-0.5">
                          <span className="font-medium">You</span>
                          <span>{message.timestamp}</span>
                        </div>
                        <p className="text-sm sm:text-base leading-relaxed font-medium whitespace-pre-wrap">
                          {message.content}
                        </p>
                      </div>
                    </div>
                  );
                }

                const sources = normalizeSources(message.sources);

                return (
                  <div
                    key={message.id}
                    className="flex items-start gap-3.5 max-w-3xl"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-plum text-cream flex items-center justify-center shrink-0 font-serif font-bold text-sm shadow-warm-sm">
                      D<span className="text-coral">M</span>
                    </div>
                    <div className="flex-1 space-y-4 min-w-0">
                      <div
                        className={`rounded-3xl rounded-tl-md p-6 border shadow-warm-sm space-y-4 ${
                          message.isError
                            ? "bg-editorialError-container/40 border-editorialError/30"
                            : "bg-cream-50 border-[#e8dccb]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ebdcca]/80 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-plum text-base">
                              {message.isError
                                ? "Retrieval Error"
                                : "DocMind Retrieval Synthesis"}
                            </span>
                            {!message.isError && (
                              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sage/15 text-sage">
                                ChromaDB Grounded
                              </span>
                            )}
                          </div>
                          {!message.isError && sources.length > 0 && (
                            <span className="text-xs text-plum-muted">
                              Matched {sources.length}{" "}
                              {sources.length === 1 ? "passage" : "passages"}
                            </span>
                          )}
                        </div>

                        <div
                          className={`text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words border-l-[3px] pl-4 ${
                            message.isError
                              ? "border-editorialError text-editorialError-onContainer"
                              : "border-coral text-plum"
                          }`}
                        >
                          {message.content}
                        </div>

                        {sources.length > 0 && (
                          <div className="pt-4 border-t border-[#ebdcca]">
                            <details className="group">
                              <summary className="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-plum uppercase tracking-wider hover:text-coral transition-colors">
                                <div className="flex items-center gap-2">
                                  <svg
                                    className="w-4 h-4 text-coral"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="2"
                                    />
                                  </svg>
                                  <span>
                                    Verified RAG Sources ({sources.length}{" "}
                                    {sources.length === 1 ? "Chunk" : "Chunks"})
                                  </span>
                                </div>
                                <span className="transform group-open:rotate-180 transition-transform text-plum-muted">
                                  ▾
                                </span>
                              </summary>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                                {sources.map((source, idx) => {
                                  const name =
                                    source.filename ||
                                    source.source ||
                                    "Document";
                                  const pageNum =
                                    typeof source.page === "number"
                                      ? `Page ${source.page + 1}`
                                      : null;
                                  const chunkNum =
                                    typeof source.chunk_index === "number"
                                      ? `Chunk #${source.chunk_index + 1}`
                                      : null;

                                  return (
                                    <div
                                      key={`${message.id}-src-${idx}`}
                                      className="p-3 bg-white rounded-2xl border border-[#e5d5c0] shadow-sm hover:border-coral/40 transition-colors"
                                    >
                                      <div className="flex items-center justify-between mb-1.5">
                                        <span
                                          className={`text-[10px] font-bold ${
                                            idx % 2 === 0
                                              ? "text-coral"
                                              : "text-mustard-dark"
                                          }`}
                                        >
                                          SOURCE {String(idx + 1).padStart(2, "0")}
                                        </span>
                                        {pageNum && (
                                          <span className="text-[10px] font-semibold bg-cream-200 text-plum px-1.5 py-0.5 rounded">
                                            {pageNum}
                                          </span>
                                        )}
                                      </div>
                                      <p className="text-xs font-semibold text-plum truncate">
                                        {name}
                                      </p>
                                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-sage font-semibold">
                                        <span>{chunkNum || "Indexed chunk"}</span>
                                        {source.document_id && (
                                          <span className="font-mono text-plum-muted">
                                            {String(source.document_id).slice(0, 8)}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </details>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-start gap-3.5 max-w-3xl">
                  <div className="w-10 h-10 rounded-2xl bg-plum text-cream flex items-center justify-center shrink-0 font-serif font-bold text-sm">
                    D<span className="text-coral">M</span>
                  </div>
                  <div className="bg-cream-100 rounded-3xl p-5 border border-[#ebdcca] shadow-sm flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-coral animate-ping" />
                    <span className="text-xs text-plum font-semibold">
                      Retrieving relevant chunks from ChromaDB &amp;
                      synthesizing answer with Gemini...
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-4 sm:p-6 bg-cream-100/90 border-t border-[#ebdcca]/80">
            <form className="space-y-2" onSubmit={handleSubmit}>
              <div className="relative bg-white rounded-3xl border border-[#e2d2bd] shadow-warm-sm focus-within:border-coral focus-within:ring-2 focus-within:ring-coral/20 transition-all p-2 flex items-center gap-2">
                <button
                  type="button"
                  className="p-2.5 rounded-2xl text-plum-muted hover:text-plum hover:bg-cream-100 transition-colors"
                  onClick={onOpenUploadModal}
                  title="Upload or attach document"
                  aria-label="Upload or attach document"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                    />
                  </svg>
                </button>
                <input
                  id="chat-input-field"
                  type="text"
                  value={question}
                  onChange={(e) => onQuestionChange(e.target.value)}
                  disabled={isSending}
                  placeholder="Ask anything about your document..."
                  className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-sm sm:text-base text-plum placeholder-plum-muted/70 px-2 py-2"
                />
                <button
                  type="submit"
                  disabled={isSending || isUploading || !question.trim()}
                  aria-label="Send question"
                  className="bg-coral hover:bg-coral-hover disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-2xl shadow-coral-glow transition-all transform hover:scale-105 active:scale-95 shrink-0 flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                    />
                  </svg>
                </button>
              </div>
              <div className="flex items-center justify-between px-3 text-[11px] text-plum-muted">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage" />
                  Answers are generated using information retrieved strictly
                  from your document.
                </span>
                <span className="hidden sm:inline font-mono text-[10px]">
                  LangChain + ChromaDB
                </span>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
