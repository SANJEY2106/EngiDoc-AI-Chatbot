import { BookOpen, FileText } from 'lucide-react';
import './SourceReferences.css';

export function SourceReferences({ sources, onOpenSource }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="sources-section" aria-label="Source document references">
      <div className="sources-header">
        <span className="sources-label">
          <BookOpen size={12} />
          Sources ({sources.length})
        </span>
      </div>

      <div className="sources-list">
        {sources.map((src) => (
          <button
            key={src.id}
            type="button"
            className="source-card"
            onClick={() => onOpenSource(src)}
            title={`Inspect excerpt from ${src.filename} (p. ${src.page})`}
          >
            <div className="source-card-top">
              <div className="source-file">
                <FileText size={12} className="source-file-icon" />
                <span>{src.filename}</span>
              </div>
              <span className="source-score">{src.relevance}%</span>
            </div>
            <div className="source-card-meta">
              <span className="source-section-name">{src.section}</span>
              <span className="source-page">p. {src.page}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
