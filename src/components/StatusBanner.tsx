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
}: {
  projection: Projection;
  currency: Currency;
}) {
  const meta = STATUS_META[projection.status];
  const Icon = ICONS[projection.status];
  const extraVotes =
    projection.extraVotes > 0
      ? Math.max(100, Math.round(projection.extraVotes / 100) * 100)
      : 0;

  let title = "Invest in this show";
  let message = "";

  if (projection.status === "blocked") {
    title = "Skip this show";
    message = `Save your budget for next week — the competitor has an insurmountable digital lead on ${projection.show.name}.`;
  } else if (projection.status === "push") {
    title = "Close the gap";
    if (projection.requiredVotes === null) {
      message = `A full vote push may still not flip ${projection.show.name}. The rival's lead is structural — reallocating to a stronger show is the higher-ROI move.`;
    } else if (extraVotes > 0) {
      message = `Add ~${formatNumber(extraVotes)} votes (${formatMoney(
        projection.extraCostUsd,
        currency,
      )}) beyond this plan to take 1st on ${projection.show.name}.`;
    } else {
      message = `You are projected 1st on ${projection.show.name}. Hold your lead and avoid overspending on extra votes.`;
    }
  } else {
    title = "Invest in this show";
    message = `Optimal impact for your budget. Your current plan clears the rival by ${Math.abs(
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
