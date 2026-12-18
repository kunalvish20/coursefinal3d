"use client";

import { useEffect, useState } from "react";
import { TRAY_LIMITS } from "@/bento/features/tray/utilities/constraints";
import { useTrayStore } from "@/bento/stores/tray-store";

type Key = "width" | "depth" | "height";
const limits = { width: TRAY_LIMITS.width, depth: TRAY_LIMITS.depth, height: TRAY_LIMITS.height };

function FloatingField({ kind, label }: { kind: Key; label: string }) {
  const value = useTrayStore((s) => s.config.dimensions[kind]);
  const setDimensions = useTrayStore((s) => s.setDimensions);
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    const parsed = Number(draft);
    const rule = limits[kind];
    if (!Number.isFinite(parsed)) return setDraft(String(value));
    setDimensions({ [kind]: Math.min(rule.max, Math.max(rule.min, parsed)) }, true);
  };
  return <label className={`floating-dimension dim-${kind}`}><span>{label}</span><span className="dimension-capsule"><input aria-label={`${label} (mm)`} inputMode="decimal" value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); const delta = e.key === "ArrowUp" ? ruleStep(kind) : -ruleStep(kind); setDimensions({ [kind]: value + delta }, true); } }} /><b>mm</b></span></label>;
}
function ruleStep(kind: Key) { return limits[kind].step; }

export function FloatingDimensions() {
  return <div className="floating-dimensions"><FloatingField kind="depth" label="Depth" /><FloatingField kind="height" label="Height" /><FloatingField kind="width" label="Width" /></div>;
}
