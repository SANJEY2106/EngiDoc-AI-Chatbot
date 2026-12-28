import { useEffect, useRef, useState } from 'react';
import { Loader2, Paperclip, Send, X } from 'lucide-react';
import './MessageInput.css';

export function MessageInput({
  onSendMessage,
  isGenerating,
  onTriggerUpload,
  selectedDocs,
  onRemoveScopeDoc,
}) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    const syncHeight = () => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = 'auto';
      const nextHeight = Math.min(el.scrollHeight, 156);
      el.style.height = `${nextHeight}px`;
      el.style.overflowY = el.scrollHeight > 156 ? 'auto' : 'hidden';
    };
    syncHeight();
    window.addEventListener('resize', syncHeight);
    return () => window.removeEventListener('resize', syncHeight);
  }, [value]);

  const canSend = value.trim().length > 0 && !isGenerating;

  const submit = () => {
    if (!canSend) return;
    onSendMessage(value.trim());
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="composer-shell">
      <div className="composer-container">
        {selectedDocs.length > 0 && (
          <div className="composer-scope-bar" aria-label="Active document filters">
            <span className="composer-scope-label">Context:</span>
            {selectedDocs.map((doc) => (
              <span key={doc.id} className="composer-scope-chip">
                <span>{doc.filename}</span>
                <button
                  type="button"
                  onClick={() => onRemoveScopeDoc(doc.id)}
                  aria-label={`Remove ${doc.filename} from context`}
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        )}

        <form
          className="composer-box"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <button
            type="button"
            id="composer-upload-btn"
            className="composer-attach-btn"
            onClick={onTriggerUpload}
            aria-label="Upload PDF document"
            title="Upload engineering PDF"
          >
            <Paperclip size={18} />
          </button>

          <textarea
            ref={textareaRef}
            id="chat-message-input"
            className="composer-textarea"
            rows={1}
            placeholder="Ask about your engineering PDFs..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGenerating}
            aria-label="Message input"
          />

          <button
            type="submit"
            id="chat-send-btn"
            className="composer-send-btn"
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
          >
            {isGenerating ? (
              <Loader2 size={15} className="spin-icon" />
            ) : (
              <>
                <span className="send-label">Send</span>
                <Send size={14} />
              </>
            )}
          </button>
        </form>

        <div className="composer-footer-row">
          <span>
            Phase 2 RAG — Answers grounded in your uploaded PDFs via Gemini API
          </span>
          <span className="composer-hint">
            <kbd>Enter</kbd> to send · <kbd>Shift</kbd>+<kbd>Enter</kbd> new line
          </span>
        </div>
      </div>
    </div>
  );
}
