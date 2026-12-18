import { create } from "zustand";

interface ViewportStoreState {
  showGrid: boolean;
  showWireframe: boolean;
  showBoundsOverlay: boolean;
  resetCameraNonce: number;
  fitCameraNonce: number;
  webglError: string | null;
  setShowGrid: (show: boolean) => void;
  setShowWireframe: (show: boolean) => void;
  setShowBoundsOverlay: (show: boolean) => void;
  triggerResetCamera: () => void;
  triggerFitCamera: () => void;
  setWebglError: (err: string | null) => void;
}

export const useViewportStore = create<ViewportStoreState>((set) => ({
  showGrid: true,
  showWireframe: false,
  showBoundsOverlay: true,
  resetCameraNonce: 0,
  fitCameraNonce: 0,
  webglError: null,
  setShowGrid: (showGrid) => set({ showGrid }),
  setShowWireframe: (showWireframe) => set({ showWireframe }),
  setShowBoundsOverlay: (showBoundsOverlay) => set({ showBoundsOverlay }),
  triggerResetCamera: () =>
    set((s) => ({ resetCameraNonce: s.resetCameraNonce + 1 })),
  triggerFitCamera: () =>
    set((s) => ({ fitCameraNonce: s.fitCameraNonce + 1 })),
  setWebglError: (webglError) => set({ webglError }),
}));
