import { create } from "zustand";
import type { TrayConfig } from "@/bento/features/tray/types/tray";

const MAX_HISTORY = 50;

interface HistoryStoreState {
  past: TrayConfig[];
  future: TrayConfig[];
  transactionStart: TrayConfig | null;
  push: (snapshot: TrayConfig) => void;
  beginTransaction: (snapshot: TrayConfig) => void;
  commitTransaction: () => void;
  undo: (current: TrayConfig) => TrayConfig | null;
  redo: (current: TrayConfig) => TrayConfig | null;
  clear: () => void;
}

export const useHistoryStore = create<HistoryStoreState>((set, get) => ({
  past: [],
  future: [],
  transactionStart: null,

  push: (snapshot) =>
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), snapshot],
      future: [],
    })),

  beginTransaction: (snapshot) => set({ transactionStart: snapshot }),

  commitTransaction: () => {
    const start = get().transactionStart;
    if (!start) return;
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), start],
      future: [],
      transactionStart: null,
    }));
  },

  undo: (current) => {
    const { past, future } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [current, ...future].slice(0, MAX_HISTORY),
    });
    return previous;
  },

  redo: (current) => {
    const { past, future } = get();
    if (future.length === 0) return null;
    const next = future[0];
    set({
      past: [...past, current].slice(-MAX_HISTORY),
      future: future.slice(1),
    });
    return next;
  },

  clear: () => set({ past: [], future: [], transactionStart: null }),
}));
