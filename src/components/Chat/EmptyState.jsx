import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { STARTER_PROMPTS } from '../../data/mockResponses';
import './EmptyState.css';

export function EmptyState({ onSelectPrompt, documentCount }) {
  return (
    <section className="empty-state" aria-label="Start a conversation">
      <div className="empty-state-logo">
        <BrandLogo size={36} />
      </div>

      <h1 className="empty-state-title">
        Query your automotive engineering manuals
      </h1>
      <p className="empty-state-desc">
        Ask technical questions across {documentCount} indexed specification
        {documentCount === 1 ? '' : 's'} — torque sequences, EV battery thermal
        limits, ISO 26262 targets, or CAN-FD bus timing. Every answer cites its
        source PDF and page.
      </p>

      <div className="starter-grid">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            id={prompt.id}
            className="starter-card"
            onClick={() => onSelectPrompt(prompt.query)}
          >
            <div className="starter-card-top">
              <span className="starter-category">{prompt.category}</span>
              <ArrowRight size={14} className="starter-arrow" />
            </div>
            <span className="starter-title">{prompt.title}</span>
            <span className="starter-query">{prompt.query}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
