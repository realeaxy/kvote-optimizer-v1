"use client";

import { AlertTriangle, ShieldAlert, TrendingUp } from "lucide-react";
import type { Currency, Projection } from "@/lib/types";
import { STATUS_META } from "@/lib/status";
import { formatMoney, formatNumber } from "@/lib/format";

const ICONS = {
  behind: ShieldAlert,
  close: AlertTriangle,
  ahead: TrendingUp,
};

export function StatusBanner({
  projection,
  targetProjection,
  cutoffProjection,
  eligible,
  currency,
  maxVotes,
  targetName,
  cutoffName,
  slots,
  simple = false,
}: {
  projection: Projection;
  targetProjection: Projection;
  cutoffProjection: Projection;
  eligible: boolean;
  currency: Currency;
  maxVotes: number;
  targetName: string;
  cutoffName: string;
  slots: number;
  simple?: boolean;
}) {
  const meta = STATUS_META[projection.status];
  const Icon = ICONS[projection.status];
  const extraVotes =
    projection.extraVotes > 0
      ? Math.ceil(projection.extraVotes / 100) * 100
      : 0;
  const headroomToMax = Math.max(0, maxVotes - projection.votes);
  const canReachWithMax = extraVotes > 0 && extraVotes <= headroomToMax;
  const cost =
    projection.extraCostUsd > 0
      ? ` (~${formatMoney(projection.extraCostUsd, currency)} paid)`
      : "";
  const scoreGap = Math.abs(projection.gap).toFixed(1);

  const stepLabel = simple
    ? "Your matchup"
    : eligible
      ? "Step 2 · Target"
      : "Step 1 · Cutoff";
  const stepRivalName = simple
    ? targetName
    : eligible
      ? targetName
      : cutoffName;

  let title = "You are ahead";
  let message = "";

  if (simple) {
    if (projection.status === "behind") {
      if (projection.requiredVotes === null) {
        title = "Out of reach on this show";
        message = `Even the full budget does not close the ${scoreGap}-point gap to ${targetName}. Try another show.`;
      } else if (!canReachWithMax) {
        title = "Needs more budget than you have";
        message = `You are ${scoreGap} points behind ${targetName}. A tie needs ~${formatNumber(extraVotes)} more votes${cost}; reallocate from another show or raise the monthly budget.`;
      } else {
        title = "Your rival is ahead";
        message = `You are ${scoreGap} points behind ${targetName}. Add ~${formatNumber(extraVotes)} more votes${cost} to reach a tie. The budget button below covers it.`;
      }
    } else if (projection.status === "close") {
      title = "Too close to call";
      if (extraVotes > 0 && canReachWithMax) {
        message = `You are ${scoreGap} points from ${targetName}, within 5 points of a tie. Add ~${formatNumber(extraVotes)} more votes${cost} to move above 50.`;
      } else if (extraVotes > 0) {
        message = `You are ${scoreGap} points from ${targetName}. Reaching 50 needs ~${formatNumber(extraVotes)} more votes${cost}, beyond the remaining budget.`;
      } else {
        message = `You are within 5 points of a tie. A small buffer helps; the exact ranking is still uncertain.`;
      }
    } else {
      title = "You are ahead";
      message = `You are ${scoreGap} points ahead of ${targetName}. Extra votes have diminishing returns here; protect the lead or spread the budget to another show.`;
    }
  } else if (projection.status === "behind") {
    if (projection.requiredVotes === null) {
      title = eligible
        ? "Eligible, but target out of reach"
        : "Structurally behind";
      message = eligible
        ? `You pass the cutoff, but even the maximum plan does not close the ${scoreGap}-point gap to ${targetName} on ${projection.show.name}. Consider another show.`
        : `Even the maximum plan does not close the ${scoreGap}-point gap to the cutoff on ${projection.show.name}. This matchup is unfavorable; consider another show.`;
    } else if (!canReachWithMax) {
      title = eligible
        ? "Eligible, but target needs more budget"
        : "Out of reach with the remaining budget";
      message = `You are ${scoreGap} points behind ${stepRivalName}. Reaching a tie needs ~${formatNumber(extraVotes)} more votes${cost}. Even giving this show all remaining budget falls short; reallocate from other shows or raise the monthly budget.`;
    } else {
      title = eligible ? "Target is ahead" : "Cutoff is ahead";
      message = `You are ${scoreGap} points behind ${stepRivalName}. Add ~${formatNumber(extraVotes)} more votes${cost} to reach a tie. Increase this show's allocation or raise the monthly budget.`;
    }
  } else if (projection.status === "close") {
    title = eligible
      ? "Eligible — target is too close"
      : "Cutoff is within reach";
    if (extraVotes > 0 && canReachWithMax) {
      message = `You are ${scoreGap} points from ${stepRivalName}, within 5 points of a tie (45–55). Add ~${formatNumber(extraVotes)} more votes${cost} to move above it. Increase this show's allocation or raise the monthly budget.`;
    } else if (extraVotes > 0) {
      message = `You are ${scoreGap} points from ${stepRivalName}, within 5 points of a tie (45–55). Reaching 50 would need ~${formatNumber(extraVotes)} more votes${cost}, beyond all remaining budget. Reallocate from other shows or raise the monthly budget.`;
    } else {
      message = `Your matchup score is ${projection.confidence.toFixed(1)} / 100, within 5 points of a tie (45–55). Small changes in indices or votes can move it either way.`;
    }
  } else {
    title = eligible ? "You are ahead of the target" : "Cutoff passed";
    message = eligible
      ? `You are ${scoreGap} points ahead of ${stepRivalName}. Extra votes have diminishing returns; protect the lead.`
      : `You are ${scoreGap} points ahead of the cutoff rival. The next step is the target; extra votes now improve both steps.`;
  }

  const otherLine = simple
    ? ""
    : eligible
      ? `Cutoff passed vs ${cutoffName} (${cutoffProjection.confidence.toFixed(1)} / 100).`
      : `Then the target is ${targetName} (${targetProjection.confidence.toFixed(1)} / 100).`;

  return (
    <div role="status" className={`rounded-2xl border p-4 ${meta.banner}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/70">
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em]">
              {stepLabel}
            </span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] opacity-70">
              {projection.show.name}
            </span>
            <span className="h-1 w-1 rounded-full bg-current opacity-40" />
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] opacity-70">
              vs {stepRivalName}
            </span>
          </div>
          <p className="mt-1 text-[15px] font-semibold leading-snug text-ink">
            {title}
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed opacity-90">
            {message}
          </p>
          {!simple && (
            <p className="mt-1 text-[10.5px] leading-relaxed opacity-70">
              {otherLine} Cutoff slot: #{slots}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
