function getFileExtension(filename = "") {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase() : "DOC";
}

function getBadgeClasses(ext) {
  if (ext === "PDF") return "bg-coral/15 text-coral";
  if (ext === "DOCX") return "bg-mustard/20 text-mustard-dark";
  return "bg-sage/20 text-sage-dark";
}

export function DocumentLibrary({
  uploadedDocuments,
  activeDocumentId,
  onSelectDocumentAndChat,
  onOpenUploadModal,
}) {
  return (
    <div className="flex-1" id="view-library">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12 space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#ebdcca]/70">
          <div>
            <span className="text-xs uppercase font-bold tracking-widest text-coral">
              Knowledge Repositories
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-plum mt-1">
              Your Documents
            </h2>
            <p className="text-plum-muted text-base mt-2">
              Browse processed documents, inspect ChromaDB chunk counts, or
              switch active conversational context.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white text-sm font-semibold px-6 py-3 rounded-full shadow-coral-glow transition-all shrink-0"
            onClick={onOpenUploadModal}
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
            <span>Upload Document</span>
          </button>
        </div>

        {/* Documents Grid */}
        {uploadedDocuments.length === 0 ? (
          <div className="bg-white/90 rounded-3xl p-10 border border-[#e6d6c2] shadow-warm-sm text-center max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-cream-200 text-coral flex items-center justify-center mx-auto">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
            <h3 className="font-serif text-2xl font-bold text-plum">
              No documents uploaded in this session yet
            </h3>
            <p className="text-sm text-plum-muted max-w-md mx-auto">
              Upload a PDF, DOCX, or TXT file to extract text, generate Gemini
              embeddings, and index chunks into ChromaDB.
            </p>
            <div className="pt-2">
              <button
                type="button"
                className="inline-flex items-center gap-2 bg-coral hover:bg-coral-hover text-white text-sm font-semibold px-6 py-3 rounded-full shadow-coral-glow transition-all"
                onClick={onOpenUploadModal}
              >
                + Upload Your First Document
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {uploadedDocuments.map((doc) => {
              const ext = getFileExtension(doc.filename);
              const isActive = activeDocumentId === doc.documentId;

              return (
                <div
                  key={doc.documentId}
                  className={
                    isActive
                      ? "bg-white rounded-3xl p-6 border-2 border-coral/40 shadow-warm-md hover:shadow-warm-lg transition-all flex flex-col justify-between group relative overflow-hidden"
                      : "bg-white rounded-3xl p-6 border border-[#e6d6c2] shadow-warm-sm hover:shadow-warm-md transition-all flex flex-col justify-between group"
                  }
                >
                  {isActive && (
                    <div className="absolute top-0 right-0 bg-coral text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Active Chat
                    </div>
                  )}

                  <div>
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm mb-5 group-hover:scale-110 transition-transform ${getBadgeClasses(ext)}`}
                    >
                      {ext}
                    </div>
                    <h3
                      className="font-serif text-xl font-bold text-plum truncate mb-1"
                      title={doc.filename}
                    >
                      {doc.filename}
                    </h3>
                    <p className="text-xs text-plum-muted mb-4">
                      Uploaded {doc.uploadedAt} • {doc.chunks} chunks
                    </p>
                    <div className="space-y-2 py-3 border-t border-cream-200 text-xs">
                      <div className="flex justify-between gap-2 text-plum-muted">
                        <span>Document ID</span>
                        <span
                          className="font-mono text-plum font-semibold truncate max-w-[160px]"
                          title={doc.documentId}
                        >
                          {doc.documentId.slice(0, 12)}...
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 text-plum-muted">
                        <span>Chunking Method</span>
                        <span className="text-plum font-semibold">
                          Recursive (1000 chars)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-cream-200 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sage">
                      <span className="w-2 h-2 rounded-full bg-sage" />
                      Ready
                    </span>
                    <button
                      type="button"
                      className={
                        isActive
                          ? "px-4 py-2 rounded-xl bg-plum hover:bg-plum-light text-cream text-xs font-semibold transition-colors"
                          : "px-4 py-2 rounded-xl bg-cream-200 hover:bg-cream-300 text-plum text-xs font-semibold transition-colors"
                      }
                      onClick={() => onSelectDocumentAndChat(doc.documentId)}
                    >
                      {isActive ? "Open Chat →" : "Start Chat →"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
