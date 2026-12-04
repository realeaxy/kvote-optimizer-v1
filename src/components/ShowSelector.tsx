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
            Pass the cutoff, then beat the target
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.14em] text-muted">
          {recommendations.length} shows
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Music shows"
        className="grid auto-rows-fr grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7"
      >
        {recommendations.map(({ show, projection, cutoff, eligible }, index) => {
          const isActive = show.id === selectedId;
          const isLast = index === recommendations.length - 1;
          const dot = eligible ? "bg-sage" : STATUS_META[cutoff.status].dot;
          return (
            <button
              key={show.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelect(show.id)}
              className={`flex h-full min-h-[68px] flex-col justify-between rounded-2xl border px-2.5 py-2.5 text-left transition-all duration-200 ${
                isLast
                  ? "col-span-2 sm:col-span-3 md:col-span-2 xl:col-span-1"
                  : ""
              } ${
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
                {projection.confidence.toFixed(0)} target ·{" "}
                {eligible
                  ? "cutoff ✓"
                  : `cutoff ${cutoff.confidence.toFixed(0)}`}
              </span>
            </button>
          );
        })}
      </div>

      <Card className="mt-3 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-[12px] font-semibold">Scoring weights</p>
          <p className="min-w-0 truncate text-[10.5px] text-muted">
            {active.show.name}
            {active.show.network ? ` · ${active.show.network}` : ""} ·{" "}
            {walletNames}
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

        {active.show.voteNote && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-rose/20 bg-powder/20 px-3 py-2 text-[10.5px] leading-relaxed text-ink/75">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose" />
            {active.show.voteNote}
          </p>
        )}
      </Card>
    </section>
  );
}
