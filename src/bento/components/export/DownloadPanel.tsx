"use client";

import { CheckCircle2, Download, Loader2, TriangleAlert } from "lucide-react";
import { useGeometryStore } from "@/bento/stores/geometry-store";
import { useTrayStore } from "@/bento/stores/tray-store";
import { useEditorStore } from "@/bento/stores/editor-store";
import { validateMeshData } from "@/bento/geometry/validation/mesh-validator";

export function DownloadPanel() {
  const mesh = useGeometryStore((s) => s.meshData);
  const meshRevision = useGeometryStore((s) => s.meshRevision);
  const generating = useGeometryStore((s) => s.isGenerating);
  const revision = useTrayStore((s) => s.revision);
  const setExportOpen = useEditorStore((s) => s.setExportOpen);
  const valid = meshRevision === revision && !generating && validateMeshData(mesh).valid;
  return <div className="download-panel">
    <div className={`download-status ${valid ? "valid" : ""}`}>{generating ? <Loader2 className="animate-spin" /> : valid ? <CheckCircle2 /> : <TriangleAlert />}<span><small>PRINT READINESS</small>{generating ? "Updating geometry…" : valid ? "Model ready to download" : "Geometry needs attention"}</span></div>
    <h1>Download your model</h1>
    <p>Export the current watertight model in millimeters for your slicer.</p>
    {mesh && <div className="download-metrics"><span><small>SIZE</small>{mesh.bounds.size.map((n) => n.toFixed(0)).join(" × ")} mm</span><span><small>TRIANGLES</small>{mesh.triangleCount.toLocaleString()}</span><span><small>VOLUME</small>{(mesh.volumeMm3 / 1000).toFixed(1)} cm³</span></div>}
    <button disabled={!valid} onClick={() => setExportOpen(true)}><Download />Choose download format</button>
  </div>;
}
