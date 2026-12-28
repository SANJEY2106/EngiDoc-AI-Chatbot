import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import { formatFileSize } from '../../data/mockDocuments';
import './Modals.css';

export function SourcePreviewModal({ previewData, onClose }) {
  useEffect(() => {
    if (!previewData) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewData, onClose]);

  if (!previewData) return null;

  const { document: doc, citation } = previewData;
  const filename = citation?.filename || doc?.filename;
  const subtitle = citation
    ? `${citation.section} · Page ${citation.page}`
    : doc?.title;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-box">
              <FileText size={18} />
            </div>
            <div>
              <h2 id="source-modal-title" className="modal-title">
                {filename}
              </h2>
              <p className="modal-subtitle">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            id="source-modal-close-btn"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close document preview"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {doc && (
            <div className="modal-meta-grid">
              <div className="modal-meta-cell">
                <span className="modal-meta-label">Standard</span>
                <span className="modal-meta-value">{doc.standard}</span>
              </div>
              <div className="modal-meta-cell">
                <span className="modal-meta-label">Revision</span>
                <span className="modal-meta-value">{doc.revision}</span>
              </div>
              <div className="modal-meta-cell">
                <span className="modal-meta-label">Size / Pages</span>
                <span className="modal-meta-value">
                  {formatFileSize(doc.sizeMB)} · {doc.pages}p
                </span>
              </div>
            </div>
          )}

          <div>
            <h3 className="modal-section-title">
              {citation
                ? `Cited Passage (${citation.relevance}% match)`
                : 'Sample Extracted Passage'}
            </h3>
            <blockquote className="excerpt-box">
              {citation?.excerpt || doc?.sampleExcerpt}
            </blockquote>
          </div>

          {doc?.summary && (
            <div>
              <h3 className="modal-section-title">Document Overview</h3>
              <p className="modal-summary-text">{doc.summary}</p>
            </div>
          )}

          {doc?.sections?.length > 0 && (
            <div>
              <h3 className="modal-section-title">Indexed Sections</h3>
              <div className="toc-list">
                {doc.sections.map((section) => (
                  <div key={section.title} className="toc-row">
                    <span>{section.title}</span>
                    <span className="toc-page">p. {section.page}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onClose}
          >
            Close preview
          </button>
        </div>
      </div>
    </div>
  );
}
