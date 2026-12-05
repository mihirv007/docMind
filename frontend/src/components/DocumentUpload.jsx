import { useRef } from "react";

function formatBytes(bytes) {
  if (typeof bytes !== "number" || Number.isNaN(bytes)) {
    return "";
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentUpload({
  selectedFile,
  onSelectFile,
  onUpload,
  uploadState,
  onDismissStatus,
  uploadedDocuments,
  activeDocumentId,
  onSelectActiveDocument,
}) {
  const fileInputRef = useRef(null);
  const isBusy =
    uploadState.status === "uploading" || uploadState.status === "processing";

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    onSelectFile(file);
  };

  const handleUploadClick = async () => {
    const succeeded = await onUpload();
    if (succeeded && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="upload-section" aria-label="Document upload">
      <div className="upload">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.docx"
          onChange={handleFileChange}
          disabled={isBusy}
          aria-label="Choose a PDF, DOCX, or TXT document"
        />
        <button type="button" onClick={handleUploadClick} disabled={isBusy}>
          {uploadState.status === "uploading"
            ? "Uploading..."
            : uploadState.status === "processing"
              ? "Processing..."
              : "Upload"}
        </button>
      </div>

      {uploadState.status === "uploading" && (
        <div className="status-banner info" role="status" aria-live="polite">
          <div className="status-row">
            <span>
              Uploading <strong>{selectedFile?.name}</strong>
              {uploadState.percent !== null ? ` (${uploadState.percent}%)` : "..."}
            </span>
            {uploadState.totalBytes ? (
              <span className="status-meta">
                {formatBytes(uploadState.loadedBytes)} /{" "}
                {formatBytes(uploadState.totalBytes)}
              </span>
            ) : null}
          </div>
          <div className="progress-track">
            <div
              className={
                uploadState.percent !== null
                  ? "progress-fill"
                  : "progress-fill indeterminate"
              }
              style={
                uploadState.percent !== null
                  ? { width: `${uploadState.percent}%` }
                  : undefined
              }
            />
          </div>
        </div>
      )}

      {uploadState.status === "processing" && (
        <div className="status-banner info" role="status" aria-live="polite">
          <div className="status-row">
            <span>
              Processing <strong>{selectedFile?.name}</strong>: extracting text,
              chunking, and generating embeddings...
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill indeterminate" />
          </div>
        </div>
      )}

      {uploadState.status === "success" && (
        <div className="status-banner success" role="status">
          <div className="status-row">
            <span>{uploadState.message}</span>
            <button
              type="button"
              className="dismiss-btn"
              onClick={onDismissStatus}
              aria-label="Dismiss upload message"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {uploadState.status === "error" && (
        <div className="status-banner error" role="alert">
          <div className="status-row">
            <span>{uploadState.message}</span>
            <button
              type="button"
              className="dismiss-btn"
              onClick={onDismissStatus}
              aria-label="Dismiss error message"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {uploadedDocuments.length > 0 && (
        <div className="documents-bar" aria-label="Uploaded documents">
          <span className="documents-label">Active context:</span>
          <div className="documents-list">
            {uploadedDocuments.map((doc) => {
              const isActive = activeDocumentId === doc.documentId;
              return (
                <button
                  key={doc.documentId}
                  type="button"
                  className={`doc-chip ${isActive ? "active" : ""}`}
                  onClick={() => onSelectActiveDocument(doc.documentId)}
                  title={`Document ID: ${doc.documentId} (${doc.chunks} chunks)`}
                >
                  {doc.filename} ({doc.chunks} chunks)
                </button>
              );
            })}
            {uploadedDocuments.length > 1 && (
              <button
                type="button"
                className={`doc-chip ${activeDocumentId === null ? "active" : ""}`}
                onClick={() => onSelectActiveDocument(null)}
              >
                All documents
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
