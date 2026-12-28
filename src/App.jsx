import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { ChatHeader } from './components/Chat/ChatHeader';
import { MessageList } from './components/Chat/MessageList';
import { MessageInput } from './components/Chat/MessageInput';
import { SourcePreviewModal } from './components/Modals/SourcePreviewModal';
import { ConfirmModal } from './components/Modals/ConfirmModal';
import { INITIAL_DOCUMENTS } from './data/mockDocuments';
import { INITIAL_MESSAGES, generateMockResponse } from './data/mockResponses';
import './styles/layout.css';

function buildUploadedDoc(file, index) {
  const cleanTitle = file.name
    .replace(/\.pdf$/i, '')
    .replace(/[_-]+/g, ' ')
    .trim();
  const sizeMB = Math.max(0.08, file.size / (1024 * 1024));
  const mockPages = Math.max(8, Math.round(sizeMB * 16 + 12));

  return {
    id: `doc-upload-${Date.now()}-${index}`,
    filename: file.name,
    title: cleanTitle || 'Uploaded Automotive Specification',
    category: 'Uploaded PDF',
    standard: 'Pending Parse',
    pages: mockPages,
    sizeMB,
    uploadedAt: new Date().toISOString().slice(0, 10),
    status: 'indexing',
    progress: 12,
    revision: 'Local Upload',
    summary:
      'Locally added PDF queued in the Phase 1 UI prototype. Document chunking, OCR, and vector embedding will connect in Phase 2.',
    sampleExcerpt: `Mock preview generated for "${file.name}". Once backend ingestion is enabled, extracted passages, torque tables, and section citations from this PDF will appear here.`,
    sections: [
      { title: '1.0 Document Overview (Mock)', page: 1 },
      { title: '2.0 Technical Specifications (Mock)', page: Math.min(mockPages, 8) },
    ],
  };
}

export function App() {
  const [documents, setDocuments] = useState(INITIAL_DOCUMENTS);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isGenerating, setIsGenerating] = useState(false);

  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [previewData, setPreviewData] = useState(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [toastText, setToastText] = useState('');

  const fileInputRef = useRef(null);
  const pendingTimersRef = useRef([]);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((text) => {
    setToastText(text);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(''), 3400);
  }, []);

  useEffect(() => {
    const timers = pendingTimersRef.current;
    return () => {
      timers.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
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

  const handleUploadFiles = (files) => {
    const newDocs = files.map((file, idx) => buildUploadedDoc(file, idx));
    setDocuments((prev) => [...newDocs, ...prev]);
    showToast(
      `Uploaded ${newDocs.length} PDF${newDocs.length === 1 ? '' : 's'} — indexing (mock)`
    );

    // Simulate realistic client-side PDF indexing progress
    newDocs.forEach((newDoc) => {
      let progress = 12;
      const intervalId = window.setInterval(() => {
        progress = Math.min(100, progress + 22);
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === newDoc.id
              ? {
                  ...doc,
                  progress,
                  status: progress >= 100 ? 'indexed' : 'indexing',
                  standard: progress >= 100 ? 'Indexed Locally' : 'Pending Parse',
                }
              : doc
          )
        );
        if (progress >= 100) {
          window.clearInterval(intervalId);
        }
      }, 280);
      pendingTimersRef.current.push(intervalId);
    });
  };

  const handleToggleSelectDoc = (docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleRemoveDoc = (docId) => {
    const target = documents.find((d) => d.id === docId);
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
    if (previewData?.document?.id === docId) {
      setPreviewData(null);
    }
    if (target) {
      showToast(`Removed ${target.filename}`);
    }
  };

  const handleSendMessage = (text) => {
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

    const timerId = window.setTimeout(() => {
      const mockReply = generateMockResponse(trimmed, documents, selectedDocIds);
      const assistantMsg = {
        id: `msg-assistant-${Date.now()}`,
        role: 'assistant',
        content: mockReply.content,
        sources: mockReply.sources,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsGenerating(false);
    }, 1250);

    pendingTimersRef.current.push(timerId);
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
