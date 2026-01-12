import { useState, useCallback, useRef } from 'react';
import { useReviewStore } from '../stores/reviewStore';
import type { ReviewData } from '../types/review';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImportModal({ isOpen, onClose }: ImportModalProps) {
  const { theme, setData } = useReviewStore();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text) as ReviewData;

      if (!data.metadata || !data.files || !Array.isArray(data.files)) {
        throw new Error('Invalid review data format');
      }

      setData(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse JSON file');
    } finally {
      setIsLoading(false);
    }
  }, [setData, onClose]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/json') {
      processFile(file);
    } else {
      setError('Please drop a JSON file');
    }
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className={`relative w-full max-w-lg mx-4 rounded-lg shadow-xl ${
        theme === 'dark'
          ? 'bg-[var(--color-gh-bg-secondary)] border border-[var(--color-gh-border)]'
          : 'bg-[var(--color-gh-light-bg)] border border-[var(--color-gh-light-border)]'
      }`}>
        {/* Header */}
        <div className={`px-6 py-4 border-b ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Import Review Data</h2>
            <button
              onClick={onClose}
              className={`p-1 rounded ${
                theme === 'dark'
                  ? 'hover:bg-[var(--color-gh-bg-tertiary)] text-[var(--color-gh-text-secondary)]'
                  : 'hover:bg-[var(--color-gh-light-bg-tertiary)] text-[var(--color-gh-light-text-secondary)]'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={handleBrowseClick}
            className={`relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragging
                ? 'border-[var(--color-gh-accent)] bg-[var(--color-gh-accent)]/10'
                : theme === 'dark'
                  ? 'border-[var(--color-gh-border)] hover:border-[var(--color-gh-text-secondary)]'
                  : 'border-[var(--color-gh-light-border)] hover:border-[var(--color-gh-light-text-secondary)]'
            }`}
          >
            {isLoading ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 border-2 border-[var(--color-gh-accent)] border-t-transparent rounded-full animate-spin" />
                <span className={theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}>
                  Loading...
                </span>
              </div>
            ) : (
              <>
                <svg
                  className={`w-12 h-12 mx-auto mb-4 ${
                    isDragging
                      ? 'text-[var(--color-gh-accent)]'
                      : theme === 'dark'
                        ? 'text-[var(--color-gh-text-secondary)]'
                        : 'text-[var(--color-gh-light-text-secondary)]'
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="mb-2 font-medium">
                  {isDragging ? 'Drop file here' : 'Drop your review JSON file here'}
                </p>
                <p className={`text-sm ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
                  or click to browse
                </p>
              </>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-4 p-3 rounded-md bg-[var(--color-gh-danger)]/10 border border-[var(--color-gh-danger)]/30">
              <p className="text-sm text-[var(--color-gh-danger)]">{error}</p>
            </div>
          )}

          {/* Help text */}
          <p className={`mt-4 text-sm ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
            Import a JSON file generated by the <code className="px-1 py-0.5 rounded bg-[var(--color-gh-bg-tertiary)]">/internal-review</code> command.
          </p>
        </div>
      </div>
    </div>
  );
}
