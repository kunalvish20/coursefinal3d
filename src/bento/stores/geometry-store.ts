import { create } from "zustand";
import type { MeshTransferData } from "@/bento/features/tray/types/tray";

interface GeometryStoreState {
  meshData: MeshTransferData | null;
  meshRevision: number;
  isGenerating: boolean;
  error: string | null;
  setGenerating: (isGenerating: boolean) => void;
  setMeshResult: (data: MeshTransferData) => void;
  setError: (error: string | null) => void;
}

export const useGeometryStore = create<GeometryStoreState>((set) => ({
  meshData: null,
  meshRevision: 0,
  isGenerating: true,
  error: null,
  setGenerating: (isGenerating) => set({ isGenerating }),
  setMeshResult: (meshData) =>
    set((s) => {
      if (meshData.revision < s.meshRevision) {
        return s;
      }
      return {
        meshData,
        meshRevision: meshData.revision,
        isGenerating: false,
        error: null,
      };
    }),
  setError: (error) => set({ error, isGenerating: false }),
}));
