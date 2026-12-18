"use client";

import { Box, ChevronDown, Info, Redo2, RotateCcw, Undo2 } from "lucide-react";
import { DimensionControl } from "@/bento/components/ui/DimensionControl";
import { TRAY_LIMITS } from "@/bento/features/tray/utilities/constraints";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useHistoryStore } from "@/bento/stores/history-store";
import { useEditorStore } from "@/bento/stores/editor-store";

function Label({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 text-[12px] text-[var(--text-secondary)]">{children}<Info className="h-3 w-3 text-[var(--text-faint)]" /></span>;
}

export function CadSidebar() {
  const config = useTrayStore((s) => s.config);
  const folding = config.product === "Folding Box" || config.product === "Folding Tray";
  const setWalls = useTrayStore((s) => s.setWalls);
  const setCorners = useTrayStore((s) => s.setCorners);
  const setStacking = useTrayStore((s) => s.setStacking);
  const setGridPreset = useTrayStore((s) => s.setGridPreset);
  const undo = useTrayStore((s) => s.undo);
  const redo = useTrayStore((s) => s.redo);
  const canUndo = useHistoryStore((s) => s.past.length > 0);
  const canRedo = useHistoryStore((s) => s.future.length > 0);
  const setGalleryOpen = useEditorStore((s) => s.setProductGalleryOpen);
  const begin = () => useHistoryStore.getState().beginTransaction(useTrayStore.getState().config);
  const end = () => useHistoryStore.getState().commitTransaction();

  return (
    <aside aria-label="Tray Configuration" className="cad-sidebar">
      <div className="cad-sidebar-toolbar">
        <div className="cad-logo" aria-label="Bento3D"><Box className="h-4 w-4" /><span>BENTO</span></div>
        <div className="ml-auto flex gap-1">
          <button onClick={undo} disabled={!canUndo} aria-label="Undo"><Undo2 /></button>
          <button onClick={redo} disabled={!canRedo} aria-label="Redo"><Redo2 /></button>
        </div>
      </div>

      <div className="cad-sidebar-scroll">
        <button className="product-select" onClick={() => setGalleryOpen(true)} aria-haspopup="dialog">
          <span className="product-icon"><Box /></span><span><small>Product</small>{config.product ?? "Partition"}</span><ChevronDown className="ml-auto" />
        </button>

        <div className="sidebar-controls">
          <DimensionControl label="Thickness" value={folding ? Math.min(2, config.walls.wallThickness) : config.walls.wallThickness} min={TRAY_LIMITS.wallThickness.min} max={folding ? 2 : TRAY_LIMITS.wallThickness.max} step={TRAY_LIMITS.wallThickness.step} onDragStart={begin} onDragEnd={end} onChange={(v,c) => setWalls({ wallThickness: v, floorThickness: v, dividerThickness: v }, Boolean(c))} />
          {!folding && <>
          <DimensionControl label="Fillet" value={config.corners.outerCornerRadius} min={0} max={TRAY_LIMITS.outerCornerRadius.max} step={0.5} onDragStart={begin} onDragEnd={end} onChange={(v,c) => setCorners({ outerCornerRadius: v, internalCornerRadius: v }, Boolean(c))} />
          <DimensionControl label="Partition Height" value={config.walls.dividerHeight} min={TRAY_LIMITS.dividerHeight.min} max={Math.max(4, config.dimensions.height - config.walls.floorThickness)} step={1} onDragStart={begin} onDragEnd={end} onChange={(v,c) => setWalls({ dividerHeight: v }, Boolean(c))} />
          </>}
        </div>

        {folding ? (
          <p className="px-1 text-xs text-[var(--text-secondary)]">Print flat in flexible filament. Fold at the thin joints and secure the corners with tape. Height sets the wall panel length.</p>
        ) : config.product === "Gridfinity" ? (
          <p className="px-1 text-xs text-[var(--text-secondary)]">Width and depth snap to 42 mm modules. The foot adds 4.75 mm to the body height.</p>
        ) : <section className="stack-section">
          <Label>Stack</Label>
          <div className="stack-options">
            {[false, true].map((enabled) => (
              <button key={String(enabled)} className={!config.stacking.enabled === !enabled ? "selected" : ""} onClick={() => setStacking({ enabled }, true)}>
                <span className={`stack-drawing ${enabled ? "stacked" : ""}`}><i /><i /></span>
                <span>{enabled ? "stackable" : "unstackable"}</span>
              </button>
            ))}
          </div>
        </section>}
        {!folding && (
          <button type="button" className="reset-grid sidebar-grid-reset" aria-label="Reset tray grid"
            onClick={() => {
              setGridPreset(1, 1);
              useEditorStore.getState().setSelectedCellId("cell-0-0");
            }}>
            <RotateCcw size={14} /> Reset Grid
          </button>
        )}
      </div>
      <div className="cad-sidebar-footer"><span>UNITS</span><strong>Millimeters</strong></div>
    </aside>
  );
}
