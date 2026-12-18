"use client";

import React from "react";
import { DimensionControl } from "@/bento/components/ui/DimensionControl";
import { TRAY_LIMITS } from "@/bento/features/tray/utilities/constraints";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useHistoryStore } from "@/bento/stores/history-store";

export function DimensionsSection() {
  const dimensions = useTrayStore((s) => s.config.dimensions);
  const setDimensions = useTrayStore((s) => s.setDimensions);
  const beginTransaction = useHistoryStore((s) => s.beginTransaction);
  const commitTransaction = useHistoryStore((s) => s.commitTransaction);

  const handleDragStart = () => {
    beginTransaction(useTrayStore.getState().config);
  };

  return (
    <section aria-labelledby="dimensions-heading" className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2
          id="dimensions-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
        >
          Outer Dimensions
        </h2>
        <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
          {dimensions.width} × {dimensions.depth} × {dimensions.height} mm
        </span>
      </div>

      <div className="space-y-3">
        <DimensionControl
          label="Width (X)"
          value={dimensions.width}
          min={TRAY_LIMITS.width.min}
          max={TRAY_LIMITS.width.max}
          step={TRAY_LIMITS.width.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setDimensions({ width: val }, Boolean(commit))}
        />
        <DimensionControl
          label="Depth (Y)"
          value={dimensions.depth}
          min={TRAY_LIMITS.depth.min}
          max={TRAY_LIMITS.depth.max}
          step={TRAY_LIMITS.depth.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setDimensions({ depth: val }, Boolean(commit))}
        />
        <DimensionControl
          label="Height (Z)"
          value={dimensions.height}
          min={TRAY_LIMITS.height.min}
          max={TRAY_LIMITS.height.max}
          step={TRAY_LIMITS.height.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setDimensions({ height: val }, Boolean(commit))}
        />
      </div>
    </section>
  );
}
