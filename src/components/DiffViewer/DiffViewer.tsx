import { useState, useEffect, type ReactElement } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-sql';
import { useReviewStore } from '../../stores/reviewStore';
import type { ReviewFile, DiffHunk, DiffLine } from '../../types/review';

function getLanguage(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'tsx',
    js: 'javascript',
    jsx: 'jsx',
    css: 'css',
    scss: 'css',
    json: 'json',
    md: 'markdown',
    py: 'python',
    sh: 'bash',
    bash: 'bash',
    yml: 'yaml',
    yaml: 'yaml',
    sql: 'sql',
    prisma: 'typescript',
  };
  return langMap[ext || ''] || 'plaintext';
}

function highlightCode(code: string, language: string): string {
  try {
    const grammar = Prism.languages[language];
    if (grammar) {
      return Prism.highlight(code, grammar, language);
    }
  } catch {
    // Fallback to plain text
  }
  return code.replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

interface DiffLineRowProps {
  line: DiffLine;
  language: string;
  theme: 'dark' | 'light';
  viewMode: 'split' | 'unified';
}

function DiffLineRow({ line, language, theme, viewMode }: DiffLineRowProps) {
  const lineNumberClass = `w-12 px-2 text-right select-none flex-shrink-0 ${
    theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'
  }`;

  const getBgColor = () => {
    if (line.type === 'add') {
      return theme === 'dark' ? 'bg-[var(--color-diff-add-bg)]' : 'bg-[var(--color-diff-add-bg-light)]';
    }
    if (line.type === 'delete') {
      return theme === 'dark' ? 'bg-[var(--color-diff-del-bg)]' : 'bg-[var(--color-diff-del-bg-light)]';
    }
    return '';
  };

  const getPrefix = () => {
    if (line.type === 'add') return '+';
    if (line.type === 'delete') return '-';
    return ' ';
  };

  const highlightedContent = highlightCode(line.content, language);

  if (viewMode === 'unified') {
    return (
      <div className={`flex font-mono text-sm ${getBgColor()}`}>
        <span className={lineNumberClass}>{line.oldLineNumber || ''}</span>
        <span className={lineNumberClass}>{line.newLineNumber || ''}</span>
        <span className={`w-6 text-center flex-shrink-0 ${
          line.type === 'add' ? 'text-[var(--color-gh-success)]' :
          line.type === 'delete' ? 'text-[var(--color-gh-danger)]' :
          theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'
        }`}>
          {getPrefix()}
        </span>
        <pre className="flex-1 px-2 overflow-x-auto whitespace-pre m-0 bg-transparent">
          <code dangerouslySetInnerHTML={{ __html: highlightedContent || '&nbsp;' }} />
        </pre>
      </div>
    );
  }

  return null;
}

interface SplitDiffRowProps {
  oldLine: DiffLine | null;
  newLine: DiffLine | null;
  language: string;
  theme: 'dark' | 'light';
}

function SplitDiffRow({ oldLine, newLine, language, theme }: SplitDiffRowProps) {
  const lineNumberClass = `w-12 px-2 text-right select-none flex-shrink-0 border-r ${
    theme === 'dark'
      ? 'text-[var(--color-gh-text-secondary)] border-[var(--color-gh-border)]'
      : 'text-[var(--color-gh-light-text-secondary)] border-[var(--color-gh-light-border)]'
  }`;

  const getOldBgColor = () => {
    if (oldLine?.type === 'delete') {
      return theme === 'dark' ? 'bg-[var(--color-diff-del-bg)]' : 'bg-[var(--color-diff-del-bg-light)]';
    }
    return '';
  };

  const getNewBgColor = () => {
    if (newLine?.type === 'add') {
      return theme === 'dark' ? 'bg-[var(--color-diff-add-bg)]' : 'bg-[var(--color-diff-add-bg-light)]';
    }
    return '';
  };

  const oldHighlighted = oldLine ? highlightCode(oldLine.content, language) : '';
  const newHighlighted = newLine ? highlightCode(newLine.content, language) : '';

  return (
    <div className="flex font-mono text-sm">
      {/* Old side */}
      <div className={`flex flex-1 min-w-0 ${getOldBgColor()}`}>
        <span className={lineNumberClass}>{oldLine?.oldLineNumber || ''}</span>
        <pre className="flex-1 px-2 overflow-x-auto whitespace-pre m-0 bg-transparent">
          <code dangerouslySetInnerHTML={{ __html: oldHighlighted || '&nbsp;' }} />
        </pre>
      </div>

      {/* Divider */}
      <div className={`w-px flex-shrink-0 ${theme === 'dark' ? 'bg-[var(--color-gh-border)]' : 'bg-[var(--color-gh-light-border)]'}`} />

      {/* New side */}
      <div className={`flex flex-1 min-w-0 ${getNewBgColor()}`}>
        <span className={lineNumberClass}>{newLine?.newLineNumber || ''}</span>
        <pre className="flex-1 px-2 overflow-x-auto whitespace-pre m-0 bg-transparent">
          <code dangerouslySetInnerHTML={{ __html: newHighlighted || '&nbsp;' }} />
        </pre>
      </div>
    </div>
  );
}

interface DiffHunkViewProps {
  hunk: DiffHunk;
  language: string;
  theme: 'dark' | 'light';
  viewMode: 'split' | 'unified';
}

function DiffHunkView({ hunk, language, theme, viewMode }: DiffHunkViewProps) {
  if (viewMode === 'unified') {
    return (
      <div className="border-b border-[var(--color-gh-border)]">
        {/* Hunk header */}
        <div className={`px-4 py-1 text-sm font-mono ${
          theme === 'dark'
            ? 'bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-accent)]'
            : 'bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-accent)]'
        }`}>
          {hunk.header}
        </div>

        {/* Lines */}
        {hunk.lines.map((line, i) => (
          <DiffLineRow key={i} line={line} language={language} theme={theme} viewMode={viewMode} />
        ))}
      </div>
    );
  }

  const splitLines: { old: DiffLine | null; new: DiffLine | null }[] = [];

  for (const line of hunk.lines) {
    if (line.type === 'context') {
      splitLines.push({ old: line, new: line });
    } else if (line.type === 'delete') {
      const nextAdd = hunk.lines.find((l, i) =>
        i > hunk.lines.indexOf(line) && l.type === 'add' && !splitLines.some(s => s.new === l)
      );
      if (nextAdd) {
        splitLines.push({ old: line, new: nextAdd });
      } else {
        splitLines.push({ old: line, new: null });
      }
    } else if (line.type === 'add') {
      if (!splitLines.some(s => s.new === line)) {
        splitLines.push({ old: null, new: line });
      }
    }
  }

  return (
    <div className={`border-b ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
      {/* Hunk header */}
      <div className={`px-4 py-1 text-sm font-mono ${
        theme === 'dark'
          ? 'bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-accent)]'
          : 'bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-accent)]'
      }`}>
        {hunk.header}
      </div>

      {/* Split view lines */}
      {splitLines.map((pair, i) => (
        <SplitDiffRow key={i} oldLine={pair.old} newLine={pair.new} language={language} theme={theme} />
      ))}
    </div>
  );
}

interface SourceViewerProps {
  content: string;
  language: string;
  theme: 'dark' | 'light';
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  hunks: DiffHunk[];
}

function SourceViewer({ content, language, theme, status, hunks }: SourceViewerProps) {
  const lines = content.split('\n');

  const changedLineRanges: { start: number; end: number }[] = hunks.map(h => ({
    start: h.newStart,
    end: h.newStart + h.newLines - 1
  }));

  const isLineChanged = (lineNum: number): boolean => {
    if (status === 'added') return true;
    return changedLineRanges.some(range => lineNum >= range.start && lineNum <= range.end);
  };

  const isLineNearChange = (lineNum: number, context: number = 3): boolean => {
    return changedLineRanges.some(range =>
      lineNum >= range.start - context && lineNum <= range.end + context
    );
  };

  const shouldShowLine = (lineNum: number): boolean => {
    if (status === 'added') return true;
    if (hunks.length === 0) return true;
    return isLineNearChange(lineNum, 5);
  };

  const getLineBackground = (lineNum: number): string => {
    if (isLineChanged(lineNum)) {
      return theme === 'dark' ? 'bg-[var(--color-diff-add-bg)]' : 'bg-[var(--color-diff-add-bg-light)]';
    }
    return '';
  };

  let lastShownLine = 0;
  const renderedLines: ReactElement[] = [];

  lines.forEach((line, i) => {
    const lineNum = i + 1;

    if (!shouldShowLine(lineNum)) {
      return;
    }

    if (lastShownLine > 0 && lineNum > lastShownLine + 1) {
      const skipped = lineNum - lastShownLine - 1;
      renderedLines.push(
        <div
          key={`skip-${lineNum}`}
          className={`flex font-mono text-sm py-2 ${
            theme === 'dark' ? 'bg-[var(--color-gh-bg-tertiary)]' : 'bg-[var(--color-gh-light-bg-tertiary)]'
          }`}
        >
          <span className={`w-12 px-2 text-right select-none flex-shrink-0 ${
            theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'
          }`}>
            ...
          </span>
          <span className={`px-4 ${
            theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'
          }`}>
            {skipped} lines hidden
          </span>
        </div>
      );
    }

    lastShownLine = lineNum;
    const highlighted = highlightCode(line, language);
    const isChanged = isLineChanged(lineNum);

    renderedLines.push(
      <div key={lineNum} className={`flex font-mono text-sm ${getLineBackground(lineNum)}`}>
        <span className={`w-12 px-2 text-right select-none flex-shrink-0 ${
          theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'
        }`}>
          {lineNum}
        </span>
        {isChanged && (
          <span className="w-6 text-center flex-shrink-0 text-[var(--color-gh-success)]">+</span>
        )}
        {!isChanged && status !== 'added' && (
          <span className="w-6 flex-shrink-0"></span>
        )}
        <pre className="flex-1 px-2 overflow-x-auto whitespace-pre m-0 bg-transparent">
          <code dangerouslySetInnerHTML={{ __html: highlighted || '&nbsp;' }} />
        </pre>
      </div>
    );
  });

  return <div>{renderedLines}</div>;
}

interface DiffViewerProps {
  file: ReviewFile;
}

export function DiffViewer({ file }: DiffViewerProps) {
  const { theme, viewMode } = useReviewStore();
  const language = getLanguage(file.path);
  const [sourceContent, setSourceContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasHunkLines = file.hunks.some(h => h.lines && h.lines.length > 0);

  useEffect(() => {
    if (hasHunkLines) {
      setSourceContent(null);
      return;
    }

    if (file.status === 'deleted') {
      setSourceContent(null);
      return;
    }

    setLoading(true);
    setError(null);

    fetch(`/__source__/${encodeURIComponent(file.path)}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to load file: ${res.status}`);
        }
        return res.text();
      })
      .then(content => {
        setSourceContent(content);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [file.path, file.status, hasHunkLines]);

  return (
    <div className={`flex-1 overflow-auto ${theme === 'dark' ? 'bg-[var(--color-gh-bg)]' : 'bg-[var(--color-gh-light-bg)]'}`}>
      {/* File header */}
      <div className={`sticky top-0 z-10 px-4 py-3 border-b ${
        theme === 'dark'
          ? 'bg-[var(--color-gh-bg-secondary)] border-[var(--color-gh-border)]'
          : 'bg-[var(--color-gh-light-bg-secondary)] border-[var(--color-gh-light-border)]'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">{file.path}</span>
            {file.oldPath && (
              <span className={`text-sm ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
                (renamed from {file.oldPath})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-[var(--color-gh-success)]">+{file.additions}</span>
            <span className="text-[var(--color-gh-danger)]">-{file.deletions}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div>
        {hasHunkLines ? (
          file.hunks.map((hunk, i) => (
            <DiffHunkView key={i} hunk={hunk} language={language} theme={theme} viewMode={viewMode} />
          ))
        ) : loading ? (
          <div className={`p-8 text-center ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            Loading file...
          </div>
        ) : error ? (
          <div className={`p-8 text-center ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            <div className="text-[var(--color-gh-danger)] mb-2">{error}</div>
            <div className="text-sm">Make sure the file exists at the configured base path</div>
          </div>
        ) : sourceContent !== null ? (
          <>
            {file.hunks.length > 0 && file.hunks.every(h => !h.lines || h.lines.length === 0) && (
              <div className={`px-4 py-2 text-sm border-b ${
                theme === 'dark'
                  ? 'bg-[var(--color-gh-warning)]/10 border-[var(--color-gh-warning)]/30 text-[var(--color-gh-warning)]'
                  : 'bg-yellow-50 border-yellow-200 text-yellow-700'
              }`}>
                Warning: Diff lines not parsed. Showing file with approximate change regions. Re-run /internal-review to get proper diff highlighting.
              </div>
            )}
            <SourceViewer content={sourceContent} language={language} theme={theme} status={file.status} hunks={file.hunks} />
          </>
        ) : (
          <div className={`p-8 text-center ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            {file.status === 'deleted' ? 'File deleted' : 'No content to display'}
          </div>
        )}
      </div>
    </div>
  );
}
