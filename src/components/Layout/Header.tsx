import { useReviewStore } from '../../stores/reviewStore';

interface HeaderProps {
  onImportClick: () => void;
}

export function Header({ onImportClick }: HeaderProps) {
  const { data, theme, toggleTheme, showMermaid, toggleMermaid, viewMode, setViewMode } = useReviewStore();

  return (
    <header className={`h-14 border-b flex items-center justify-between px-4 ${
      theme === 'dark'
        ? 'bg-[var(--color-gh-bg-secondary)] border-[var(--color-gh-border)]'
        : 'bg-[var(--color-gh-light-bg-secondary)] border-[var(--color-gh-light-border)]'
    }`}>
      {/* Left side - Logo and branch info */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
          </svg>
          <span className="font-semibold text-lg">Code Review</span>
        </div>

        {data && (
          <div className={`text-sm ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            <span className="font-mono">{data.metadata.baseBranch}</span>
            <span className="mx-2">←</span>
            <span className="font-mono text-[var(--color-gh-accent)]">{data.metadata.compareBranch}</span>
          </div>
        )}
      </div>

      {/* Right side - Controls */}
      <div className="flex items-center gap-2">
        {data && (
          <>
            {/* View mode toggle */}
            <div className={`flex rounded-md border ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
              <button
                onClick={() => setViewMode('split')}
                className={`px-3 py-1.5 text-sm ${
                  viewMode === 'split'
                    ? theme === 'dark'
                      ? 'bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-text)]'
                      : 'bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-light-text)]'
                    : theme === 'dark'
                      ? 'text-[var(--color-gh-text-secondary)] hover:text-[var(--color-gh-text)]'
                      : 'text-[var(--color-gh-light-text-secondary)] hover:text-[var(--color-gh-light-text)]'
                } rounded-l-md transition-colors`}
              >
                Split
              </button>
              <button
                onClick={() => setViewMode('unified')}
                className={`px-3 py-1.5 text-sm ${
                  viewMode === 'unified'
                    ? theme === 'dark'
                      ? 'bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-text)]'
                      : 'bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-light-text)]'
                    : theme === 'dark'
                      ? 'text-[var(--color-gh-text-secondary)] hover:text-[var(--color-gh-text)]'
                      : 'text-[var(--color-gh-light-text-secondary)] hover:text-[var(--color-gh-light-text)]'
                } rounded-r-md transition-colors`}
              >
                Unified
              </button>
            </div>

            {/* Mermaid toggle */}
            <button
              onClick={toggleMermaid}
              className={`p-2 rounded-md transition-colors ${
                showMermaid
                  ? 'text-[var(--color-gh-accent)]'
                  : theme === 'dark'
                    ? 'text-[var(--color-gh-text-secondary)] hover:text-[var(--color-gh-text)]'
                    : 'text-[var(--color-gh-light-text-secondary)] hover:text-[var(--color-gh-light-text)]'
              }`}
              title="Toggle diagram"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </button>
          </>
        )}

        {/* Import button */}
        <button
          onClick={onImportClick}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            theme === 'dark'
              ? 'bg-[var(--color-gh-success)] text-white hover:opacity-90'
              : 'bg-[var(--color-gh-success)] text-white hover:opacity-90'
          }`}
        >
          Import Review
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-md transition-colors ${
            theme === 'dark'
              ? 'text-[var(--color-gh-text-secondary)] hover:text-[var(--color-gh-text)]'
              : 'text-[var(--color-gh-light-text-secondary)] hover:text-[var(--color-gh-light-text)]'
          }`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
