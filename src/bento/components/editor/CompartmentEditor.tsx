"use client";

import React, { useMemo, useRef, useState } from "react";
import { Columns2, Rows2, Trash2, Grid2x2 } from "lucide-react";
import { computePartition, countCompartments } from "@/bento/geometry/compartments/partition";
import { TRAY_LIMITS, clamp } from "@/bento/features/tray/utilities/constraints";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useHistoryStore } from "@/bento/stores/history-store";
import type { ComputedDivider } from "@/bento/features/tray/types/tray";

const GRID_PRESETS: Array<{ label: string; rows: number; cols: number }> = [
  { label: "1×1", rows: 1, cols: 1 },
  { label: "1×2", rows: 1, cols: 2 },
  { label: "2×2", rows: 2, cols: 2 },
  { label: "2×3", rows: 2, cols: 3 },
  { label: "3×3", rows: 3, cols: 3 },
];

interface DragState {
  divider: ComputedDivider;
  startClientX: number;
  startClientY: number;
  scaleX: number;
  scaleY: number;
}

export function CompartmentEditor() {
  const dimensions = useTrayStore((s) => s.config.dimensions);
  const walls = useTrayStore((s) => s.config.walls);
  const layout = useTrayStore((s) => s.config.layout);
  const setGridPreset = useTrayStore((s) => s.setGridPreset);
  const splitCell = useTrayStore((s) => s.splitCell);
  const removeCell = useTrayStore((s) => s.removeCell);
  const setSplitRatio = useTrayStore((s) => s.setSplitRatio);

  const selectedCellId = useEditorStore((s) => s.selectedCellId);
  const hoveredCellId = useEditorStore((s) => s.hoveredCellId);
  const setSelectedCellId = useEditorStore((s) => s.setSelectedCellId);
  const setHoveredCellId = useEditorStore((s) => s.setHoveredCellId);

  const beginTransaction = useHistoryStore((s) => s.beginTransaction);
  const commitTransaction = useHistoryStore((s) => s.commitTransaction);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [activeSplitId, setActiveSplitId] = useState<string | null>(null);

  const innerWidth = Math.max(10, dimensions.width - 2 * walls.wallThickness);
  const innerDepth = Math.max(10, dimensions.depth - 2 * walls.wallThickness);

  const { compartments, dividers, hasUndersizedCompartment } = useMemo(
    () => computePartition(layout, innerWidth, innerDepth, walls.dividerThickness),
    [layout, innerWidth, innerDepth, walls.dividerThickness]
  );

  const totalCells = useMemo(() => countCompartments(layout), [layout]);

  const activeCell = useMemo(
    () => compartments.find((c) => c.id === selectedCellId) ?? compartments[0] ?? null,
    [compartments, selectedCellId]
  );

  const handleDividerPointerDown = (
    e: React.PointerEvent<SVGRectElement>,
    divider: ComputedDivider
  ) => {
    e.stopPropagation();
    const svg = svgRef.current;
    if (!svg) return;
    const transform = svg.getScreenCTM();
    if (!transform || !transform.a || !transform.d) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    beginTransaction(useTrayStore.getState().config);
    setActiveSplitId(divider.splitId);
    setDragState({
      divider,
      startClientX: e.clientX,
      startClientY: e.clientY,
      scaleX: 1 / transform.a,
      scaleY: 1 / transform.d,
    });
  };

  const handleDividerPointerMove = (e: React.PointerEvent<SVGRectElement>) => {
    if (!dragState) return;
    e.stopPropagation();
    const { divider, startClientX, startClientY, scaleX, scaleY } = dragState;

    if (divider.axis === "vertical") {
      const usableWidth = Math.max(1, divider.parentWidth - walls.dividerThickness);
      const deltaMm = (e.clientX - startClientX) * scaleX;
      const initialFirst = usableWidth * divider.ratio;
      const rawFirst = initialFirst + deltaMm;
      const snappedFirst = Math.round(rawFirst * 2) / 2;
      const minSize = Math.min(TRAY_LIMITS.minCompartmentSize, usableWidth * 0.4);
      const clampedFirst = clamp(snappedFirst, minSize, usableWidth - minSize);
      setSplitRatio(divider.splitId, clampedFirst / usableWidth, false);
    } else {
      const usableDepth = Math.max(1, divider.parentDepth - walls.dividerThickness);
      // Note: SVG Y goes top-to-bottom, matching our inner Y layout
      const deltaMm = (e.clientY - startClientY) * scaleY;
      const initialFirst = usableDepth * divider.ratio;
      const rawFirst = initialFirst + deltaMm;
      const snappedFirst = Math.round(rawFirst * 2) / 2;
      const minSize = Math.min(TRAY_LIMITS.minCompartmentSize, usableDepth * 0.4);
      const clampedFirst = clamp(snappedFirst, minSize, usableDepth - minSize);
      setSplitRatio(divider.splitId, clampedFirst / usableDepth, false);
    }
  };

  const handleDividerPointerUp = (e: React.PointerEvent<SVGRectElement>) => {
    if (!dragState) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture was already released
    }
    commitTransaction();
    setDragState(null);
    setActiveSplitId(null);
  };

  const handleSplit = (axis: "horizontal" | "vertical") => {
    if (!activeCell) return;
    const newId = splitCell(activeCell.id, axis);
    if (newId) setSelectedCellId(activeCell.id);
  };

  const handleRemove = () => {
    if (!activeCell || totalCells <= 1) return;
    const fallbackId = removeCell(activeCell.id);
    if (fallbackId) setSelectedCellId(fallbackId);
  };

  // Compute SVG viewBox with a small padding so borders stay crisp
  const unit = Math.min(dimensions.width, dimensions.depth) / 100;
  const pad = 9 * unit;
  const vbWidth = dimensions.width + pad * 2;
  const vbHeight = dimensions.depth + pad * 2;

  return (
    <section aria-labelledby="layout-editor-heading" className="space-y-3">
      <div className="sr-only">
        <h2
          id="layout-editor-heading"
          className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] flex items-center gap-1.5"
        >
          <Grid2x2 className="h-3.5 w-3.5" />
          Compartment Layout
        </h2>
        <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
          {totalCells} {totalCells === 1 ? "cell" : "cells"}
        </span>
      </div>

      {/* Interactive 2D Planar Editor */}
      <div className="compartment-stage">
        <svg
          ref={svgRef}
          viewBox={`${-pad} ${-pad} ${vbWidth} ${vbHeight}`}
          className="compartment-svg w-full select-none touch-none"
          role="group"
          aria-label="2D tray compartment layout editor"
        >
          <defs>
            <linearGradient id="grid-cavity" x2="0%" y2="100%">
              <stop stopColor="#b5bec3" />
              <stop offset="11%" stopColor="#e7ebed" />
              <stop offset="33%" stopColor="#f1f3f4" />
              <stop offset="100%" stopColor="#e7ebed" />
            </linearGradient>
            <linearGradient id="grid-cavity-side" x2="100%" y2="0%">
              <stop stopColor="#394952" stopOpacity=".24" />
              <stop offset="12%" stopColor="#394952" stopOpacity=".055" />
              <stop offset="36%" stopColor="#394952" stopOpacity="0" />
              <stop offset="94%" stopColor="#394952" stopOpacity="0" />
              <stop offset="100%" stopColor="#394952" stopOpacity=".08" />
            </linearGradient>
          </defs>
          {/* Outer Tray Shell */}
          <rect
            x={0}
            y={0}
            width={dimensions.width}
            height={dimensions.depth}
            rx={2}
            fill="#fafcfc"
            stroke="#ffffff"
            strokeWidth={15}
            vectorEffect="non-scaling-stroke"
            className="compartment-rim"
          />

          {/* Inner Cavity Background */}
          <rect
            x={walls.wallThickness}
            y={walls.wallThickness}
            width={innerWidth}
            height={innerDepth}
            fill="#fafcfc"
          />

          {/* Compartment Cells */}
          {compartments.map((cell) => {
            const isSelected = activeCell?.id === cell.id;
            const isHovered = hoveredCellId === cell.id;
            const cx = walls.wallThickness + cell.x;
            const cy = walls.wallThickness + cell.y;
            const showLabel = cell.width >= 14 * unit && cell.depth >= 14 * unit;
            const radius = Math.min(2.15 * unit, cell.width / 4, cell.depth / 4);

            return (
              <g key={cell.id}>
                <rect
                  x={cx}
                  y={cy}
                  width={cell.width}
                  height={cell.depth}
                  rx={radius}
                  fill="url(#grid-cavity)"
                  stroke={isSelected || isHovered ? "#8699a2" : "#b8c3c8"}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  className="cursor-pointer transition-colors"
                  onPointerEnter={() => {
                    if (!dragState) setHoveredCellId(cell.id);
                  }}
                  onPointerLeave={() => {
                    if (!dragState) setHoveredCellId(null);
                  }}
                  onClick={() => {
                    if (!dragState) setSelectedCellId(cell.id);
                  }}
                />
                <rect x={cx} y={cy} width={cell.width} height={cell.depth} rx={radius}
                  fill="url(#grid-cavity-side)" pointerEvents="none" />
                {showLabel && !isSelected && (
                  <g textAnchor="middle" dominantBaseline="central" fontSize={2.35 * unit}
                    fill="#51646d" fontFamily="var(--font-mono), monospace" pointerEvents="none">
                    <text x={cx + cell.width / 2} y={cy + 2.5 * unit}>↔ {cell.width.toFixed(1)}</text>
                    <text transform={`translate(${cx + 2.5 * unit} ${cy + cell.depth / 2}) rotate(-90)`}>↔ {cell.depth.toFixed(1)}</text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Draggable Physical Divider Handles */}
          {dividers.map((div) => {
            const isDragging = activeSplitId === div.splitId;
            const dx = walls.wallThickness + div.x;
            const dy = walls.wallThickness + div.y;
            // Expand hit area slightly for touch-friendly dragging
            const hitPad = 2.5;
            const hitX = div.axis === "vertical" ? dx - hitPad : dx;
            const hitY = div.axis === "horizontal" ? dy - hitPad : dy;
            const hitW = div.axis === "vertical" ? div.width + hitPad * 2 : div.width;
            const hitH = div.axis === "horizontal" ? div.depth + hitPad * 2 : div.depth;

            return (
              <g key={div.splitId}>
                <rect
                  x={dx}
                  y={dy}
                  width={div.width}
                  height={div.depth}
                  fill={isDragging ? "#9fb9c4" : "#fafcfc"}
                  pointerEvents="none"
                />
                <rect
                  x={hitX}
                  y={hitY}
                  width={hitW}
                  height={hitH}
                  fill="transparent"
                  className={
                    div.axis === "vertical" ? "cursor-col-resize" : "cursor-row-resize"
                  }
                  onPointerDown={(e) => handleDividerPointerDown(e, div)}
                  onPointerMove={handleDividerPointerMove}
                  onPointerUp={handleDividerPointerUp}
                  onPointerCancel={handleDividerPointerUp}
                />
              </g>
            );
          })}
          {activeCell && (() => {
            const x = walls.wallThickness + activeCell.x;
            const y = walls.wallThickness + activeCell.y;
            const right = x + activeCell.width;
            const bottom = y + activeCell.depth;
            const midX = (x + right) / 2;
            const midY = (y + bottom) / 2;
            const size = 10 * unit;
            const splitButtons = [
              { axis: "vertical", x: midX, y: bottom },
              { axis: "horizontal", x: right, y: midY },
            ] as const;
            return <g>
              <g fill="#fff" fontSize={3.15 * unit} fontWeight="650" textAnchor="middle" dominantBaseline="central" pointerEvents="none">
                {[
                  { x: midX, y, angle: 0, value: activeCell.width },
                  { x, y: midY, angle: -90, value: activeCell.depth },
                ].map((measurement) => (
                  <g key={measurement.angle} transform={`translate(${measurement.x} ${measurement.y}) rotate(${measurement.angle})`}>
                    <rect x={-9 * unit} y={-2.5 * unit} width={18 * unit} height={5 * unit} rx={1.2 * unit} fill="#247fa7" />
                    <text>↔ {measurement.value.toFixed(1)}</text>
                  </g>
                ))}
              </g>
              {splitButtons.map((button) => <foreignObject key={button.axis} x={button.x - size / 2} y={button.y - size / 2} width={size} height={size}>
                <button type="button" className="grid-edge-split" aria-label={`Split selected compartment ${button.axis === "vertical" ? "vertically" : "horizontally"}`} onClick={() => handleSplit(button.axis)}>+</button>
              </foreignObject>)}
              {totalCells > 1 && <foreignObject x={midX - size / 2} y={midY - size / 2} width={size} height={size}>
                <button type="button" className="grid-edge-remove" aria-label="Merge selected compartment" onClick={handleRemove}><Trash2 aria-hidden="true" /></button>
              </foreignObject>}
            </g>;
          })()}
        </svg>

      </div>

      <div className="grid-editor-footer">
      <button className="reset-grid" onClick={() => { setGridPreset(1, 1); setSelectedCellId("cell-0-0"); }}>
        Reset Grid
      </button>
      <details className="grid-edit-options">
      <summary>Layout options</summary>
      <div className="grid-options-panel">
      <div className="grid-presets" aria-label="Grid presets">
        {GRID_PRESETS.map((preset) => (
          <button key={preset.label} type="button" onClick={() => {
            setGridPreset(preset.rows, preset.cols);
            setSelectedCellId("cell-0-0");
          }}>{preset.label}</button>
        ))}
      </div>

      {/* Contextual Cell Actions */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSplit("vertical")}
          disabled={!activeCell}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-40 transition-colors"
        >
          <Columns2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>Split Vertical</span>
        </button>
        <button
          type="button"
          onClick={() => handleSplit("horizontal")}
          disabled={!activeCell}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-40 transition-colors"
        >
          <Rows2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>Split Horizontal</span>
        </button>
        <button
          type="button"
          onClick={handleRemove}
          disabled={!activeCell || totalCells <= 1}
          title="Merge / Remove selected compartment"
          aria-label="Remove compartment"
          className="p-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--status-error-soft)] hover:text-[var(--status-error)] hover:border-red-200 disabled:opacity-35 disabled:pointer-events-none transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      </div>
      </details>
      </div>

      {hasUndersizedCompartment && (
        <p className="text-[11px] text-[var(--status-warning)] bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
          One or more compartments are smaller than {TRAY_LIMITS.minCompartmentSize}mm. Consider fewer splits or larger dimensions.
        </p>
      )}
    </section>
  );
}
