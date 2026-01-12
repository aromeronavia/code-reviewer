export type FileStatus = 'modified' | 'added' | 'deleted' | 'renamed';
export type RiskLevel = 'low' | 'medium' | 'high';

export interface DiffHunk {
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  header: string;
  lines: DiffLine[];
}

export interface DiffLine {
  type: 'context' | 'add' | 'delete';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface LLMExplanation {
  summary: string;
  details: string;
  reviewTips: string[];
  riskLevel: RiskLevel;
  mermaidNodeId: string;
}

export interface ReviewFile {
  id: string;
  path: string;
  status: FileStatus;
  oldPath?: string;
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
  oldContent: string;
  newContent: string;
  llmExplanation: LLMExplanation;
}

export interface ReviewMetadata {
  baseBranch: string;
  compareBranch: string;
  generatedAt: string;
  totalFiles: number;
  summary: string;
}

export interface ReviewGuidance {
  suggestedOrder: string[];
  criticalFiles: string[];
  overallStrategy: string;
}

export interface ReviewData {
  metadata: ReviewMetadata;
  mermaidDiagram: string;
  files: ReviewFile[];
  reviewGuidance: ReviewGuidance;
}

export interface ReviewState {
  data: ReviewData | null;
  selectedFileId: string | null;
  reviewedFiles: Set<string>;
  viewMode: 'split' | 'unified';
  theme: 'dark' | 'light';
  showExplanation: boolean;
  showMermaid: boolean;
}
