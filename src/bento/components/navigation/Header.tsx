"use client";

import React from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Download,
  Redo2,
  RotateCcw,
  Settings,
  Undo2,
} from "lucide-react";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useHistoryStore } from "@/bento/stores/history-store";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useGeometryStore } from "@/bento/stores/geometry-store";

export function Header() {
  const undo = useTrayStore((s) => s.undo);
  const redo = useTrayStore((s) => s.redo);
  const resetToDefaults = useTrayStore((s) => s.resetToDefaults);
  const canUndo = useHistoryStore((s) => s.past.length > 0);
  const canRedo = useHistoryStore((s) => s.future.length > 0);

  const setSettingsOpen = useEditorStore((s) => s.setSettingsOpen);
  const setExportOpen = useEditorStore((s) => s.setExportOpen);
  const meshData = useGeometryStore((s) => s.meshData);
  const isGenerating = useGeometryStore((s) => s.isGenerating);

  return (
    <header className="h-14 shrink-0 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-3 sm:px-4 flex items-center justify-between gap-3 z-30">
      {/* Brand + Navigation */}
      <div className="flex items-center gap-4 min-w-0">
        <Link
          to="/tools/bento-builder"
          className="flex items-center gap-2 text-[var(--text-primary)] hover:opacity-85 transition-opacity shrink-0"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-primary)] text-white shadow-xs">
            <Box className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            Bento3D
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden sm:flex items-center gap-1">
          <Link
            to="/tools/bento-builder"
            className="px-3 py-1.5 rounded-md text-[13px] font-medium bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
          >
            Tray
          </Link>
        </nav>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="flex items-center border border-[var(--border-default)] rounded-md bg-[var(--bg-surface)] p-0.5">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className="p-1.5 rounded text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={resetToDefaults}
          title="Reset to defaults"
          aria-label="Reset to defaults"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          title="Viewport & Precision Settings"
          aria-label="Settings"
          className="p-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
        >
          <Settings className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setExportOpen(true)}
          disabled={!meshData || isGenerating}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-[13px] font-medium shadow-xs disabled:opacity-50 disabled:pointer-events-none transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
