import type { ReactElement } from 'react';
import { useReviewStore } from '../../stores/reviewStore';
import type { ReviewFile, FileStatus } from '../../types/review';

function getStatusColor(status: FileStatus, theme: 'dark' | 'light'): string {
  switch (status) {
    case 'added':
      return 'text-[var(--color-gh-success)]';
    case 'deleted':
      return 'text-[var(--color-gh-danger)]';
    case 'modified':
      return 'text-[var(--color-gh-warning)]';
    case 'renamed':
      return 'text-[var(--color-gh-accent)]';
    default:
      return theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]';
  }
}

function getStatusIcon(status: FileStatus): string {
  switch (status) {
    case 'added':
      return '+';
    case 'deleted':
      return '−';
    case 'modified':
      return '•';
    case 'renamed':
      return '→';
    default:
      return '?';
  }
}

function getFileIcon(path: string): ReactElement {
  const ext = path.split('.').pop()?.toLowerCase();
  const iconClass = "w-4 h-4 mr-2 flex-shrink-0";

  if (['ts', 'tsx'].includes(ext || '')) {
    return <span className={`${iconClass} text-blue-400`}>TS</span>;
  }
  if (['js', 'jsx'].includes(ext || '')) {
    return <span className={`${iconClass} text-yellow-400`}>JS</span>;
  }
  if (['css', 'scss', 'sass'].includes(ext || '')) {
    return <span className={`${iconClass} text-pink-400`}>CSS</span>;
  }
  if (['json'].includes(ext || '')) {
    return <span className={`${iconClass} text-green-400`}>{'{}'}</span>;
  }
  if (['md', 'mdx'].includes(ext || '')) {
    return <span className={`${iconClass} text-gray-400`}>MD</span>;
  }

  return (
    <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
    </svg>
  );
}

interface FileItemProps {
  file: ReviewFile;
  isSelected: boolean;
  isReviewed: boolean;
  onSelect: () => void;
  onToggleReviewed: () => void;
  theme: 'dark' | 'light';
}

function FileItem({ file, isSelected, isReviewed, onSelect, onToggleReviewed, theme }: FileItemProps) {
  const fileName = file.path.split('/').pop() || file.path;
  const directory = file.path.split('/').slice(0, -1).join('/');

  return (
    <div
      className={`group flex items-center px-3 py-2 cursor-pointer transition-colors ${
        isSelected
          ? theme === 'dark'
            ? 'bg-[var(--color-gh-bg-tertiary)] border-l-2 border-[var(--color-gh-accent)]'
            : 'bg-[var(--color-gh-light-bg-tertiary)] border-l-2 border-[var(--color-gh-accent)]'
          : theme === 'dark'
            ? 'hover:bg-[var(--color-gh-bg-tertiary)] border-l-2 border-transparent'
            : 'hover:bg-[var(--color-gh-light-bg-tertiary)] border-l-2 border-transparent'
      }`}
      onClick={onSelect}
    >
      {/* Reviewed checkbox */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleReviewed();
        }}
        className={`w-4 h-4 mr-2 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${
          isReviewed
            ? 'bg-[var(--color-gh-success)] border-[var(--color-gh-success)] text-white'
            : theme === 'dark'
              ? 'border-[var(--color-gh-border)] hover:border-[var(--color-gh-text-secondary)]'
              : 'border-[var(--color-gh-light-border)] hover:border-[var(--color-gh-light-text-secondary)]'
        }`}
      >
        {isReviewed && (
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* Status indicator */}
      <span className={`w-4 text-center mr-2 font-mono text-sm ${getStatusColor(file.status, theme)}`}>
        {getStatusIcon(file.status)}
      </span>

      {/* File icon */}
      {getFileIcon(file.path)}

      {/* File name and path */}
      <div className="flex-1 min-w-0 mr-2">
        <div className="truncate font-medium text-sm">{fileName}</div>
        {directory && (
          <div className={`truncate text-xs ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            {directory}
          </div>
        )}
      </div>

      {/* Additions/deletions */}
      <div className="flex items-center gap-1 text-xs font-mono flex-shrink-0">
        {file.additions > 0 && (
          <span className="text-[var(--color-gh-success)]">+{file.additions}</span>
        )}
        {file.deletions > 0 && (
          <span className="text-[var(--color-gh-danger)]">-{file.deletions}</span>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const { data, selectedFileId, reviewedFiles, selectFile, toggleFileReviewed, theme } = useReviewStore();

  if (!data) return null;

  const reviewedCount = reviewedFiles.length;
  const totalCount = data.files.length;
  const progressPercent = totalCount > 0 ? (reviewedCount / totalCount) * 100 : 0;

  return (
    <aside className={`w-80 flex-shrink-0 border-r flex flex-col ${
      theme === 'dark'
        ? 'bg-[var(--color-gh-bg-secondary)] border-[var(--color-gh-border)]'
        : 'bg-[var(--color-gh-light-bg-secondary)] border-[var(--color-gh-light-border)]'
    }`}>
      {/* Header */}
      <div className={`p-4 border-b ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">Files changed</h2>
          <span className={`text-sm ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            {reviewedCount}/{totalCount} reviewed
          </span>
        </div>

        {/* Progress bar */}
        <div className={`h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-[var(--color-gh-bg-tertiary)]' : 'bg-[var(--color-gh-light-bg-tertiary)]'}`}>
          <div
            className="h-full bg-[var(--color-gh-success)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* File list */}
      <div className="flex-1 overflow-y-auto">
        {data.files.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            isSelected={file.id === selectedFileId}
            isReviewed={reviewedFiles.includes(file.id)}
            onSelect={() => selectFile(file.id)}
            onToggleReviewed={() => toggleFileReviewed(file.id)}
            theme={theme}
          />
        ))}
      </div>

      {/* Summary stats */}
      <div className={`p-4 border-t ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
        <div className="flex justify-around text-sm">
          <div className="text-center">
            <div className="text-[var(--color-gh-success)] font-semibold">
              +{data.files.reduce((sum, f) => sum + f.additions, 0)}
            </div>
            <div className={theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}>additions</div>
          </div>
          <div className="text-center">
            <div className="text-[var(--color-gh-danger)] font-semibold">
              -{data.files.reduce((sum, f) => sum + f.deletions, 0)}
            </div>
            <div className={theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}>deletions</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
