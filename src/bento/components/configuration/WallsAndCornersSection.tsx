"use client";

import React from "react";
import { DimensionControl } from "@/bento/components/ui/DimensionControl";
import { TRAY_LIMITS } from "@/bento/features/tray/utilities/constraints";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useHistoryStore } from "@/bento/stores/history-store";

export function WallsAndCornersSection() {
  const walls = useTrayStore((s) => s.config.walls);
  const corners = useTrayStore((s) => s.config.corners);
  const stacking = useTrayStore((s) => s.config.stacking);
  const height = useTrayStore((s) => s.config.dimensions.height);

  const setWalls = useTrayStore((s) => s.setWalls);
  const setCorners = useTrayStore((s) => s.setCorners);
  const setStacking = useTrayStore((s) => s.setStacking);

  const beginTransaction = useHistoryStore((s) => s.beginTransaction);
  const commitTransaction = useHistoryStore((s) => s.commitTransaction);

  const handleDragStart = () => {
    beginTransaction(useTrayStore.getState().config);
  };

  const maxDividerHeight = Math.max(4, height - walls.floorThickness);

  return (
    <div className="space-y-5">
      <section aria-labelledby="walls-heading" className="space-y-3">
        <h2
          id="walls-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
        >
          Walls &amp; Dividers
        </h2>

        <DimensionControl
          label="Outer Wall Thickness"
          value={walls.wallThickness}
          min={TRAY_LIMITS.wallThickness.min}
          max={TRAY_LIMITS.wallThickness.max}
          step={TRAY_LIMITS.wallThickness.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setWalls({ wallThickness: val }, Boolean(commit))}
        />

        <DimensionControl
          label="Floor Thickness"
          value={walls.floorThickness}
          min={TRAY_LIMITS.floorThickness.min}
          max={Math.min(TRAY_LIMITS.floorThickness.max, height - 4)}
          step={TRAY_LIMITS.floorThickness.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setWalls({ floorThickness: val }, Boolean(commit))}
        />

        <DimensionControl
          label="Divider Thickness"
          value={walls.dividerThickness}
          min={TRAY_LIMITS.dividerThickness.min}
          max={TRAY_LIMITS.dividerThickness.max}
          step={TRAY_LIMITS.dividerThickness.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setWalls({ dividerThickness: val }, Boolean(commit))}
        />

        <DimensionControl
          label="Divider Height"
          value={Math.min(walls.dividerHeight, maxDividerHeight)}
          min={TRAY_LIMITS.dividerHeight.min}
          max={maxDividerHeight}
          step={TRAY_LIMITS.dividerHeight.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setWalls({ dividerHeight: val }, Boolean(commit))}
        />
      </section>

      <div className="border-t border-[var(--border-default)]" />

      <section aria-labelledby="corners-heading" className="space-y-3">
        <h2
          id="corners-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
        >
          Corner Rounding
        </h2>

        <DimensionControl
          label="Outer Corner Radius"
          value={corners.outerCornerRadius}
          min={TRAY_LIMITS.outerCornerRadius.min}
          max={TRAY_LIMITS.outerCornerRadius.max}
          step={TRAY_LIMITS.outerCornerRadius.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setCorners({ outerCornerRadius: val }, Boolean(commit))}
        />

        <DimensionControl
          label="Internal Corner Radius"
          value={corners.internalCornerRadius}
          min={TRAY_LIMITS.internalCornerRadius.min}
          max={TRAY_LIMITS.internalCornerRadius.max}
          step={TRAY_LIMITS.internalCornerRadius.step}
          onDragStart={handleDragStart}
          onDragEnd={commitTransaction}
          onChange={(val, commit) => setCorners({ internalCornerRadius: val }, Boolean(commit))}
        />
      </section>

      <div className="border-t border-[var(--border-default)]" />

      <section aria-labelledby="stacking-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="stacking-heading"
            className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]"
          >
            Stacking Interface
          </h2>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              aria-label="Enable stacking lip"
              checked={stacking.enabled}
              onChange={(e) => setStacking({ enabled: e.target.checked }, true)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-[var(--border-strong)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--border-focus)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--accent-primary)]" />
          </label>
        </div>

        {stacking.enabled && (
          <div className="space-y-3 pt-1">
            <DimensionControl
              label="Stacking Lip Height"
              value={stacking.lipHeight}
              min={TRAY_LIMITS.stackingLipHeight.min}
              max={TRAY_LIMITS.stackingLipHeight.max}
              step={TRAY_LIMITS.stackingLipHeight.step}
              onDragStart={handleDragStart}
              onDragEnd={commitTransaction}
              onChange={(val, commit) => setStacking({ lipHeight: val }, Boolean(commit))}
            />
            <DimensionControl
              label="Mating Clearance"
              value={stacking.clearance}
              min={TRAY_LIMITS.stackingClearance.min}
              max={TRAY_LIMITS.stackingClearance.max}
              step={TRAY_LIMITS.stackingClearance.step}
              onDragStart={handleDragStart}
              onDragEnd={commitTransaction}
              onChange={(val, commit) => setStacking({ clearance: val }, Boolean(commit))}
            />
          </div>
        )}
      </section>
    </div>
  );
}
