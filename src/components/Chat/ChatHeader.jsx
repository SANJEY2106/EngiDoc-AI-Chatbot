import { Filter, PanelLeftOpen, Trash2 } from 'lucide-react';
import './ChatHeader.css';

export function ChatHeader({
  isDesktopSidebarOpen,
  onOpenSidebar,
  documentCount,
  selectedDocs,
  messageCount,
  onClearConversation,
}) {
  return (
    <header className="chat-header">
      <div className="chat-header-left">
        <button
          type="button"
          id="sidebar-open-btn"
          className={`header-menu-btn ${
            isDesktopSidebarOpen ? 'is-desktop-hidden' : ''
          }`}
          onClick={onOpenSidebar}
          aria-label="Open documents sidebar"
          title="Open documents sidebar"
        >
          <PanelLeftOpen size={17} />
        </button>

        <div className="chat-header-meta">
          {messageCount > 0 ? (
            <h1 className="chat-header-title">Engineering Spec Assistant</h1>
          ) : (
            <div className="chat-header-title">Engineering Spec Assistant</div>
          )}
          <div className="chat-header-subtitle">
            <span className="status-dot" aria-hidden="true" />
            {selectedDocs.length > 0 ? (
              <span className="scope-badge">
                <Filter size={10} />
                Scoped to {selectedDocs.length} PDF
                {selectedDocs.length === 1 ? '' : 's'}
              </span>
            ) : (
              <span>
                Searching {documentCount} indexed document
                {documentCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="chat-header-actions">
        <button
          type="button"
          id="clear-conversation-btn"
          className="clear-chat-btn"
          onClick={onClearConversation}
          disabled={messageCount === 0}
          aria-label="Clear conversation"
          title="Clear conversation history"
        >
          <Trash2 size={14} />
          <span>Clear chat</span>
        </button>
      </div>
    </header>
  );
}
