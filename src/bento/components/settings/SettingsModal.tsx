"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useViewportStore } from "@/bento/stores/viewport-store";

export function SettingsModal() {
  const open = useEditorStore((s) => s.settingsOpen);
  const setOpen = useEditorStore((s) => s.setSettingsOpen);

  const showGrid = useViewportStore((s) => s.showGrid);
  const showWireframe = useViewportStore((s) => s.showWireframe);
  const showBoundsOverlay = useViewportStore((s) => s.showBoundsOverlay);
  const setShowGrid = useViewportStore((s) => s.setShowGrid);
  const setShowWireframe = useViewportStore((s) => s.setShowWireframe);
  const setShowBoundsOverlay = useViewportStore((s) => s.setShowBoundsOverlay);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-3.5">
          <h2 id="settings-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
            Viewport Settings
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close settings"
            className="p-1 rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Build Plate Grid
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                Display 10mm / 50mm millimeter reference grid
              </div>
            </div>
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)] rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Wireframe Overlay
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                Inspect generated manifold triangle topology
              </div>
            </div>
            <input
              type="checkbox"
              checked={showWireframe}
              onChange={(e) => setShowWireframe(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)] rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-[13px] font-medium text-[var(--text-primary)]">
                Dimensions &amp; Volume HUD
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                Show bounding box and volume readout in viewport
              </div>
            </div>
            <input
              type="checkbox"
              checked={showBoundsOverlay}
              onChange={(e) => setShowBoundsOverlay(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent-primary)] rounded"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
