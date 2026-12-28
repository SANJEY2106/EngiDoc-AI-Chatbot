import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatHeader } from './components/Chat/ChatHeader';
import { MessageList } from './components/Chat/MessageList';
import { MessageInput } from './components/Chat/MessageInput';
import { SourcePreviewModal } from './components/Modals/SourcePreviewModal';
import { ConfirmModal } from './components/Modals/ConfirmModal';
import {
  askQuestion,
  checkHealth,
  deletePdfDocument,
  fetchDocuments,
  uploadPdfDocument,
} from './services/api';
import './styles/layout.css';

export function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    geminiConfigured: false,
    checked: false,
  });

  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [previewData, setPreviewData] = useState(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [toastText, setToastText] = useState('');

  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((text) => {
    setToastText(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(''), 3800);
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const health = await checkHealth();
        if (!active) return;
        setBackendStatus({
          connected: true,
          geminiConfigured: Boolean(health.geminiConfigured),
          checked: true,
        });

        const docs = await fetchDocuments();
        if (!active) return;
        setDocuments(docs);
      } catch {
        if (!active) return;
        setBackendStatus({
          connected: false,
          geminiConfigured: false,
          checked: true,
        });
      }
    }

    bootstrap();
    return () => {
      active = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selectedDocs = useMemo(
    () => documents.filter((doc) => selectedDocIds.includes(doc.id)),
    [documents, selectedDocIds]
  );

  const handleOpenSidebar = () => {
    if (window.innerWidth <= 900) {
      setIsMobileSidebarOpen(true);
    } else {
      setIsDesktopSidebarOpen(true);
    }
  };

  const handleUploadFiles = async (files) => {
    if (!backendStatus.connected) {
      showToast('Start the FastAPI backend on port 8000 to upload PDFs');
      return;
    }

    for (const file of files) {
      const tempId = `uploading-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const placeholder = {
        id: tempId,
        filename: file.name,
        title: file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' '),
        category: 'Uploaded PDF',
        standard: 'Parsing PDF…',
        pages: 0,
        sizeMB: Math.max(0.01, file.size / (1024 * 1024)),
        uploadedAt: new Date().toISOString().slice(0, 10),
        status: 'indexing',
        progress: 45,
        revision: 'Uploading',
        summary: 'Extracting text and indexing chunks on the FastAPI backend…',
        sampleExcerpt: '',
        sections: [],
      };

      setDocuments((prev) => [placeholder, ...prev]);

      try {
        const savedDoc = await uploadPdfDocument(file);
        setDocuments((prev) =>
          prev.map((doc) => (doc.id === tempId ? savedDoc : doc))
        );
        showToast(`Indexed ${savedDoc.filename} (${savedDoc.pages} pages)`);
      } catch (err) {
        setDocuments((prev) => prev.filter((doc) => doc.id !== tempId));
        showToast(err.message || `Failed to upload ${file.name}`);
      }
    }
  };

  const handleToggleSelectDoc = (docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleRemoveDoc = async (docId) => {
    const target = documents.find((d) => d.id === docId);
    try {
      await deletePdfDocument(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
      if (previewData?.document?.id === docId) {
        setPreviewData(null);
      }
      if (target) showToast(`Removed ${target.filename}`);
    } catch (err) {
      showToast(err.message || 'Could not remove document');
    }
  };

  const handleSendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isGenerating) return;

    const userMsg = {
      id: `msg-user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
      scopedDocIds: [...selectedDocIds],
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsGenerating(true);

    try {
      const reply = await askQuestion(trimmed, selectedDocIds);
      const assistantMsg = {
        id: `msg-assistant-${Date.now()}`,
        role: 'assistant',
        content: reply.content,
        sources: reply.sources || [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMsg = {
        id: `msg-error-${Date.now()}`,
        role: 'assistant',
        content: {
          summary:
            'Could not reach the Phase 2 backend server (`http://localhost:8000`). Make sure FastAPI is running.',
          bullets: [
            'Open a second terminal inside `backend/`.',
            'Run `uvicorn app.main:app --reload --port 8000`.',
            'Make sure `GEMINI_API_KEY` is configured inside `backend/.env`.',
          ],
          note: err.message || 'Network connection error.',
        },
        sources: [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenSource = (citation) => {
    const doc = documents.find((d) => d.id === citation.docId) || null;
    setPreviewData({ document: doc, citation });
  };

  const handlePreviewDoc = (doc) => {
    setPreviewData({ document: doc, citation: null });
    if (window.innerWidth <= 900) {
      setIsMobileSidebarOpen(false);
    }
  };

  const handleConfirmClearChat = () => {
    setMessages([]);
    setIsGenerating(false);
    setIsClearModalOpen(false);
    showToast('Conversation cleared');
  };

  return (
    <div className="app-shell">
      <Sidebar
        documents={documents}
        selectedDocIds={selectedDocIds}
        isDesktopOpen={isDesktopSidebarOpen}
        isMobileOpen={isMobileSidebarOpen}
        onCloseDesktop={() => setIsDesktopSidebarOpen(false)}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onUploadFiles={handleUploadFiles}
        onToggleSelectDoc={handleToggleSelectDoc}
        onClearDocSelection={() => setSelectedDocIds([])}
        onPreviewDoc={handlePreviewDoc}
        onRemoveDoc={handleRemoveDoc}
        fileInputRef={fileInputRef}
        backendStatus={backendStatus}
      />

      <div className="chat-workspace">
        <ChatHeader
          isDesktopSidebarOpen={isDesktopSidebarOpen}
          onOpenSidebar={handleOpenSidebar}
          documentCount={documents.length}
          selectedDocs={selectedDocs}
          messageCount={messages.length}
          onClearConversation={() => setIsClearModalOpen(true)}
        />

        <MessageList
          messages={messages}
          isGenerating={isGenerating}
          documentCount={documents.length}
          onSelectPrompt={handleSendMessage}
          onOpenSource={handleOpenSource}
        />

        <MessageInput
          onSendMessage={handleSendMessage}
          isGenerating={isGenerating}
          onTriggerUpload={() => fileInputRef.current?.click()}
          selectedDocs={selectedDocs}
          onRemoveScopeDoc={handleToggleSelectDoc}
        />
      </div>

      <SourcePreviewModal
        previewData={previewData}
        onClose={() => setPreviewData(null)}
      />

      <ConfirmModal
        isOpen={isClearModalOpen}
        title="Clear conversation?"
        description="This will remove all messages in the current chat session. Your uploaded engineering PDFs in the sidebar will remain untouched."
        confirmLabel="Clear conversation"
        cancelLabel="Keep messages"
        onConfirm={handleConfirmClearChat}
        onCancel={() => setIsClearModalOpen(false)}
      />

      {toastText && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span className="toast-dot" aria-hidden="true" />
          <span>{toastText}</span>
        </div>
      )}
    </div>
  );
}

export default App;
