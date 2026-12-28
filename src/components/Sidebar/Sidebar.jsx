import { useMemo, useState } from 'react';
import { PanelLeftClose, Search, X } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { PdfUploadZone } from './PdfUploadZone';
import { DocumentItem } from './DocumentItem';
import './Sidebar.css';

export function Sidebar({
  documents,
  selectedDocIds,
  isDesktopOpen,
  isMobileOpen,
  onCloseDesktop,
  onCloseMobile,
  onUploadFiles,
  onToggleSelectDoc,
  onClearDocSelection,
  onPreviewDoc,
  onRemoveDoc,
  fileInputRef,
  backendStatus,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (doc) =>
        doc.filename.toLowerCase().includes(q) ||
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.standard.toLowerCase().includes(q)
    );
  }, [documents, searchQuery]);

  const totalPages = useMemo(
    () => documents.reduce((sum, doc) => sum + (doc.pages || 0), 0),
    [documents]
  );

  const handleClose = () => {
    if (window.innerWidth <= 900) {
      onCloseMobile();
    } else {
      onCloseDesktop();
    }
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isMobileOpen ? 'is-visible' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        id="document-sidebar"
        aria-label="Uploaded engineering documents"
        className={`sidebar ${!isDesktopOpen ? 'is-collapsed' : ''} ${
          isMobileOpen ? 'is-mobile-open' : ''
        }`}
      >
        <div className="sidebar-inner">
          <div className="sidebar-header">
            <div className="sidebar-brand">
              <BrandLogo size={28} />
              <div className="sidebar-brand-text">
                <span className="sidebar-brand-name">AutoSpec AI</span>
                <span className="sidebar-brand-sub">Engineering Doc Intel</span>
              </div>
            </div>
            <button
              type="button"
              id="sidebar-close-btn"
              className="sidebar-close-btn"
              onClick={handleClose}
              aria-label="Collapse documents sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose size={17} />
            </button>
          </div>

          <section className="sidebar-upload-section" aria-label="PDF upload">
            <PdfUploadZone
              onUploadFiles={onUploadFiles}
              inputRef={fileInputRef}
            />
          </section>

          <div className="sidebar-controls">
            <div className="sidebar-search">
              <Search size={14} className="sidebar-search-icon" />
              <input
                id="document-search-input"
                type="text"
                className="sidebar-search-input"
                placeholder="Filter PDFs or standards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter uploaded documents"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="sidebar-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div className="sidebar-list-header">
              <span>Knowledge Base ({filteredDocuments.length})</span>
              {selectedDocIds.length > 0 && (
                <button
                  type="button"
                  id="clear-doc-scope-btn"
                  className="sidebar-clear-filter"
                  onClick={onClearDocSelection}
                >
                  Clear scope ({selectedDocIds.length})
                </button>
              )}
            </div>
          </div>

          <div className="sidebar-doc-list" role="list">
            {filteredDocuments.length === 0 ? (
              <div className="sidebar-empty">
                <p>No matching documents</p>
                <p>
                  {documents.length === 0
                    ? 'Upload an automotive PDF manual above to get started.'
                    : 'Try another filename, standard, or keyword.'}
                </p>
              </div>
            ) : (
              filteredDocuments.map((doc) => (
                <DocumentItem
                  key={doc.id}
                  doc={doc}
                  isSelected={selectedDocIds.includes(doc.id)}
                  onToggleSelect={onToggleSelectDoc}
                  onPreview={onPreviewDoc}
                  onRemove={onRemoveDoc}
                />
              ))
            )}
          </div>

          <footer className="sidebar-footer">
            <div className="sidebar-stats">
              <span className="sidebar-stats-primary">
                {documents.length} PDF{documents.length === 1 ? '' : 's'} ·{' '}
                {totalPages}p
              </span>
              <span className="sidebar-stats-sub">
                Select checkboxes to scope Q&amp;A
              </span>
            </div>
            <span className="mock-mode-pill">
              {!backendStatus?.checked
                ? 'Connecting…'
                : backendStatus.connected
                  ? backendStatus.geminiConfigured
                    ? 'Phase 2 · Gemini'
                    : 'Phase 2 · No Key'
                  : 'API Offline'}
            </span>
          </footer>
        </div>
      </aside>
    </>
  );
}
