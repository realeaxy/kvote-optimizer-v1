"use client";

import type { Projection } from "@/lib/types";
import { formatSigned } from "@/lib/format";
import { Card, Eyebrow, StatusBadge } from "./ui";

export function ConfidenceHero({
  projection,
  groupName,
  rivalName,
}: {
  projection: Projection;
  groupName: string;
  rivalName: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Eyebrow>Confidence</Eyebrow>
          <p className="mt-2 flex items-end gap-1.5">
            <span className="text-[54px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
              {projection.confidence.toFixed(1)}
            </span>
            <span className="pb-1.5 text-[15px] font-medium text-muted">
              / 100
            </span>
          </p>
        </div>
        <StatusBadge status={projection.status} className="mt-1" />
      </div>

      <p className="mt-2 truncate text-[11.5px] text-muted">
        {groupName} vs {rivalName} · {projection.show.name} ·{" "}
        {projection.votes.toLocaleString("en-US")} planned votes
      </p>

      <div className="mt-6">
        <div className="relative h-2 rounded-full bg-cream">
          <div
            className="h-full rounded-full bg-rose transition-[width] duration-300 ease-out"
            style={{
              width: `${Math.min(100, Math.max(0, projection.scoreYou))}%`,
            }}
          />
          <div
            className="absolute -top-1 left-1/2 h-4 w-[2px] -translate-x-1/2 rounded-full bg-ink/45"
            aria-hidden="true"
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
          <span>0</span>
          <span>50 = level</span>
          <span>100</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4 text-center">
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Your share
          </p>
          <p className="mt-1 text-[15px] font-semibold tabular-nums">
            {projection.scoreYou.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            vs rival
          </p>
          <p
            className={`mt-1 text-[15px] font-semibold tabular-nums ${
              projection.gap >= 0 ? "text-sage" : "text-danger"
            }`}
          >
            {formatSigned(projection.gap)}
          </p>
        </div>
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Rival share
          </p>
          <p className="mt-1 text-[15px] font-semibold tabular-nums">
            {projection.scoreRival.toFixed(1)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        Projected weighted score share from the fandom indices and your planned
        votes. 50 is level. This is a confidence score, not a win probability.
      </p>
    </Card>
  );
}
