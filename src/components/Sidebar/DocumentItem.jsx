import { Check, Eye, FileText, Loader2, Trash2 } from 'lucide-react';
import { formatFileSize } from '../../data/mockDocuments';
import './DocumentItem.css';

export function DocumentItem({
  doc,
  isSelected,
  onToggleSelect,
  onPreview,
  onRemove,
}) {
  const isIndexing = doc.status === 'indexing';

  return (
    <article
      className={`doc-item ${isSelected ? 'is-selected' : ''}`}
      data-doc-id={doc.id}
    >
      <div className="doc-item-main">
        <button
          type="button"
          className="doc-item-check"
          onClick={() => onToggleSelect(doc.id)}
          disabled={isIndexing}
          aria-pressed={isSelected}
          aria-label={
            isSelected
              ? `Exclude ${doc.filename} from chat filter`
              : `Filter chat to ${doc.filename}`
          }
          title={isSelected ? 'Included in scope' : 'Click to scope chat to this PDF'}
        >
          {isSelected && <Check size={12} strokeWidth={2.75} />}
        </button>

        <button
          type="button"
          className="doc-item-body"
          onClick={() => onPreview(doc)}
          title={`Inspect ${doc.filename}`}
        >
          <div className="doc-item-title-row">
            <FileText size={13} className="doc-item-icon" />
            <span className="doc-item-filename">{doc.filename}</span>
          </div>
          <p className="doc-item-subtitle">{doc.title}</p>
        </button>
      </div>

      {isIndexing && (
        <div
          className="doc-indexing-track"
          role="progressbar"
          aria-valuenow={doc.progress || 0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Indexing ${doc.filename}`}
        >
          <div
            className="doc-indexing-fill"
            style={{ width: `${doc.progress || 0}%` }}
          />
        </div>
      )}

      <div className="doc-item-footer">
        <div className="doc-item-meta">
          <span
            className={`doc-status-pill ${
              isIndexing ? 'is-indexing' : 'is-indexed'
            }`}
          >
            {isIndexing && <Loader2 size={10} className="spin-icon" />}
            {isIndexing ? `Indexing ${doc.progress || 0}%` : 'Indexed'}
          </span>
          <span>{doc.pages}p</span>
          <span>·</span>
          <span>{formatFileSize(doc.sizeMB)}</span>
        </div>

        <div className="doc-item-actions">
          <button
            type="button"
            className="doc-action-btn"
            onClick={() => onPreview(doc)}
            aria-label={`Preview ${doc.filename}`}
            title="Inspect document details"
          >
            <Eye size={13} />
          </button>
          <button
            type="button"
            className="doc-action-btn is-delete"
            onClick={() => onRemove(doc.id)}
            aria-label={`Remove ${doc.filename}`}
            title="Remove document"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </article>
  );
}
