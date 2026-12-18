"use client";

import { Box, Download, Grid2x2 } from "lucide-react";
import { useEditorStore, type WorkspaceMode } from "@/bento/stores/editor-store";

const steps: Array<{ id: WorkspaceMode; label: string; icon: typeof Box }> = [
  { id: "size", label: "Size", icon: Box },
  { id: "grid", label: "Grid", icon: Grid2x2 },
  { id: "download", label: "Download", icon: Download },
];

export function WorkflowNav() {
  const mode = useEditorStore((s) => s.workspaceMode);
  const setMode = useEditorStore((s) => s.setWorkspaceMode);
  return <nav className="workflow-nav" aria-label="Tray workflow">{steps.map((step) => {
    const Icon = step.icon;
    return (
      <button key={step.id} className={mode === step.id ? "active" : ""}
        onClick={() => setMode(step.id)} aria-current={mode === step.id ? "step" : undefined}>
        <Icon aria-hidden="true" /><span>{step.label}</span>
      </button>
    );
  })}</nav>;
}
