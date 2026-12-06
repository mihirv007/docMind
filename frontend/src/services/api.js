const UPLOAD_TIMEOUT_MS = 180_000;
const CHAT_TIMEOUT_MS = 60_000;

export function getApiBaseUrl() {
  const configured = import.meta.env.VITE_API_URL;
  if (typeof configured !== "string" || !configured.trim()) {
    throw new Error(
      "VITE_API_URL is not configured. Set it in frontend/.env.local or Vercel environment variables."
    );
  }
  return configured.trim().replace(/\/+$/, "");
}

function parseErrorPayload(rawText, fallbackMessage) {
  if (!rawText) {
    return fallbackMessage;
  }
  try {
    const parsed = JSON.parse(rawText);
    if (typeof parsed?.detail === "string" && parsed.detail.trim()) {
      return parsed.detail;
    }
    if (typeof parsed?.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
  } catch {
    // Non-JSON error body
  }
  return fallbackMessage;
}

export async function checkHealth({ signal } = {}) {
  const response = await fetch(`${getApiBaseUrl()}/health`, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed (HTTP ${response.status})`);
  }

  return response.json();
}

export async function listDocuments({ signal } = {}) {
  const response = await fetch(`${getApiBaseUrl()}/documents`, {
    method: "GET",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load documents (HTTP ${response.status})`);
  }

  return response.json();
}

export function uploadDocument(
  file,
  { onUploadProgress, onProcessingStart, signal } = {}
) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);

    xhr.open("POST", `${getApiBaseUrl()}/upload`);
    xhr.timeout = UPLOAD_TIMEOUT_MS;

    const handleAbortSignal = () => {
      xhr.abort();
    };

    if (signal) {
      if (signal.aborted) {
        reject(new Error("Upload was cancelled."));
        return;
      }
      signal.addEventListener("abort", handleAbortSignal, { once: true });
    }

    const cleanup = () => {
      if (signal) {
        signal.removeEventListener("abort", handleAbortSignal);
      }
    };

    xhr.upload.onprogress = (event) => {
      if (!onUploadProgress) return;
      onUploadProgress({
        loaded: event.loaded,
        total: event.lengthComputable ? event.total : null,
        percent:
          event.lengthComputable && event.total > 0
            ? Math.round((event.loaded / event.total) * 100)
            : null,
      });
    };

    xhr.upload.onload = () => {
      onProcessingStart?.();
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data);
        } catch {
          reject(new Error("Received an invalid response from the server."));
        }
        return;
      }

      const message = parseErrorPayload(
        xhr.responseText,
        `Upload failed (HTTP ${xhr.status}).`
      );
      reject(new Error(message));
    };

    xhr.onerror = () => {
      cleanup();
      reject(
        new Error(
          "Unable to reach the backend server. Please verify it is running."
        )
      );
    };

    xhr.ontimeout = () => {
      cleanup();
      reject(
        new Error(
          "Upload timed out while processing the document. Please try again."
        )
      );
    };

    xhr.onabort = () => {
      cleanup();
      reject(new Error("Upload was cancelled."));
    };

    xhr.send(formData);
  });
}

export async function askQuestion({
  question,
  documentId = null,
  signal,
  timeoutMs = CHAT_TIMEOUT_MS,
} = {}) {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new Error("Request was cancelled.");
    }
    signal.addEventListener("abort", forwardAbort, { once: true });
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question,
        document_id: documentId || null,
      }),
      signal: controller.signal,
    });

    const rawText = await response.text();

    if (!response.ok) {
      throw new Error(
        parseErrorPayload(rawText, `Chat request failed (HTTP ${response.status}).`)
      );
    }

    try {
      return JSON.parse(rawText);
    } catch {
      throw new Error("Received an invalid JSON response from the server.");
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(
        timedOut
          ? "The server took too long to respond. Please try again."
          : "Request was cancelled."
      );
    }
    if (error instanceof TypeError) {
      throw new Error(
        "Unable to reach the backend server. Please check your connection."
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", forwardAbort);
    }
  }
}
