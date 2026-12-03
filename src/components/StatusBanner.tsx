"use client";

import { AlertTriangle, ShieldAlert, TrendingUp } from "lucide-react";
import type { Currency, Projection } from "@/lib/types";
import { STATUS_META } from "@/lib/status";
import { formatMoney, formatNumber } from "@/lib/format";

const ICONS = {
  blocked: ShieldAlert,
  push: AlertTriangle,
  invest: TrendingUp,
};

export function StatusBanner({
  projection,
  currency,
  available,
  freeVotes,
}: {
  projection: Projection;
  currency: Currency;
  available: number;
  freeVotes: number;
}) {
  const meta = STATUS_META[projection.status];
  const Icon = ICONS[projection.status];
  const extraVotes =
    projection.extraVotes > 0
      ? Math.ceil(projection.extraVotes / 100) * 100
      : 0;
  const headroom = Math.max(0, available - projection.votes);
  const unusedFreeVotes = Math.max(0, freeVotes - projection.votes);
  const paidExtraVotes = Math.max(0, extraVotes - unusedFreeVotes);
  const extraCostUsd = paidExtraVotes / projection.show.paidVotesPerUsd;
  const canCoverWithPlan = extraVotes > 0 && extraVotes <= headroom;

  let title = "Invest in this show";
  let message = "";

  if (projection.status === "blocked") {
    title = "No realistic path with this plan";
    message = `The rival's structural lead on ${projection.show.name} leaves little room for your current drop. Save your budget for a stronger show, or check the strategy card for the least-bad target.`;
  } else if (projection.status === "push") {
    if (projection.requiredVotes === null) {
      title = "A full push may not be enough";
      message = `Even a maximum vote drop may not flip ${projection.show.name}. If another show is above the push threshold, reallocating there is the higher-ROI move.`;
    } else if (Math.abs(projection.gap) <= 0.05) {
      title = "Neck and neck";
      message = `Your plan is level with the rival on ${projection.show.name}. A small vote push would break the tie.`;
    } else if (projection.gap > 0) {
      title = "Protect your lead";
      message = `You are projected 1st on ${projection.show.name}. Hold your lead and avoid overspending on extra votes.`;
    } else if (!canCoverWithPlan) {
      const cost =
        extraCostUsd > 0
          ? ` (~${formatMoney(extraCostUsd, currency)} paid)`
          : "";
      title = "Out of reach with this budget";
      message = `Taking 1st needs ~${formatNumber(extraVotes)} extra votes${cost}. Your current plan has only ${formatNumber(headroom)} votes of headroom, so raise the budget or pick another show.`;
    } else {
      const cost =
        extraCostUsd > 0
          ? ` (~${formatMoney(extraCostUsd, currency)} paid)`
          : "";
      const freeNote =
        extraCostUsd > 0 ? "" : " Your saved free votes cover it.";
      title = "Close the gap";
      message = `Add ~${formatNumber(extraVotes)} votes${cost} beyond this plan to take 1st on ${projection.show.name}.${freeNote}`;
    }
  } else {
    title = "Invest in this show";
    message = `Strong position for this budget. Your current plan clears the rival by ${Math.abs(
      projection.gap,
    ).toFixed(1)} weighted points.`;
  }

  return (
    <div role="status" className={`rounded-2xl border p-4 ${meta.banner}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/70">
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em]">
              {meta.eyebrow}
            </span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] opacity-70">
              {projection.show.name}
            </span>
          </div>
          <p className="mt-1 text-[15px] font-semibold leading-snug text-ink">
            {title}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed opacity-90">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}
