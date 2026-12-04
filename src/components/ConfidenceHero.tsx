"use client";

import type { Projection } from "@/lib/types";
import { formatSigned } from "@/lib/format";
import { Card, Eyebrow, StatusBadge } from "./ui";

export function ConfidenceHero({
  projection,
  targetProjection,
  cutoffProjection,
  eligible,
  groupName,
  targetName,
  cutoffName,
  slots,
  simple = false,
}: {
  projection: Projection;
  targetProjection: Projection;
  cutoffProjection: Projection;
  eligible: boolean;
  groupName: string;
  targetName: string;
  cutoffName: string;
  slots: number;
  simple?: boolean;
}) {
  const planMarker = Math.min(100, Math.max(0, projection.confidence));
  const fandomMarker = Math.min(100, Math.max(0, projection.fandomConfidence));
  const cutoffPassed = cutoffProjection.confidence >= 50;
  const stepName = simple
    ? targetName
    : eligible
      ? targetName
      : cutoffName;
  const stepLabel = simple
    ? "Matchup score"
    : eligible
      ? "Step 2 · Beat the target"
      : "Step 1 · Pass the cutoff";

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Eyebrow>{stepLabel}</Eyebrow>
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
        {groupName} vs {stepName} · {projection.show.name} ·{" "}
        {projection.votes.toLocaleString("en-US")} planned votes
      </p>
      <p className="mt-1 text-[10px] tabular-nums text-muted">
        {formatSigned(projection.gap)} weighted points vs {stepName}
      </p>

      {!simple && (
        <div className="mt-4 space-y-2">
          <div className="rounded-xl border border-line bg-cream/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Step 1 · Cutoff
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold">
                  vs {cutoffName}
                </p>
                <p className="text-[9px] text-muted">
                  Last eligible slot: #{slots}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[14px] font-semibold tabular-nums">
                  {cutoffProjection.confidence.toFixed(1)}
                </p>
                <span
                  className={`text-[8.5px] font-semibold uppercase tracking-[0.12em] ${
                    cutoffPassed ? "text-sage" : "text-amber"
                  }`}
                >
                  {cutoffPassed ? "Passed" : "Next"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-cream/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Step 2 · Target
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold">
                  vs {targetName}
                </p>
                <p className="text-[9px] text-muted">
                  {eligible ? "Cutoff passed" : "Unlocks after the cutoff"}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[14px] font-semibold tabular-nums">
                  {targetProjection.confidence.toFixed(1)}
                </p>
                <span
                  className={`text-[8.5px] font-semibold uppercase tracking-[0.12em] ${
                    eligible ? "text-sage" : "text-muted"
                  }`}
                >
                  {eligible ? "Next" : "Locked"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5">
        <div className="relative h-2 rounded-full bg-cream">
          <div
            className="h-full rounded-full bg-rose transition-[width] duration-300 ease-out"
            style={{ width: `${planMarker}%` }}
          />
          <div
            className="absolute -top-1 left-1/2 h-4 w-[2px] -translate-x-1/2 rounded-full bg-ink/25"
            aria-hidden="true"
          />
          <div
            className="absolute -top-1 h-4 w-[2px] rounded-full bg-ink transition-[left] duration-300 ease-out"
            style={{ left: `${fandomMarker}%` }}
            title={`Fandom only: ${projection.fandomConfidence.toFixed(1)}`}
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
          <span>0</span>
          <span>50 = tied</span>
          <span>100</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-[9.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-[2px] rounded-full bg-ink" />
            Fandom only {projection.fandomConfidence.toFixed(1)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose" />
            With plan {projection.confidence.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-line border-t border-line pt-4 text-center">
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Fandom only
          </p>
          <p className="mt-1 text-[15px] font-semibold tabular-nums">
            {projection.fandomConfidence.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            Plan impact
          </p>
          <p
            className={`mt-1 text-[15px] font-semibold tabular-nums ${
              projection.planDelta >= 0 ? "text-sage" : "text-danger"
            }`}
          >
            {formatSigned(projection.planDelta)}
          </p>
        </div>
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted">
            With plan
          </p>
          <p className="mt-1 text-[15px] font-semibold tabular-nums">
            {projection.confidence.toFixed(1)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        The dark marker is fandom only, before your planned votes. The filled
        bar and the big number include them. 50 is a tie. This is a matchup
        score, not a win probability.
      </p>
    </Card>
  );
}
