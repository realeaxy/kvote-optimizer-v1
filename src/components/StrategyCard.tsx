"use client";

import { forwardRef } from "react";
import type { ShowRecommendation } from "@/lib/types";
import { formatCompact, formatNumber, formatSigned } from "@/lib/format";
import { Monogram } from "./Monogram";

const DARK_BADGES = {
  behind: "border-[#C98F95]/35 bg-[#C98F95]/10 text-[#E3B6B6]",
  close: "border-[#D7B57C]/35 bg-[#D7B57C]/10 text-[#E3C99B]",
  ahead: "border-[#9DBBA3]/35 bg-[#9DBBA3]/10 text-[#BCD3C0]",
} as const;

const DARK_LABELS = {
  behind: "Rival ahead",
  close: "Too close",
  ahead: "You ahead",
} as const;

export const StrategyCard = forwardRef<
  HTMLDivElement,
  {
    groupName: string;
    targetName: string;
    cutoffName: string;
    best: ShowRecommendation;
    selected: ShowRecommendation;
    skips: ShowRecommendation[];
  }
>(function StrategyCard(
  { groupName, targetName, cutoffName, best, selected, skips },
  ref,
) {
  const stepProjection = best.eligible ? best.projection : best.cutoff;
  const status = stepProjection.status;
  const stepLabel = best.eligible ? "Target confidence" : "Cutoff confidence";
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
          Target show
        </p>
        <div className="mt-2 flex items-center gap-3">
          <Monogram name={groupName} size="lg" tone="rose" />
          <h2 className="min-w-0 truncate text-[30px] font-semibold leading-none tracking-[-0.03em]">
            {groupName}
          </h2>
        </div>
        <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-[#F8F5F2]/40">
          vs {targetName}
        </p>

        <div className="mt-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              {stepLabel}
            </p>
            <p className="mt-1.5 text-[52px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[#E8C5C5]">
              {stepProjection.confidence.toFixed(0)}
              <span className="ml-0.5 text-[20px] text-[#E8C5C5]/50">/100</span>
            </p>
          </div>
          <span
            className={`mb-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] ${DARK_BADGES[status]}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {DARK_LABELS[status]}
          </span>
        </div>
        <p className="mt-2 text-[8.5px] uppercase tracking-[0.16em] text-[#F8F5F2]/40">
          Fandom {stepProjection.fandomConfidence.toFixed(0)} · Plan{" "}
          {formatSigned(stepProjection.planDelta)}
        </p>
        <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-[#F8F5F2]/35">
          Cutoff {best.cutoff.confidence.toFixed(0)} · Target{" "}
          {best.projection.confidence.toFixed(0)}
        </p>
      </div>

      <div className="my-7 h-px bg-[#F8F5F2]/10" />

      <div className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              Step 1 · Cutoff
            </p>
            <p className="mt-1 text-[13px] font-semibold leading-snug">
              {cutoffName}
            </p>
            <p className="text-[9.5px] text-[#F8F5F2]/40">
              Last eligible slot
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] font-semibold tabular-nums">
              {best.cutoff.confidence.toFixed(0)}/100
            </p>
            <p
              className={`text-[9.5px] uppercase tracking-[0.12em] ${
                best.eligible ? "text-[#BCD3C0]" : "text-[#E3C99B]"
              }`}
            >
              {best.eligible ? "passed" : "next"}
            </p>
          </div>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              Step 2 · Target
            </p>
            <p className="mt-1 text-[14px] font-semibold leading-snug">
              {best.show.name}
            </p>
            <p className="text-[9.5px] text-[#F8F5F2]/40">
              vs {targetName}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] font-semibold tabular-nums">
              {best.projection.confidence.toFixed(0)}/100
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
                {selected.projection.confidence.toFixed(0)}/100
              </p>
              <p className="text-[9.5px] tabular-nums text-[#F8F5F2]/35">
                {selected.eligible
                  ? "cutoff passed"
                  : `cutoff ${selected.cutoff.confidence.toFixed(0)}`}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#F8F5F2]/35">
              {skips.length > 0 ? "Hard cutoff" : "Cutoff note"}
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-[#F8F5F2]/75">
              {skips.length > 0
                ? skips.map((item) => item.show.short).join(" · ")
                : "Every entered show can pass its cutoff"}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] font-semibold tabular-nums text-[#F8F5F2]/60">
              {skips.length > 0
                ? skips
                    .map((item) => `${item.cutoff.confidence.toFixed(0)}`)
                    .join(" · ")
                : "—"}
            </p>
            <p className="text-[9.5px] uppercase tracking-[0.12em] text-[#F8F5F2]/40">
              {skips.length > 0 ? "cutoff" : "hold"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#F8F5F2]/10 pt-4">
        <div>
          <p className="text-[8px] uppercase tracking-[0.18em] text-[#F8F5F2]/35">
            Best target plan
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold tabular-nums text-[#F8F5F2]/80">
            {formatNumber(best.votes)} planned votes
          </p>
        </div>
        <p className="text-[9px] uppercase tracking-[0.18em] text-[#F8F5F2]/35">
          K-Vote Optimizer
        </p>
      </div>
    </div>
  );
});
