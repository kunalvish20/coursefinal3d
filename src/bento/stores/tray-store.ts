import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  LayoutNode,
  SplitAxis,
  TrayConfig,
  TrayCornerSettings,
  TrayDimensions,
  TrayStackingSettings,
  TrayWallSettings,
} from "@/bento/features/tray/types/tray";
import { normalizeTrayConfig } from "@/bento/features/tray/utilities/constraints";
import {
  CURRENT_CONFIG_VERSION,
  createDefaultTrayConfig,
} from "@/bento/features/tray/utilities/defaults";
import {
  createGridLayout,
  removeCompartment,
  splitCompartment,
  updateSplitRatio,
} from "@/bento/geometry/compartments/partition";
import { useHistoryStore } from "@/bento/stores/history-store";

interface TrayStoreState {
  config: TrayConfig;
  revision: number;
  setDimensions: (partial: Partial<TrayDimensions>, recordHistory?: boolean) => void;
  setWalls: (partial: Partial<TrayWallSettings>, recordHistory?: boolean) => void;
  setCorners: (partial: Partial<TrayCornerSettings>, recordHistory?: boolean) => void;
  setStacking: (partial: Partial<TrayStackingSettings>, recordHistory?: boolean) => void;
  setLayout: (layout: LayoutNode, recordHistory?: boolean) => void;
  setGridPreset: (rows: number, cols: number) => void;
  splitCell: (cellId: string, axis: SplitAxis) => string | null;
  removeCell: (cellId: string) => string | null;
  setSplitRatio: (splitId: string, ratio: number, recordHistory?: boolean) => void;
  replaceConfig: (config: TrayConfig, recordHistory?: boolean) => void;
  resetToDefaults: () => void;
  undo: () => void;
  redo: () => void;
}

function pushSnapshot(config: TrayConfig) {
  useHistoryStore.getState().push(config);
}

export const useTrayStore = create<TrayStoreState>()(
  persist(
    (set, get) => ({
      config: createDefaultTrayConfig(),
      revision: 1,

      setDimensions: (partial, recordHistory = true) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const next = normalizeTrayConfig({
          ...current,
          dimensions: { ...current.dimensions, ...partial },
        });
        set((s) => ({ config: next, revision: s.revision + 1 }));
      },

      setWalls: (partial, recordHistory = true) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const next = normalizeTrayConfig({
          ...current,
          walls: { ...current.walls, ...partial },
        });
        set((s) => ({ config: next, revision: s.revision + 1 }));
      },

      setCorners: (partial, recordHistory = true) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const next = normalizeTrayConfig({
          ...current,
          corners: { ...current.corners, ...partial },
        });
        set((s) => ({ config: next, revision: s.revision + 1 }));
      },

      setStacking: (partial, recordHistory = true) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const next = normalizeTrayConfig({
          ...current,
          stacking: { ...current.stacking, ...partial },
        });
        set((s) => ({ config: next, revision: s.revision + 1 }));
      },

      setLayout: (layout, recordHistory = true) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        set((s) => ({
          config: { ...current, layout },
          revision: s.revision + 1,
        }));
      },

      setGridPreset: (rows, cols) => {
        const current = get().config;
        pushSnapshot(current);
        const layout = createGridLayout(rows, cols);
        set((s) => ({
          config: { ...current, layout },
          revision: s.revision + 1,
        }));
      },

      splitCell: (cellId, axis) => {
        const current = get().config;
        const { nextLayout, newLeafId } = splitCompartment(current.layout, cellId, axis);
        if (!newLeafId) return null;
        pushSnapshot(current);
        set((s) => ({
          config: { ...current, layout: nextLayout },
          revision: s.revision + 1,
        }));
        return newLeafId;
      },

      removeCell: (cellId) => {
        const current = get().config;
        if (current.layout.type === "leaf") return current.layout.id;
        const { nextLayout, fallbackSelectedId } = removeCompartment(current.layout, cellId);
        pushSnapshot(current);
        set((s) => ({
          config: { ...current, layout: nextLayout },
          revision: s.revision + 1,
        }));
        return fallbackSelectedId;
      },

      setSplitRatio: (splitId, ratio, recordHistory = false) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const nextLayout = updateSplitRatio(current.layout, splitId, ratio);
        set((s) => ({
          config: { ...current, layout: nextLayout },
          revision: s.revision + 1,
        }));
      },

      replaceConfig: (config, recordHistory = false) => {
        const current = get().config;
        if (recordHistory) pushSnapshot(current);
        const normalized = normalizeTrayConfig(config);
        set((s) => ({ config: normalized, revision: s.revision + 1 }));
      },

      resetToDefaults: () => {
        const current = get().config;
        pushSnapshot(current);
        set((s) => ({
          config: createDefaultTrayConfig(),
          revision: s.revision + 1,
        }));
      },

      undo: () => {
        const current = get().config;
        const prev = useHistoryStore.getState().undo(current);
        if (prev) {
          set((s) => ({ config: prev, revision: s.revision + 1 }));
        }
      },

      redo: () => {
        const current = get().config;
        const next = useHistoryStore.getState().redo(current);
        if (next) {
          set((s) => ({ config: next, revision: s.revision + 1 }));
        }
      },
    }),
    {
      name: "bento3d-tray-config-v1",
      version: CURRENT_CONFIG_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ config: state.config }),
      migrate: (persistedState: unknown, version: number) => {
        if (
          version !== CURRENT_CONFIG_VERSION ||
          !persistedState ||
          typeof persistedState !== "object" ||
          !("config" in persistedState)
        ) {
          return { config: createDefaultTrayConfig() };
        }
        try {
          const candidate = (persistedState as { config: TrayConfig }).config;
          return { config: normalizeTrayConfig(candidate) };
        } catch {
          return { config: createDefaultTrayConfig() };
        }
      },
    }
  )
);
