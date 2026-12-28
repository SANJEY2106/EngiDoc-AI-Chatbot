import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { SourceReferences } from './SourceReferences';
import { formatTime } from '../../data/mockDocuments';
import './MessageBubble.css';

function renderInlineFormatting(text) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="inline-spec-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function messageToPlainText(content) {
  if (typeof content === 'string') return content;
  const lines = [];
  if (content.summary) lines.push(content.summary.replace(/\*\*|`/g, ''));
  if (content.bullets?.length) {
    lines.push('');
    for (const b of content.bullets) {
      lines.push(`- ${b.replace(/\*\*|`/g, '')}`);
    }
  }
  if (content.note) {
    lines.push('');
    lines.push(`Note: ${content.note.replace(/\*\*|`/g, '')}`);
  }
  return lines.join('\n');
}

export function MessageBubble({ message, onOpenSource }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const plain = messageToPlainText(message.content);
    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  if (message.role === 'user') {
    return (
      <article className="message-row is-user" aria-label="User message">
        <div className="message-content-col">
          <div className="message-bubble is-user">{message.content}</div>
          <div className="user-timestamp">
            {message.scopedDocIds?.length > 0 && (
              <span>
                Scoped ({message.scopedDocIds.length} PDF
                {message.scopedDocIds.length === 1 ? '' : 's'}) ·{' '}
              </span>
            )}
            <span>{formatTime(message.timestamp)}</span>
          </div>
        </div>
      </article>
    );
  }

  const content = message.content;
  const isStructured = typeof content === 'object' && content !== null;

  return (
    <article className="message-row is-assistant" aria-label="Assistant response">
      <div className="message-avatar">
        <BrandLogo size={20} />
      </div>

      <div className="message-content-col">
        <div className="message-bubble is-assistant">
          <div className="assistant-header">
            <div className="assistant-name-group">
              <span className="assistant-name">AutoSpec AI</span>
              <span className="assistant-time">
                {formatTime(message.timestamp)}
              </span>
            </div>
            <button
              type="button"
              className={`copy-msg-btn ${copied ? 'is-copied' : ''}`}
              onClick={handleCopy}
              aria-label="Copy response text"
              title="Copy response"
            >
              {copied ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {isStructured ? (
            <>
              {content.summary && (
                <p className="assistant-summary">
                  {renderInlineFormatting(content.summary)}
                </p>
              )}

              {content.bullets?.length > 0 && (
                <ul className="assistant-bullets">
                  {content.bullets.map((item, idx) => (
                    <li key={idx}>{renderInlineFormatting(item)}</li>
                  ))}
                </ul>
              )}

              {content.table && (
                <div className="spec-table-wrap">
                  <table className="spec-table">
                    <thead>
                      <tr>
                        {content.table.headers.map((header) => (
                          <th key={header}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {content.table.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {content.note && (
                <p className="assistant-note">
                  {renderInlineFormatting(content.note)}
                </p>
              )}
            </>
          ) : (
            <p className="assistant-summary">{content}</p>
          )}

          <SourceReferences
            sources={message.sources}
            onOpenSource={onOpenSource}
          />
        </div>
      </div>
    </article>
  );
}
