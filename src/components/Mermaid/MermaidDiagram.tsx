import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { useReviewStore } from '../../stores/reviewStore';

interface MermaidDiagramProps {
  diagram: string;
  currentNodeId?: string;
  onNodeClick?: (nodeId: string) => void;
}

export function MermaidDiagram({ diagram, currentNodeId, onNodeClick }: MermaidDiagramProps) {
  const { theme, showMermaid } = useReviewStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'default',
      securityLevel: 'loose',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
        curve: 'basis',
      },
    });
  }, [theme]);

  useEffect(() => {
    if (!containerRef.current || !diagram || !showMermaid) return;

    const renderDiagram = async () => {
      try {
        setError(null);
        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, diagram);

        if (containerRef.current) {
          containerRef.current.innerHTML = svg;

          if (currentNodeId) {
            const nodes = containerRef.current.querySelectorAll('.node');
            nodes.forEach((node) => {
              const nodeElement = node as HTMLElement;
              const nodeText = node.textContent || '';

              if (nodeText.includes(currentNodeId)) {
                nodeElement.style.filter = 'drop-shadow(0 0 8px var(--color-gh-accent))';
                nodeElement.style.opacity = '1';
              } else {
                nodeElement.style.opacity = '0.6';
              }
            });
          }

          const nodes = containerRef.current.querySelectorAll('.node');
          nodes.forEach((node) => {
            (node as HTMLElement).style.cursor = 'pointer';
            node.addEventListener('click', () => {
              const nodeId = node.id.replace('flowchart-', '').split('-')[0];
              onNodeClick?.(nodeId);
            });
          });
        }
      } catch (err) {
        console.error('Mermaid render error:', err);
        setError('Failed to render diagram');
      }
    };

    renderDiagram();
  }, [diagram, theme, currentNodeId, onNodeClick, showMermaid]);

  if (!showMermaid) return null;

  return (
    <div className={`border-b ${theme === 'dark' ? 'border-[var(--color-gh-border)]' : 'border-[var(--color-gh-light-border)]'}`}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={`w-full px-4 py-2 flex items-center justify-between transition-colors ${
          theme === 'dark'
            ? 'bg-[var(--color-gh-bg-secondary)] hover:bg-[var(--color-gh-bg-tertiary)]'
            : 'bg-[var(--color-gh-light-bg-secondary)] hover:bg-[var(--color-gh-light-bg-tertiary)]'
        }`}
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[var(--color-gh-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
          </svg>
          <span className="font-medium text-sm">Architecture Diagram</span>
        </div>
        <svg
          className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Diagram content */}
      {isExpanded && (
        <div className={`p-4 ${theme === 'dark' ? 'bg-[var(--color-gh-bg)]' : 'bg-[var(--color-gh-light-bg)]'}`}>
          {error ? (
            <div className={`text-center py-4 ${theme === 'dark' ? 'text-[var(--color-gh-text-secondary)]' : 'text-[var(--color-gh-light-text-secondary)]'}`}>
              {error}
            </div>
          ) : (
            <div
              ref={containerRef}
              className="flex justify-center overflow-x-auto [&_svg]:max-w-full"
            />
          )}
        </div>
      )}
    </div>
  );
}
