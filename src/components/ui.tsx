import type { ReactNode } from "react";
import type { DataStatus, Status } from "@/lib/types";
import { STATUS_META } from "@/lib/status";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(37,35,35,0.03),0_12px_32px_-28px_rgba(37,35,35,0.35)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Eyebrow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-[10px] font-semibold uppercase tracking-[0.18em] text-muted ${className}`}
    >
      {children}
    </p>
  );
}

export function StatusBadge({
  status,
  className = "",
}: {
  status: Status;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] ${meta.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function Segmented({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex rounded-full border border-line bg-cream p-1"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
            value === option.value
              ? "bg-surface text-ink shadow-[0_1px_3px_rgba(37,35,35,0.12)]"
              : "text-muted hover:text-ink"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <div className={`h-px w-full bg-line ${className}`} />;
}

export function DataBadge({
  status,
  updatedAt = null,
  className = "",
}: {
  status: DataStatus;
  updatedAt?: string | null;
  className?: string;
}) {
  const verified = status === "verified";
  let date = "";
  if (verified && updatedAt) {
    const parsed = new Date(updatedAt);
    if (!Number.isNaN(parsed.getTime())) {
      date = parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] ${
        verified
          ? "border-sage/20 bg-sage-soft text-sage"
          : "border-amber/20 bg-amber-soft text-amber"
      } ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          verified ? "bg-sage" : "bg-amber"
        }`}
      />
      {verified ? (date ? `Verified · ${date}` : "Verified data") : "Sample data"}
    </span>
  );
}
