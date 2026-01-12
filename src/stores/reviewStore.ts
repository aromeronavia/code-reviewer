import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReviewData, ReviewFile } from '../types/review';

interface ReviewStore {
  data: ReviewData | null;
  selectedFileId: string | null;
  reviewedFiles: string[];
  viewMode: 'split' | 'unified';
  theme: 'dark' | 'light';
  showExplanation: boolean;
  showMermaid: boolean;

  setData: (data: ReviewData | null) => void;
  selectFile: (fileId: string | null) => void;
  toggleFileReviewed: (fileId: string) => void;
  setViewMode: (mode: 'split' | 'unified') => void;
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleExplanation: () => void;
  toggleMermaid: () => void;
  getSelectedFile: () => ReviewFile | null;
  navigateToNextFile: () => void;
  navigateToPreviousFile: () => void;
  reset: () => void;
}

export const useReviewStore = create<ReviewStore>()(
  persist(
    (set, get) => ({
      data: null,
      selectedFileId: null,
      reviewedFiles: [],
      viewMode: 'split',
      theme: 'dark',
      showExplanation: true,
      showMermaid: true,

      setData: (data) => {
        set({ data, selectedFileId: data?.files[0]?.id ?? null, reviewedFiles: [] });
      },

      selectFile: (fileId) => set({ selectedFileId: fileId }),

      toggleFileReviewed: (fileId) => {
        const { reviewedFiles } = get();
        if (reviewedFiles.includes(fileId)) {
          set({ reviewedFiles: reviewedFiles.filter((id) => id !== fileId) });
        } else {
          set({ reviewedFiles: [...reviewedFiles, fileId] });
        }
      },

      setViewMode: (mode) => set({ viewMode: mode }),

      toggleTheme: () => {
        const { theme } = get();
        set({ theme: theme === 'dark' ? 'light' : 'dark' });
      },

      setTheme: (theme) => set({ theme }),

      toggleExplanation: () => {
        const { showExplanation } = get();
        set({ showExplanation: !showExplanation });
      },

      toggleMermaid: () => {
        const { showMermaid } = get();
        set({ showMermaid: !showMermaid });
      },

      getSelectedFile: () => {
        const { data, selectedFileId } = get();
        if (!data || !selectedFileId) return null;
        return data.files.find((f) => f.id === selectedFileId) ?? null;
      },

      navigateToNextFile: () => {
        const { data, selectedFileId } = get();
        if (!data) return;
        const currentIndex = data.files.findIndex((f) => f.id === selectedFileId);
        const nextIndex = (currentIndex + 1) % data.files.length;
        set({ selectedFileId: data.files[nextIndex].id });
      },

      navigateToPreviousFile: () => {
        const { data, selectedFileId } = get();
        if (!data) return;
        const currentIndex = data.files.findIndex((f) => f.id === selectedFileId);
        const prevIndex = currentIndex <= 0 ? data.files.length - 1 : currentIndex - 1;
        set({ selectedFileId: data.files[prevIndex].id });
      },

      reset: () => {
        set({
          data: null,
          selectedFileId: null,
          reviewedFiles: [],
        });
      },
    }),
    {
      name: 'code-review-store',
      partialize: (state) => ({
        theme: state.theme,
        viewMode: state.viewMode,
        showExplanation: state.showExplanation,
        showMermaid: state.showMermaid,
      }),
    }
  )
);
