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
  currency,
  maxVotes,
}: {
  projection: Projection;
  currency: Currency;
  maxVotes: number;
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
  const freeNote =
    extraVotes > 0 && projection.extraCostUsd === 0
      ? " Your saved free votes cover it."
      : "";
  const pointsFromTie = Math.abs(50 - projection.confidence).toFixed(1);

  let title = "You are ahead";
  let message = "";

  if (projection.status === "behind") {
    if (projection.requiredVotes === null) {
      title = "Structurally behind";
      message = `Even the maximum plan does not reach a tie on ${projection.show.name}. This matchup is unfavorable; consider another show.`;
    } else if (!canReachWithMax) {
      title = "Out of reach even at max budget";
      message = `Reaching a tie needs ~${formatNumber(extraVotes)} more votes${cost}. Even the maximum budget falls short, so votes alone may not flip this matchup.`;
    } else {
      title = "Rival is ahead on fandom strength";
      message = `You are ${pointsFromTie} points below a tie. Add ~${formatNumber(extraVotes)} more votes${cost} to reach it.${freeNote}`;
    }
  } else if (projection.status === "close") {
    title = "No clear favorite";
    if (extraVotes > 0 && canReachWithMax) {
      message = `Your confidence is ${projection.confidence.toFixed(1)} / 100, within 5 points of a tie (45–55). Add ~${formatNumber(extraVotes)} more votes${cost} to move above it.${freeNote}`;
    } else if (extraVotes > 0) {
      message = `Your confidence is ${projection.confidence.toFixed(1)} / 100, within 5 points of a tie (45–55). Reaching 50 would need ~${formatNumber(extraVotes)} more votes${cost}, beyond the maximum budget. The indices matter more than votes here.`;
    } else {
      message = `Your confidence is ${projection.confidence.toFixed(1)} / 100, within 5 points of a tie (45–55). Small changes in indices or votes can move it either way.`;
    }
  } else {
    title = "You are ahead on fandom strength";
    message = `Your projected share is ${projection.confidence.toFixed(1)} / 100, ${Math.abs(projection.gap).toFixed(1)} points above the rival. Extra votes have diminishing returns; protect the lead.`;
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
