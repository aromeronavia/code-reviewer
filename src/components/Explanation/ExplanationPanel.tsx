import ReactMarkdown from 'react-markdown';
import { useReviewStore } from '../../stores/reviewStore';
import type { ReviewFile, RiskLevel } from '../../types/review';

function getRiskBadge(level: RiskLevel) {
  const colors = {
    low: 'bg-green-500/20 text-green-400 border-green-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    high: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${colors[level]}`}>
      {level.charAt(0).toUpperCase() + level.slice(1)} Risk
    </span>
  );
}

interface ExplanationPanelProps {
  file: ReviewFile;
}

export function ExplanationPanel({ file }: ExplanationPanelProps) {
  const { theme, showExplanation, toggleExplanation } = useReviewStore();

  if (!showExplanation) {
    return (
      <button
        onClick={toggleExplanation}
        className={`fixed right-4 top-20 p-2 rounded-md shadow-lg ${
          theme === 'dark'
            ? 'bg-[var(--color-gh-bg-secondary)] border border-[var(--color-gh-border)] text-[var(--color-gh-text-secondary)] hover:text-[var(--color-gh-text)]'
            : 'bg-[var(--color-gh-light-bg-secondary)] border border-[var(--color-gh-light-border)] text-[var(--color-gh-light-text-secondary)] hover:text-[var(--color-gh-light-text)]'
        }`}
        title="Show explanation panel"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    );
  }

  const { llmExplanation } = file;

  return (
    <aside className={`w-96 flex-shrink-0 border-l flex flex-col overflow-hidden ${
      theme === 'dark'
        ? 'bg-[var(--color-gh-bg-secondary)] border-[var(--color-gh-border)]'
        : 'bg-[var(--color-gh-light-bg-secondary)] border-[var(--color-gh-light-border)]'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b flex items-center justify-between ${
        theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'
      }`}>
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--color-gh-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <h3 className="font-semibold">AI Explanation</h3>
        </div>
        <button
          onClick={toggleExplanation}
          className={`p-1 rounded ${
            theme === 'dark'
              ? 'hover:bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-text-secondary)]'
              : 'hover:bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-light-text-secondary)]'
          }`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Summary and Risk */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
              Summary
            </h4>
            {getRiskBadge(llmExplanation.riskLevel)}
          </div>
          <p className="text-sm">{llmExplanation.summary}</p>
        </div>

        {/* Detailed explanation */}
        <div className="space-y-2">
          <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            Details
          </h4>
          <div className={`prose prose-sm max-w-none ${theme === 'dark' ? 'prose-invert' : ''}`}>
            <ReactMarkdown>{llmExplanation.details}</ReactMarkdown>
          </div>
        </div>

        {/* Review tips */}
        {llmExplanation.reviewTips.length > 0 && (
          <div className="space-y-2">
            <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
              Review Tips
            </h4>
            <ul className="space-y-2">
              {llmExplanation.reviewTips.map((tip, i) => (
                <li
                  key={i}
                  className={`flex items-start gap-2 text-sm p-2 rounded ${
                    theme === 'dark' ? 'bg-[var(--color-gh-bg-tertiary)]' : 'bg-[var(--color-gh-light-bg-tertiary)]'
                  }`}
                >
                  <svg className="w-4 h-4 mt-0.5 text-[var(--color-gh-accent)] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}
