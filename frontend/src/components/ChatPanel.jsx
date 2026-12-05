import { useEffect, useRef } from "react";

function formatSources(sources) {
  if (!Array.isArray(sources) || sources.length === 0) {
    return [];
  }

  const seen = new Set();
  const labels = [];

  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    const name = source.filename || source.source || "Document";
    const pageLabel =
      typeof source.page === "number" ? ` (p. ${source.page + 1})` : "";
    const label = `${name}${pageLabel}`;
    if (!seen.has(label)) {
      seen.add(label);
      labels.push(label);
    }
  }

  return labels;
}

export function ChatPanel({
  messages,
  question,
  onQuestionChange,
  onSendMessage,
  isSending,
  isUploading,
  activeDocument,
}) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSendMessage();
    }
  };

  const scopeLabel = activeDocument
    ? `Querying: ${activeDocument.filename} (ID: ${activeDocument.documentId.slice(0, 8)}...)`
    : "Querying all indexed documents";

  return (
    <div className="chat-container">
      <div className="messages" aria-live="polite">
        {messages.length === 0 && !isSending ? (
          <div className="empty-state">
            Upload a PDF, DOCX, or TXT file above, then ask a question about its
            contents.
          </div>
        ) : (
          messages.map((message) => {
            const sourceLabels = formatSources(message.sources);
            return (
              <div
                key={message.id}
                className={`message ${message.role}${message.isError ? " error" : ""}`}
              >
                <div className="message-content">{message.content}</div>
                {sourceLabels.length > 0 && (
                  <div className="message-sources">
                    Sources: {sourceLabels.join(", ")}
                  </div>
                )}
              </div>
            );
          })
        )}
        {isSending && <div className="message assistant">Thinking...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div className="scope-hint">{scopeLabel}</div>

      <div className="input-area">
        <input
          type="text"
          placeholder="Ask something about your document..."
          value={question}
          onChange={(e) => onQuestionChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
          aria-label="Ask a question about your document"
        />
        <button
          type="button"
          onClick={onSendMessage}
          disabled={isSending || isUploading || !question.trim()}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
      </div>
    </div>
  );
}
