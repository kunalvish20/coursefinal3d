import { create } from "zustand";

export type MobilePanelTab = "viewport" | "dimensions" | "layout" | "walls";
export type WorkspaceMode = "size" | "grid" | "download";

interface EditorStoreState {
  selectedCellId: string | null;
  hoveredCellId: string | null;
  mobileTab: MobilePanelTab;
  settingsOpen: boolean;
  exportOpen: boolean;
  workspaceMode: WorkspaceMode;
  productGalleryOpen: boolean;
  setSelectedCellId: (id: string | null) => void;
  setHoveredCellId: (id: string | null) => void;
  setMobileTab: (tab: MobilePanelTab) => void;
  setSettingsOpen: (open: boolean) => void;
  setExportOpen: (open: boolean) => void;
  setWorkspaceMode: (mode: WorkspaceMode) => void;
  setProductGalleryOpen: (open: boolean) => void;
}

export const useEditorStore = create<EditorStoreState>((set) => ({
  selectedCellId: "cell-0-0",
  hoveredCellId: null,
  mobileTab: "viewport",
  settingsOpen: false,
  exportOpen: false,
  workspaceMode: "size",
  productGalleryOpen: false,
  setSelectedCellId: (selectedCellId) => set({ selectedCellId }),
  setHoveredCellId: (hoveredCellId) => set({ hoveredCellId }),
  setMobileTab: (mobileTab) => set({ mobileTab }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setExportOpen: (exportOpen) => set({ exportOpen }),
  setWorkspaceMode: (workspaceMode) => set({ workspaceMode }),
  setProductGalleryOpen: (productGalleryOpen) => set({ productGalleryOpen }),
}));
