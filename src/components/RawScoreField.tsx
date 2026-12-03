"use client";

export function RawScoreField({
  value,
  onChange,
  ariaLabel,
}: {
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
}) {
  const rawValue = Math.round(value * 100);

  return (
    <div className="relative shrink-0">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={10_000}
        step={10}
        value={rawValue}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!Number.isFinite(next)) {
            onChange(0);
            return;
          }
          onChange(Math.min(100, Math.max(0, next / 100)));
        }}
        onWheel={(event) => event.currentTarget.blur()}
        aria-label={ariaLabel}
        title="Raw score out of 10,000"
        className="h-8 w-[80px] rounded-lg border border-line bg-cream/70 pl-2 pr-7 text-right text-[11px] font-semibold tabular-nums outline-none transition focus:border-rose/60 focus:bg-surface"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-medium uppercase tracking-[0.08em] text-muted"
      >
        pts
      </span>
    </div>
  );
}
