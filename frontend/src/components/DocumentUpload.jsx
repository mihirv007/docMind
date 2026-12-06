import { useEffect, useRef, useState } from "react";
import { ALLOWED_FILE_ACCEPT, formatBytes } from "../utils/documents";

export function DocumentUpload({
  isOpen,
  onClose,
  selectedFile,
  onFilePicked,
  uploadState,
  onResetUpload,
  onGoToChat,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isUploading = uploadState.status === "uploading";
  const isProcessing = uploadState.status === "processing";
  const isSuccess = uploadState.status === "success";
  const isError = uploadState.status === "error";
  const showPhaseB = isUploading || isProcessing || isSuccess;

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      onFilePicked(file);
    }
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    if (file) {
      onFilePicked(file);
    }
  };

  const activeFilename = uploadState.filename || selectedFile?.name || "Document";
  const totalBytesLabel = formatBytes(uploadState.totalBytes);
  const loadedBytesLabel = formatBytes(uploadState.loadedBytes);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-plum/60 backdrop-blur-sm transition-opacity"
      id="upload-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="bg-cream-100 rounded-3xl max-w-xl w-full border border-[#e6d6c2] shadow-warm-lg overflow-hidden relative transform transition-transform">
        {/* Close button */}
        <button
          type="button"
          className="absolute top-5 right-5 p-2 rounded-full hover:bg-cream-200 text-plum-muted hover:text-plum transition-colors z-10"
          onClick={onClose}
          aria-label="Close upload modal"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M6 18L18 6M6 6l12 12"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />
          </svg>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_FILE_ACCEPT}
          className="hidden"
          onChange={handleFileChange}
          aria-label="Choose a PDF, DOCX, or TXT document"
        />

        {/* PHASE A: DRAG & DROP UPLOAD FORM */}
        {!showPhaseB && (
          <div className="p-8 sm:p-10 space-y-6" id="upload-phase-input">
            <div className="text-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-coral">
                Add Knowledge
              </span>
              <h3
                id="upload-modal-title"
                className="font-serif text-3xl font-bold text-plum"
              >
                Give your AI something to read.
              </h3>
              <p className="text-sm text-plum-muted">
                Drop your research, filings, or manuals to extract and vectorize
                knowledge instantly.
              </p>
            </div>

            {isError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-editorialError-container border border-editorialError/30 text-editorialError-onContainer text-xs sm:text-sm flex items-start justify-between gap-3"
              >
                <span>{uploadState.message}</span>
                <button
                  type="button"
                  onClick={onResetUpload}
                  className="font-bold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            <div
              role="button"
              tabIndex={0}
              onClick={triggerFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  triggerFilePicker();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all group space-y-4 ${
                isDragging
                  ? "border-coral bg-white shadow-warm-sm"
                  : "border-[#d8c5ad] hover:border-coral bg-white/70 hover:bg-white"
              }`}
            >
              <div className="w-20 h-20 rounded-2xl bg-cream-200 text-coral flex items-center justify-center mx-auto group-hover:scale-105 transition-transform relative">
                <svg
                  className="w-10 h-10"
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
                <div className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-coral text-white flex items-center justify-center font-bold text-xs">
                  +
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-serif text-lg font-bold text-plum group-hover:text-coral transition-colors">
                  Drop your document here
                </p>
                <p className="text-xs text-plum-muted">
                  or click anywhere to browse from your computer
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-200/80 text-[11px] font-semibold text-plum-muted">
                <span>Supported:</span>
                <span className="text-plum font-bold">PDF, DOCX, TXT</span>
                <span>• Up to 20MB</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                className="w-full py-3.5 px-6 rounded-full bg-coral hover:bg-coral-hover text-white font-semibold text-sm shadow-coral-glow transition-all"
                onClick={triggerFilePicker}
              >
                Browse Files &amp; Start Processing
              </button>
            </div>
          </div>
        )}

        {/* PHASE B: HONEST REAL-TIME PROCESSING STAGES */}
        {showPhaseB && (
          <div className="p-8 sm:p-10 space-y-6" id="upload-phase-processing">
            <div className="text-center space-y-2">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  isSuccess
                    ? "bg-sage-light text-sage-dark"
                    : "bg-mustard/20 text-mustard-dark"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSuccess ? "bg-sage" : "bg-mustard-dark animate-pulse"
                  }`}
                />
                {isSuccess ? "Document Indexed" : "Embedding Pipeline Active"}
              </div>
              <h3
                id="upload-modal-title"
                className="font-serif text-3xl font-bold text-plum"
              >
                {isSuccess
                  ? "Ready for grounded chat."
                  : "Understanding your document..."}
              </h3>
              <p className="text-xs text-plum-muted">
                Embeddings are created once during document processing and
                stored in ChromaDB.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#e5d5c0] space-y-4">
              {/* Step 1: Upload transfer */}
              <div
                className={`flex items-center gap-3 text-sm transition-colors ${
                  isUploading
                    ? "text-coral font-bold"
                    : "text-sage font-semibold"
                }`}
              >
                {isUploading ? (
                  <span className="w-6 h-6 rounded-full bg-coral/20 text-coral flex items-center justify-center text-xs shrink-0 animate-spin-slow">
                    ●
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-sage text-white flex items-center justify-center text-xs font-bold shrink-0">
                    ✓
                  </span>
                )}
                <div className="flex-1 flex justify-between gap-2 min-w-0">
                  <span>
                    {isUploading ? "Uploading document" : "Document uploaded"}
                  </span>
                  <span className="text-xs font-mono text-plum-muted truncate max-w-[200px]">
                    {isUploading && uploadState.percent !== null
                      ? `${uploadState.percent}% (${loadedBytesLabel}/${totalBytesLabel})`
                      : activeFilename}
                  </span>
                </div>
              </div>

              {/* Step 2: Extraction, chunking & embeddings */}
              <div
                className={`flex items-center gap-3 text-sm transition-colors ${
                  isSuccess
                    ? "text-sage font-semibold"
                    : isProcessing
                      ? "text-coral font-bold"
                      : "text-plum-muted"
                }`}
              >
                {isSuccess ? (
                  <span className="w-6 h-6 rounded-full bg-sage text-white flex items-center justify-center text-xs font-bold shrink-0">
                    ✓
                  </span>
                ) : isProcessing ? (
                  <span className="w-6 h-6 rounded-full bg-coral/20 text-coral flex items-center justify-center text-xs shrink-0 animate-spin-slow">
                    ●
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-cream-200 text-plum-muted flex items-center justify-center text-xs shrink-0">
                    ○
                  </span>
                )}
                <div className="flex-1 flex justify-between gap-2">
                  <span>
                    {isSuccess
                      ? "Text extracted & embeddings generated"
                      : isProcessing
                        ? "Extracting text, chunking & embedding..."
                        : "Extract text & generate embeddings"}
                  </span>
                  <span className="text-xs font-mono text-plum-muted shrink-0">
                    {isSuccess
                      ? `${uploadState.chunks} chunks`
                      : isProcessing
                        ? "in progress"
                        : "pending"}
                  </span>
                </div>
              </div>

              {/* Step 3: ChromaDB storage */}
              <div
                className={`flex items-center gap-3 text-sm transition-colors ${
                  isSuccess ? "text-sage font-bold" : "text-plum-muted"
                }`}
              >
                {isSuccess ? (
                  <span className="w-6 h-6 rounded-full bg-sage text-white flex items-center justify-center text-xs font-bold shrink-0">
                    ✓
                  </span>
                ) : (
                  <span className="w-6 h-6 rounded-full bg-cream-200 text-plum-muted flex items-center justify-center text-xs shrink-0">
                    ○
                  </span>
                )}
                <div className="flex-1 flex justify-between gap-2">
                  <span>
                    {isSuccess
                      ? "Stored in ChromaDB & ready to chat"
                      : "Save to ChromaDB knowledge base"}
                  </span>
                  <span className="text-xs font-mono shrink-0">
                    {isSuccess && uploadState.documentId
                      ? `ID: ${uploadState.documentId.slice(0, 8)}`
                      : "awaiting"}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress bar (real byte % during upload, honest indeterminate bar during server processing) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-plum-muted">
                <span className="font-medium text-plum">
                  {isUploading && "Transferring file to FastAPI backend..."}
                  {isProcessing &&
                    "Server processing & generating Gemini embeddings..."}
                  {isSuccess && uploadState.message}
                </span>
                {isUploading && uploadState.percent !== null && (
                  <span className="font-bold text-coral">
                    {uploadState.percent}%
                  </span>
                )}
              </div>
              <div className="w-full h-2.5 bg-cream-200 rounded-full overflow-hidden">
                {isUploading && uploadState.percent !== null && (
                  <div
                    className="h-full bg-gradient-to-r from-mustard via-coral to-sage rounded-full transition-all duration-150"
                    style={{ width: `${uploadState.percent}%` }}
                  />
                )}
                {(isProcessing ||
                  (isUploading && uploadState.percent === null)) && (
                  <div className="h-full bg-gradient-to-r from-mustard via-coral to-sage rounded-full animate-indeterminate" />
                )}
                {isSuccess && (
                  <div className="h-full bg-gradient-to-r from-mustard via-coral to-sage rounded-full w-full" />
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {isSuccess ? (
                <>
                  <button
                    type="button"
                    className="px-6 py-2.5 rounded-full bg-cream-200 hover:bg-cream-300 text-plum font-semibold text-xs transition-colors"
                    onClick={onResetUpload}
                  >
                    Upload Another
                  </button>
                  <button
                    type="button"
                    className="px-6 py-2.5 rounded-full bg-coral hover:bg-coral-hover text-white font-semibold text-xs shadow-coral-glow transition-colors"
                    onClick={onGoToChat}
                  >
                    Start Chatting →
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="px-6 py-2.5 rounded-full bg-plum hover:bg-plum-light text-cream font-semibold text-xs transition-colors"
                  onClick={onClose}
                >
                  Cancel Upload
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
