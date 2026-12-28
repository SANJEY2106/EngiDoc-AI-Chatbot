import { useEffect, useState } from 'react';
import { BrandLogo } from '../BrandLogo';
import './LoadingIndicator.css';

const STAGES = [
  'Searching indexed engineering PDFs…',
  'Matching citations and specifications…',
  'Drafting technical response…',
];

export function LoadingIndicator() {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev < STAGES.length - 1 ? prev + 1 : prev));
    }, 480);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className="loading-row"
      role="status"
      aria-live="polite"
      aria-label="Assistant is generating a response"
    >
      <div className="loading-avatar">
        <BrandLogo size={20} />
      </div>
      <div className="loading-bubble">
        <div className="loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="loading-stage">{STAGES[stageIndex]}</span>
      </div>
    </div>
  );
}
