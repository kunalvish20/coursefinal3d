"use client";

import { lazy, Suspense } from "react";
import { useEffect, useState } from "react";
import { ChevronDown, Download, PanelLeftClose, PanelLeftOpen, SlidersHorizontal } from "lucide-react";
import { CadSidebar } from "@/bento/components/configuration/CadSidebar";
import { WorkflowNav } from "@/bento/components/navigation/WorkflowNav";
import { ProductGallery } from "@/bento/components/navigation/ProductGallery";
import { FloatingDimensions } from "@/bento/components/viewport/FloatingDimensions";
import { CompartmentEditor } from "@/bento/components/editor/CompartmentEditor";
import { DownloadPanel } from "@/bento/components/export/DownloadPanel";
import { ExportModal } from "@/bento/components/export/ExportModal";
import { SettingsModal } from "@/bento/components/settings/SettingsModal";
import { useTrayGeometryWorker } from "@/bento/features/tray/hooks/useTrayGeometryWorker";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useGeometryStore } from "@/bento/stores/geometry-store";

const TrayViewport = lazy(() => import("@/bento/components/viewport/TrayViewport").then((m) => ({default:m.TrayViewport})));

export function TrayWorkspace() {
  useTrayGeometryWorker();
  const mode = useEditorStore((s) => s.workspaceMode);
  const [expandedGrid, setExpandedGrid] = useState(false);
  const gridExpanded = mode === "grid" && expandedGrid;
  const setMode = useEditorStore((s) => s.setWorkspaceMode);
  const setExportOpen = useEditorStore((s) => s.setExportOpen);
  const mobileTab = useEditorStore((s) => s.mobileTab);
  const setMobileTab = useEditorStore((s) => s.setMobileTab);
  const mesh = useGeometryStore((s) => s.meshData);
  const product = useTrayStore((s) => s.config.product);
  const folding = product === "Folding Box" || product === "Folding Tray";
  const generating = useGeometryStore((s) => s.isGenerating);
  const undo = useTrayStore((s) => s.undo);
  const redo = useTrayStore((s) => s.redo);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.matches("input,textarea")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  return <div className={`cad-app${gridExpanded ? " grid-expanded" : ""}`}>
    <CadSidebar />
    <main className={`cad-workspace mode-${mode}`}>
      <WorkflowNav />
      {mode === "grid" && <button type="button" className="grid-expand-toggle"
        aria-label={gridExpanded ? "Show tray sidebar" : "Expand grid workspace"}
        aria-pressed={gridExpanded} onClick={() => setExpandedGrid((expanded) => !expanded)}>
        {gridExpanded ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
      </button>}
      <button aria-label="Download" className="top-download" disabled={!mesh || generating} onClick={() => mode === "download" ? setExportOpen(true) : setMode("download")}><Download /><span>Download</span><ChevronDown /></button>
      <button className="mobile-settings-trigger" onClick={() => setMobileTab(mobileTab === "walls" ? "viewport" : "walls")} aria-label="Toggle settings"><SlidersHorizontal /></button>
      <div className={`workspace-layer viewport-layer ${mode === "size" ? "active" : ""}`} aria-hidden={mode !== "size"}>
        <Suspense fallback={<div className="viewport-loading">Initializing 3D preview…</div>}><TrayViewport /></Suspense>
        <FloatingDimensions />
        {!folding && <button className="edit-grid-overlay" onClick={() => setMode("grid")}>Edit Grid</button>}
      </div>
      <div className={`workspace-layer grid-layer ${mode === "grid" ? "active" : ""}`} aria-hidden={mode !== "grid"}><div className="grid-editor-shell">{folding ? <p role="status">Fold-up models use a continuous floor. Adjust their panel dimensions in Size.</p> : <CompartmentEditor />}</div></div>
      <div className={`workspace-layer download-layer ${mode === "download" ? "active" : ""}`} aria-hidden={mode !== "download"}><DownloadPanel /></div>
      {mobileTab === "walls" && (
        <div className="mobile-settings-sheet">
          <div className="sheet-heading">
            <strong>Tray settings</strong>
            <button aria-label="Close tray settings" onClick={() => setMobileTab("viewport")}><ChevronDown size={18} /></button>
          </div>
          <CadSidebar />
        </div>
      )}
    </main>
    <ProductGallery />
    <SettingsModal />
    <ExportModal />
  </div>;
}
