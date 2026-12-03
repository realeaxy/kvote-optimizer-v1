"use client";

import type { CSSProperties } from "react";

export function RangeSlider({
  value,
  min = 0,
  max,
  step = 1,
  onChange,
  ariaLabel,
  tone = "rose",
  disabled = false,
}: {
  value: number;
  min?: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  tone?: "rose" | "ink";
  disabled?: boolean;
}) {
  const safeMax = Math.max(max, min + 1);
  const clamped = Math.min(Math.max(value, min), safeMax);
  const fill = ((clamped - min) / (safeMax - min)) * 100;

  return (
    <input
      type="range"
      className={`kv-range ${tone === "ink" ? "kv-range--ink" : "kv-range--rose"}`}
      style={{ "--kv-fill": `${fill}%` } as CSSProperties}
      min={min}
      max={safeMax}
      step={step}
      value={clamped}
      onChange={(event) => onChange(Number(event.target.value))}
      aria-label={ariaLabel}
      disabled={disabled}
    />
  );
}
