"use client";

import { forwardRef } from "react";
import type { ShowRecommendation } from "@/lib/types";
import { formatCompact, formatNumber } from "@/lib/format";
import { Monogram } from "./Monogram";

const DARK_BADGES = {
  blocked: "border-[#C98F95]/35 bg-[#C98F95]/10 text-[#E3B6B6]",
  push: "border-[#D7B57C]/35 bg-[#D7B57C]/10 text-[#E3C99B]",
  invest: "border-[#9DBBA3]/35 bg-[#9DBBA3]/10 text-[#BCD3C0]",
} as const;

const DARK_LABELS = {
  blocked: "Blocked",
  push: "Push needed",
  invest: "Invest",
} as const;

export const StrategyCard = forwardRef<
  HTMLDivElement,
  {
    groupName: string;
    best: ShowRecommendation;
    selected: ShowRecommendation;
    skips: ShowRecommendation[];
  }
>(function StrategyCard({ groupName, best, selected, skips }, ref) {
  const status = best.projection.status;
  const bestLabel =
    status === "invest"
      ? "Invest in"
      : status === "push"
        ? "Best target"
        : "Least-bad target";
  const isDifferentPick = selected.show.id !== best.show.id;

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden rounded-[28px] border border-[#3A3737] bg-[#252323] p-7 text-[#F8F5F2] shadow-[0_30px_70px_-45px_rgba(37,35,35,0.9)]"
    >
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#F8F5F2]/70">
          K-Vote Optimizer
        </span>
        <span className="flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.18em] text-[#F8F5F2]/35">
          <span className="h-1 w-1 rounded-full bg-[#C98F95]" />
          V1 strategy
        </span>
      </div>

      <div className="mt-9">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
          Target group
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Monogram name={groupName} size="lg" tone="rose" />
          <h2 className="min-w-0 truncate text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {groupName}
          </h2>
        </div>

        <div className="mt-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              Best target probability
            </p>
            <p className="mt-1.5 text-[52px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#E8C5C5]">
              {best.projection.winProbability.toFixed(0)}
              <span className="ml-0.5 text-[22px] text-[#E8C5C5]/60">%</span>
            </p>
          </div>
          <span
            className={`mb-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] ${DARK_BADGES[status]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {DARK_LABELS[status]}
          </span>
        </div>
      </div>

      <div className="my-7 h-px bg-[#F8F5F2]/10" />

      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              {bestLabel}
            </p>
            <p className="mt-1 text-[14px] font-semibold leading-snug">
              {best.show.name}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] font-semibold tabular-nums">
              {best.projection.winProbability.toFixed(0)}%
            </p>
            <p className="text-[9.5px] tabular-nums text-[#F8F5F2]/40">
              {formatCompact(best.votes)} votes
            </p>
          </div>
        </div>

        {isDifferentPick && (
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
                Current pick
              </p>
              <p className="mt-1 text-[12.5px] leading-snug text-[#F8F5F2]/60">
                {selected.show.short}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[12px] font-semibold tabular-nums text-[#F8F5F2]/60">
                {selected.projection.winProbability.toFixed(0)}%
              </p>
              <p className="text-[9.5px] tabular-nums text-[#F8F5F2]/35">
                {formatCompact(selected.votes)} votes
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              {skips.length > 0 ? "Save budget" : "Budget note"}
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-[#F8F5F2]/75">
              {skips.length > 0
                ? skips.map((item) => item.show.short).join(" · ")
                : "No clear skip this cycle"}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] font-semibold tabular-nums text-[#F8F5F2]/60">
              {skips.length > 0
                ? skips
                    .map(
                      (item) => `${item.projection.winProbability.toFixed(0)}%`,
                    )
                    .join(" · ")
                : "—"}
            </p>
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-[#F8F5F2]/40">
              {skips.length > 0 ? "skip" : "hold"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#F8F5F2]/10 pt-4">
        <div>
          <p className="text-[8px] uppercase tracking-[0.18em] text-[#F8F5F2]/35">
            Best target drop
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold tabular-nums text-[#F8F5F2]/80">
            {formatNumber(best.votes)} votes
          </p>
        </div>
        <p className="text-[9px] uppercase tracking-[0.18em] text-[#F8F5F2]/35">
          K-Vote Optimizer
        </p>
      </div>
    </div>
  );
});
