"use client";

import type { CategoryKey, ShowId, ShowRecommendation } from "@/lib/types";
import { CATEGORY_LABELS, PLATFORMS } from "@/lib/data";
import { STATUS_META } from "@/lib/status";
import { Card, Eyebrow } from "./ui";

export function ShowSelector({
  recommendations,
  selectedId,
  onSelect,
}: {
  recommendations: ShowRecommendation[];
  selectedId: ShowId;
  onSelect: (id: ShowId) => void;
}) {
  const active =
    recommendations.find((item) => item.show.id === selectedId) ??
    recommendations[0];
  const weights = Object.entries(active.show.weights) as [
    CategoryKey,
    number,
  ][];
  const walletNames =
    active.show.wallets.map((id) => PLATFORMS[id].name).join(" + ") ||
    "No wallet";

  return (
    <section aria-label="Target show">
      <div className="mb-2.5 flex items-end justify-between">
        <div>
          <Eyebrow>Target show</Eyebrow>
          <p className="mt-1 text-[12px] text-muted">
            Status reflects your current plan
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
          6 shows
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Music shows"
        className="grid auto-rows-fr grid-cols-3 gap-1.5 md:grid-cols-6"
      >
        {recommendations.map(({ show, projection }) => {
          const isActive = show.id === selectedId;
          const dot = STATUS_META[projection.status].dot;
          return (
            <button
              key={show.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(show.id)}
              className={`flex h-full min-h-[68px] flex-col justify-between rounded-2xl border px-2.5 py-2.5 text-left transition-all duration-200 ${
                isActive
                  ? "border-ink bg-ink text-white shadow-[0_8px_24px_-16px_rgba(37,35,35,0.8)]"
                  : "border-line bg-surface text-ink hover:border-ink/20"
              }`}
            >
              <span className="flex items-start gap-1.5">
                <span
                  className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
                />
                <span className="text-[11px] font-semibold leading-tight tracking-tight">
                  {show.short}
                </span>
              </span>
              <span
                className={`mt-2 block text-[10px] tabular-nums ${
                  isActive ? "text-white/60" : "text-muted"
                }`}
              >
                {projection.winProbability.toFixed(0)}% win
              </span>
            </button>
          );
        })}
      </div>

      <Card className="mt-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] font-semibold">Official scoring weights</p>
          <p className="text-[10.5px] text-muted">
            {active.show.name} · {walletNames}
          </p>
        </div>

        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full">
          {weights.map(([key, weight], index) => (
            <span
              key={key}
              className="h-full bg-rose"
              style={{
                width: `${weight}%`,
                opacity: Math.max(0.3, 1 - index * 0.14),
              }}
            />
          ))}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-2 md:grid-cols-6">
          {weights.map(([key, weight]) => (
            <div
              key={key}
              className="flex items-baseline justify-between gap-1"
            >
              <span className="truncate text-[10.5px] text-muted">
                {CATEGORY_LABELS[key]}
              </span>
              <span className="text-[11px] font-semibold tabular-nums">
                {weight}%
              </span>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}
