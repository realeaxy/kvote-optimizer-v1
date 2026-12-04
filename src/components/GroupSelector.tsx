"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Check, ChevronDown, PenLine } from "lucide-react";
import { PRESET_GROUPS } from "@/lib/data";
import { Monogram } from "./Monogram";

export function GroupSelector({
  value,
  onChange,
  label = "Your group",
  ariaLabel = "Select your group",
}: {
  value: { key: string; name: string };
  onChange: (key: string, name: string) => void;
  label?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [customMode, setCustomMode] = useState(value.key === "custom");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const displayName = value.name.trim() || "Custom group";
  const customLabel = /rival|opponent|beat/i.test(label)
    ? "Custom rival"
    : "Custom group";

  useEffect(() => {
    setCustomMode(value.key === "custom");
  }, [value.key]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function selectPreset(id: string, name: string) {
    onChange(id, name);
    setCustomMode(false);
    setOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 text-left shadow-[0_1px_2px_rgba(37,35,35,0.03)] transition hover:border-ink/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose/30"
      >
        <Monogram name={displayName} size="md" tone="ink" />
        <span className="min-w-0 flex-1">
          <span className="block text-[8.5px] font-semibold uppercase tracking-[0.18em] text-muted">
            {label}
          </span>
          <span className="mt-0.5 flex items-baseline gap-1.5">
            <span className="truncate text-[13px] font-semibold tracking-tight">
              {displayName}
            </span>
            <span className="shrink-0 text-[9px] text-muted">
              {value.key === "custom" ? "Custom" : "Dec 2026"}
            </span>
          </span>
        </span>
        <ChevronDown
          size={15}
          strokeWidth={1.8}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_28px_70px_-30px_rgba(37,35,35,0.45)] md:left-auto md:right-0 md:w-[380px]"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div>
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-muted">
                December 2026
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold">
                <CalendarDays
                  size={12}
                  strokeWidth={1.8}
                  className="text-muted"
                  aria-hidden="true"
                />
                Music show roster
              </p>
            </div>
            <span className="rounded-full border border-line bg-cream px-2 py-1 text-[9px] font-semibold tabular-nums text-muted">
              {PRESET_GROUPS.length} artists
            </span>
          </div>

          <div className="kv-scroll max-h-[340px] overflow-y-auto p-2">
            <div className="grid grid-cols-2 gap-1">
              {PRESET_GROUPS.map((group) => {
                const active = value.key === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => selectPreset(group.id, group.name)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition ${
                      active
                        ? "border-rose/30 bg-powder/25"
                        : "border-transparent hover:border-line hover:bg-cream"
                    }`}
                  >
                    <Monogram
                      name={group.name}
                      size="sm"
                      tone={active ? "rose" : "outline"}
                    />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">
                      {group.name}
                    </span>
                    {active && (
                      <Check
                        size={12}
                        strokeWidth={2}
                        className="shrink-0 text-rose"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-line p-2">
            {customMode ? (
              <div className="rounded-xl bg-cream/80 p-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-muted">
                    {customLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="text-[9px] font-semibold uppercase tracking-[0.12em] text-rose transition hover:text-ink"
                  >
                    Done
                  </button>
                </div>
                <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5">
                  <PenLine
                    size={13}
                    strokeWidth={1.8}
                    className="shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    value={value.name}
                    onFocus={(event) => event.target.select()}
                    onChange={(event) => onChange("custom", event.target.value)}
                    maxLength={28}
                    placeholder="Type an artist name"
                    aria-label="Custom group name"
                    className="h-10 w-full bg-transparent text-[16px] font-medium outline-none placeholder:text-muted/60"
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCustomMode(true);
                  onChange("custom", value.name);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition hover:bg-cream"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border border-dashed border-muted/40 bg-cream text-muted">
                  <PenLine size={13} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-semibold">
                    {customLabel}
                  </span>
                  <span className="block text-[9.5px] text-muted">
                    Use any other artist name
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
