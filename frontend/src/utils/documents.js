export const ALLOWED_EXTENSIONS = [".pdf", ".txt", ".docx"];
export const ALLOWED_FILE_ACCEPT = ALLOWED_EXTENSIONS.join(",");

export function hasAllowedExtension(filename = "") {
  const lower = filename.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function getFileExtension(filename = "", fallback = "DOC") {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase() : fallback;
}

export function formatBytes(bytes) {
  if (typeof bytes !== "number" || Number.isNaN(bytes) || bytes <= 0) {
    return "";
  }
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimeNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
