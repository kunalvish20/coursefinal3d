"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Download, Loader2, TriangleAlert, X } from "lucide-react";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useGeometryStore } from "@/bento/stores/geometry-store";
import { useTrayStore } from "@/bento/stores/tray-store";
import { generateBinarySTL } from "@/bento/geometry/exporters/stl-exporter";
import { generateThreeMF } from "@/bento/geometry/exporters/threemf-exporter";
import { validateMeshData } from "@/bento/geometry/validation/mesh-validator";

function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "bento3d-tray";
}

function triggerDownload(bytes: Uint8Array, filename: string, mimeType: string) {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportModal() {
  const open = useEditorStore((s) => s.exportOpen);
  const setOpen = useEditorStore((s) => s.setExportOpen);

  const dimensions = useTrayStore((s) => s.config.dimensions);
  const product = useTrayStore((s) => s.config.product ?? "Partition");
  const revision = useTrayStore((s) => s.revision);
  const meshData = useGeometryStore((s) => s.meshData);
  const meshRevision = useGeometryStore((s) => s.meshRevision);
  const isGenerating = useGeometryStore((s) => s.isGenerating);

  const [filename, setFilename] = useState(
    `bento3d-${sanitizeFilename(product).toLowerCase()}-${dimensions.width}x${dimensions.depth}x${dimensions.height}`
  );
  const [exportingFormat, setExportingFormat] = useState<"stl" | "3mf" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFilename(
        `bento3d-${sanitizeFilename(product).toLowerCase()}-${dimensions.width}x${dimensions.depth}x${dimensions.height}`
      );
      setExportError(null);
    }
  }, [open, product, dimensions.width, dimensions.depth, dimensions.height]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  const isSynced = Boolean(meshData) && !isGenerating && meshRevision === revision;
  const validation = validateMeshData(meshData);

  const handleExportSTL = () => {
    if (!meshData || !isSynced) return;
    setExportError(null);
    setExportingFormat("stl");
    try {
      const bytes = generateBinarySTL(meshData);
      triggerDownload(
        bytes,
        `${sanitizeFilename(filename)}.stl`,
        "application/sla"
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "STL export failed.");
    } finally {
      setExportingFormat(null);
    }
  };

  const handleExport3MF = async () => {
    if (!meshData || !isSynced) return;
    setExportError(null);
    setExportingFormat("3mf");
    try {
      const bytes = await generateThreeMF(meshData, sanitizeFilename(filename));
      triggerDownload(
        bytes,
        `${sanitizeFilename(filename)}.3mf`,
        "model/3mf"
      );
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "3MF export failed.");
    } finally {
      setExportingFormat(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-default)] px-5 py-3.5">
          <h2 id="export-modal-title" className="text-sm font-semibold text-[var(--text-primary)]">
            Export 3D Model
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close export modal"
            className="p-1 rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Validation Summary */}
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-subtle)] p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Mesh Status</span>
              {!isSynced ? (
                <span className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Syncing geometry…
                </span>
              ) : validation.valid ? (
                <span className="inline-flex items-center gap-1 font-medium text-[var(--status-success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Watertight Manifold
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-[var(--status-error)]">
                  <TriangleAlert className="h-3.5 w-3.5" />
                  Invalid Geometry
                </span>
              )}
            </div>
            {meshData && (
              <div className="flex items-center justify-between text-xs font-mono-num text-[var(--text-muted)]">
                <span>
                  {meshData.bounds.size[0].toFixed(1)} ×{" "}
                  {meshData.bounds.size[1].toFixed(1)} ×{" "}
                  {meshData.bounds.size[2].toFixed(1)} mm
                </span>
                <span>{meshData.triangleCount.toLocaleString()} triangles</span>
              </div>
            )}
          </div>

          {/* Filename */}
          <div className="space-y-1.5">
            <label
              htmlFor="export-filename"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              File Name
            </label>
            <input
              id="export-filename"
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              className="w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm font-mono-num text-[var(--text-primary)] outline-none focus:border-[var(--border-focus)] focus:ring-1 focus:ring-[var(--border-focus)]"
            />
          </div>

          {exportError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--status-error)]"
            >
              {exportError}
            </div>
          )}

          {/* Export Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleExportSTL}
              disabled={!isSynced || !validation.valid || exportingFormat !== null}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {exportingFormat === "stl" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
              <span>Download STL</span>
            </button>

            <button
              type="button"
              onClick={handleExport3MF}
              disabled={!isSynced || !validation.valid || exportingFormat !== null}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 disabled:pointer-events-none transition-colors"
            >
              {exportingFormat === "3mf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>Download 3MF</span>
            </button>
          </div>

          <p className="text-[11px] text-[var(--text-muted)] text-center">
            Exports use millimeter units (Z-up) ready for Bambu Studio, OrcaSlicer, PrusaSlicer, and Cura.
          </p>
        </div>
      </div>
    </div>
  );
}
