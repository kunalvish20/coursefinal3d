"use client";

import React, { useEffect, useId, useState } from "react";

interface DimensionControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number, commit?: boolean) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

export function DimensionControl({
  label,
  value,
  min,
  max,
  step,
  unit = "mm",
  onChange,
  onDragStart,
  onDragEnd,
}: DimensionControlProps) {
  const inputId = useId();
  const [draft, setDraft] = useState<string>(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, ""));
    }
  }, [value, isFocused]);

  const commitDraft = (raw: string) => {
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, parsed));
    onChange(clamped, true);
    setDraft(Number.isInteger(clamped) ? String(clamped) : clamped.toFixed(2).replace(/\.?0+$/, ""));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-[13px] font-medium text-[var(--text-secondary)] select-none"
        >
          {label}
        </label>
        <div className="flex items-center rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] focus-within:border-[var(--border-focus)] focus-within:ring-1 focus-within:ring-[var(--border-focus)] transition-colors">
          <input
            id={inputId}
            type="text"
            inputMode="decimal"
            aria-label={`${label} (${unit})`}
            value={draft}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              commitDraft(draft);
            }}
            onChange={(e) => {
              const next = e.target.value;
              setDraft(next);
              const parsed = parseFloat(next);
              if (Number.isFinite(parsed) && parsed >= min && parsed <= max && !next.endsWith(".")) {
                onChange(parsed, false);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                const next = Math.min(max, Number((value + step).toFixed(3)));
                onChange(next, true);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                const next = Math.max(min, Number((value - step).toFixed(3)));
                onChange(next, true);
              }
            }}
            className="w-16 bg-transparent px-2 py-1 text-right text-[13px] font-medium font-mono-num text-[var(--text-primary)] outline-none"
          />
          <span className="pr-2 text-[11px] font-medium text-[var(--text-muted)] select-none">
            {unit}
          </span>
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onPointerDown={() => onDragStart?.()}
        onPointerUp={() => onDragEnd?.()}
        onChange={(e) => {
          const val = parseFloat(e.target.value);
          if (Number.isFinite(val)) {
            onChange(val, false);
          }
        }}
        className="cad-slider"
      />
    </div>
  );
}
