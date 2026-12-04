"use client";

import { useEffect, useState } from "react";
import { Info, SlidersHorizontal, Wallet } from "lucide-react";
import type {
  Currency,
  DataStatus,
  Projection,
  RivalProfile,
  RivalRole,
  ShowId,
  ShowRecommendation,
  StrengthKey,
} from "@/lib/types";
import { PRE_VOTE_CATEGORIES } from "@/lib/data";
import { budgetToVotes, toUsd } from "@/lib/engine";
import { formatLocalMoney, formatMoney, formatNumber, formatSigned } from "@/lib/format";
import { Card, DataBadge, Eyebrow, Segmented } from "./ui";
import { RangeSlider } from "./RangeSlider";
import { RawScoreField } from "./RawScoreField";
import { StatusBanner } from "./StatusBanner";
import { ShowSelector } from "./ShowSelector";
import { ConfidenceHero } from "./ConfidenceHero";
import { GroupSelector } from "./GroupSelector";

const STRENGTH_FIELDS: { key: StrengthKey; label: string; hint: string }[] = [
  { key: "digital", label: "Digital", hint: "CIRCLE Global K-pop" },
  { key: "physical", label: "Physical", hint: "CIRCLE Album" },
  { key: "sns", label: "SNS", hint: "CIRCLE Social" },
  { key: "preVote", label: "Pre-Voting", hint: "Show app pre-vote ranking" },
];

const STEP_OPTIONS = [
  { value: "cutoff", label: "Cutoff" },
  { value: "target", label: "Target" },
];

export function SimulatorTab({
  projection,
  targetProjection,
  cutoffProjection,
  eligible,
  recommendations,
  currency,
  monthlyBudget,
  showSpend,
  remainingBudget,
  paidRate,
  slots,
  groupName,
  groupKey,
  strengths,
  target,
  cutoff,
  onShowChange,
  onShowSpendChange,
  onSlotsChange,
  onStrengthChange,
  onGroupChange,
  onRivalChange,
  onRivalStrengthChange,
  onGoToWallet,
  dataStatus,
  dataUpdatedAt,
  onDataStatusChange,
}: {
  projection: Projection;
  targetProjection: Projection;
  cutoffProjection: Projection;
  eligible: boolean;
  recommendations: ShowRecommendation[];
  currency: Currency;
  monthlyBudget: number;
  showSpend: number;
  remainingBudget: number;
  paidRate: number;
  slots: number;
  groupName: string;
  groupKey: string;
  strengths: Record<StrengthKey, number>;
  target: RivalProfile;
  cutoff: RivalProfile;
  onShowChange: (id: ShowId) => void;
  onShowSpendChange: (value: number) => void;
  onSlotsChange: (value: number) => void;
  onStrengthChange: (
    side: "you" | "rival",
    key: StrengthKey,
    value: number,
  ) => void;
  onGroupChange: (key: string, name: string) => void;
  onRivalChange: (role: RivalRole, key: string, name: string) => void;
  onRivalStrengthChange: (
    role: RivalRole,
    key: StrengthKey,
    value: number,
  ) => void;
  onGoToWallet: () => void;
  dataStatus: DataStatus;
  dataUpdatedAt: string | null;
  onDataStatusChange: (status: DataStatus) => void;
}) {
  const [rivalTab, setRivalTab] = useState<RivalRole>("cutoff");
  const [tableSide, setTableSide] = useState<RivalRole>(
    eligible ? "target" : "cutoff",
  );

  useEffect(() => {
    setTableSide(eligible ? "target" : "cutoff");
  }, [eligible]);

  const show = projection.show;
  const plan = projection.votePlan;
  const activeRival = rivalTab === "cutoff" ? cutoff : target;
  const activeRivalLabel = rivalTab === "cutoff" ? "Cutoff" : "Target";
  const tableProjection =
    tableSide === "cutoff" ? cutoffProjection : targetProjection;
  const tableRival = tableSide === "cutoff" ? cutoff : target;
  const paidSpendUsd = paidRate > 0 ? plan.paid / paidRate : 0;
  const maxShowSpend = showSpend + remainingBudget;
  const maxVotes =
    plan.free + budgetToVotes(toUsd(maxShowSpend, currency), paidRate);
  const allocatedTotal = Math.max(0, monthlyBudget - remainingBudget);
  const allocationPercent =
    monthlyBudget > 0 ? (allocatedTotal / monthlyBudget) * 100 : 0;
  const hasPreVote = PRE_VOTE_CATEGORIES.some(
    (key) => show.weights[key] !== undefined,
  );
  const hasLiveVote = (show.weights.liveVote ?? 0) > 0;
  const strengthFields = STRENGTH_FIELDS.filter(
    (field) => field.key !== "preVote" || hasPreVote,
  );

  return (
    <div className="kv-fade space-y-5">
      <StatusBanner
        projection={projection}
        targetProjection={targetProjection}
        cutoffProjection={cutoffProjection}
        eligible={eligible}
        currency={currency}
        maxVotes={maxVotes}
        targetName={target.name}
        cutoffName={cutoff.name}
        slots={slots}
      />

      <ShowSelector
        recommendations={recommendations}
        selectedId={show.id}
        onSelect={onShowChange}
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12 md:items-start">
        <div className="lg:col-span-7">
          <ConfidenceHero
            projection={projection}
            targetProjection={targetProjection}
            cutoffProjection={cutoffProjection}
            eligible={eligible}
            groupName={groupName}
            targetName={target.name}
            cutoffName={cutoff.name}
            slots={slots}
          />
        </div>

        <div className="lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Your plan</Eyebrow>
                <p className="mt-1.5 text-[30px] font-semibold leading-none tracking-tight tabular-nums">
                  {formatNumber(plan.total)}
                  <span className="ml-1.5 text-[12px] font-medium tracking-normal text-muted">
                    votes
                  </span>
                </p>
              </div>
              <div className="rounded-full border border-line bg-cream px-3 py-1.5 text-right">
                <p className="text-[9px] uppercase tracking-[0.13em] text-muted">
                  Plan impact
                </p>
                <p className="text-[12px] font-semibold tabular-nums">
                  {formatSigned(projection.planDelta)} pts
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-cream/60 px-3 py-2.5">
                <p className="text-[9px] uppercase tracking-[0.13em] text-muted">
                  Monthly budget
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatLocalMoney(monthlyBudget, currency)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-cream/60 px-3 py-2.5">
                <p className="text-[9px] uppercase tracking-[0.13em] text-muted">
                  Paid spend
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatMoney(paidSpendUsd, currency)}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-line bg-cream/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                  Paid budget for this show
                </p>
                <p className="text-[11px] font-semibold tabular-nums">
                  {formatLocalMoney(showSpend, currency)}
                </p>
              </div>
              <div className="mt-2">
                <RangeSlider
                  value={showSpend}
                  min={0}
                  max={maxShowSpend}
                  step={0.01}
                  onChange={onShowSpendChange}
                  ariaLabel={`Paid budget for ${show.short}`}
                  tone="rose"
                />
                <div className="mt-1 flex justify-between text-[9.5px] tabular-nums text-muted">
                  <span>{formatLocalMoney(0, currency)}</span>
                  <span>max {formatLocalMoney(maxShowSpend, currency)}</span>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[9.5px] leading-relaxed text-muted">
                  Monthly cap shared across shows.
                </p>
                <button
                  type="button"
                  onClick={() => onShowSpendChange(maxShowSpend)}
                  disabled={remainingBudget <= 0}
                  className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-1 text-[9.5px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Use remaining
                </button>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-line bg-cream/50 p-3">
              <div className="flex items-center justify-between gap-2 text-[9.5px] text-muted">
                <span>Monthly allocation</span>
                <span className="tabular-nums">
                  {formatLocalMoney(allocatedTotal, currency)} /{" "}
                  {formatLocalMoney(monthlyBudget, currency)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-rose transition-[width] duration-300 ease-out"
                  style={{
                    width: `${Math.min(100, Math.max(0, allocationPercent))}%`,
                  }}
                />
              </div>
              <p className="mt-1 text-[9.5px] text-muted">
                Remaining {formatLocalMoney(remainingBudget, currency)} for other
                shows.
              </p>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-[10px] text-muted">
                ~{formatNumber(paidRate)} votes / $1 · editable in Wallet
              </p>
              <button
                type="button"
                onClick={onGoToWallet}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[10px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                <Wallet size={12} strokeWidth={1.75} aria-hidden="true" />
                Monthly budget
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-line">
              <div className="grid grid-cols-[1fr_44px_44px_52px] gap-1 border-b border-line bg-cream/70 px-3 py-2 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                <span>Votes</span>
                <span className="text-right">Free</span>
                <span className="text-right">Paid</span>
                <span className="text-right">Total</span>
              </div>

              {hasPreVote && (
                <div className="grid grid-cols-[1fr_44px_44px_52px] items-center gap-1 px-3 py-2 text-[10.5px] tabular-nums">
                  <span className="text-muted">Pre-vote</span>
                  <span className="text-right">
                    {formatNumber(plan.preVote.free)}
                  </span>
                  <span className="text-right">
                    {formatNumber(plan.preVote.paid)}
                  </span>
                  <span className="text-right font-semibold">
                    {formatNumber(plan.preVote.total)}
                  </span>
                </div>
              )}

              {hasLiveVote && (
                <div className="grid grid-cols-[1fr_44px_44px_52px] items-center gap-1 px-3 py-2 text-[10.5px] tabular-nums">
                  <span className="text-muted">Live</span>
                  <span className="text-right">
                    {formatNumber(plan.liveVote.free)}
                  </span>
                  <span className="text-right">
                    {formatNumber(plan.liveVote.paid)}
                  </span>
                  <span className="text-right font-semibold">
                    {formatNumber(plan.liveVote.total)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-[1fr_44px_44px_52px] items-center gap-1 border-t border-line bg-cream/50 px-3 py-2 text-[10.5px] font-semibold tabular-nums">
                <span>Total</span>
                <span className="text-right">{formatNumber(plan.free)}</span>
                <span className="text-right">{formatNumber(plan.paid)}</span>
                <span className="text-right">{formatNumber(plan.total)}</span>
              </div>
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Your plan adds{" "}
              <span className="font-semibold text-ink">
                {formatSigned(projection.planDelta)}
              </span>{" "}
              matchup points on the current step. This show uses{" "}
              <span className="font-semibold text-ink">
                {formatLocalMoney(showSpend, currency)}
              </span>{" "}
              of your {formatLocalMoney(monthlyBudget, currency)} monthly budget;{" "}
              {remainingBudget > 0
                ? `${formatLocalMoney(remainingBudget, currency)} is still available for other shows.`
                : "the rest is allocated to other shows."}{" "}
              Extra votes have diminishing returns once a category is already
              dominated.
            </p>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Strength matchup</Eyebrow>
                <p className="mt-1 text-[12px] text-muted">
                  CIRCLE chart indices
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-cream px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                0–10k pts
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <DataBadge status={dataStatus} updatedAt={dataUpdatedAt} />
              <button
                type="button"
                onClick={() =>
                  onDataStatusChange(
                    dataStatus === "verified" ? "sample" : "verified",
                  )
                }
                className="rounded-full border border-line bg-cream px-2.5 py-1 text-[9px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                {dataStatus === "verified"
                  ? "Mark as sample"
                  : "Mark as verified"}
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <GroupSelector
                value={{ key: groupKey, name: groupName }}
                onChange={onGroupChange}
                label="Your group"
                ariaLabel="Select your group"
              />
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                  Eligible slots
                </p>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    step={1}
                    value={slots}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      onSlotsChange(Number.isFinite(next) ? next : 1);
                    }}
                    aria-label={`Eligible slots for ${show.short}`}
                    className="h-8 w-12 rounded-lg border border-line bg-cream/70 px-1 text-center text-[13px] font-semibold tabular-nums outline-none transition focus:border-rose/60 focus:bg-surface"
                  />
                  <span className="text-[10px] text-muted">
                    cutoff = #{slots}
                  </span>
                </div>
              </div>
              <Segmented
                ariaLabel="Rival profile to edit"
                value={rivalTab}
                onChange={(value) => setRivalTab(value as RivalRole)}
                options={STEP_OPTIONS}
              />
              <GroupSelector
                value={{ key: activeRival.key, name: activeRival.name }}
                onChange={(key, name) =>
                  onRivalChange(rivalTab, key, name)
                }
                label={`${activeRivalLabel} rival`}
                ariaLabel={`Select the ${activeRivalLabel.toLowerCase()} rival`}
              />
            </div>

            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose/20 bg-powder/20 px-3 py-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-rose shadow-[0_1px_2px_rgba(37,35,35,0.06)]">
                <SlidersHorizontal
                  size={12}
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </span>
              <p className="text-[10.5px] leading-relaxed text-ink/75">
                <span className="font-semibold text-ink">
                  Two-step matchup.
                </span>{" "}
                The <span className="font-semibold text-ink">cutoff</span> is the
                last eligible slot for this show (#{slots}). The{" "}
                <span className="font-semibold text-ink">target</span> is the
                group you want to beat. Digital, Physical and SNS are the CIRCLE
                indices; pre-vote comes from the show app&apos;s ranking.
              </p>
            </div>

            <div className="mt-4 space-y-3">
              {strengthFields.map((field) => (
                <div
                  key={field.key}
                  className="rounded-xl border border-line bg-cream/50 p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[12.5px] font-semibold">{field.label}</p>
                    <p className="truncate text-[9.5px] text-muted">
                      {field.hint}
                    </p>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <p className="flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                        You
                      </p>
                      <div className="mt-1">
                        <RawScoreField
                          value={strengths[field.key]}
                          onChange={(value) =>
                            onStrengthChange("you", field.key, value)
                          }
                          ariaLabel={`Your ${field.label} raw score out of 10000`}
                        />
                      </div>
                    </div>

                    <div>
                      <p className="flex items-center gap-1 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                        {activeRivalLabel}
                      </p>
                      <div className="mt-1">
                        <RawScoreField
                          value={activeRival.strengths[field.key]}
                          onChange={(value) =>
                            onRivalStrengthChange(rivalTab, field.key, value)
                          }
                          ariaLabel={`${activeRivalLabel} ${field.label} raw score out of 10000`}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <Eyebrow>Projected score share</Eyebrow>
              <span className="text-[10px] tabular-nums text-muted">
                {formatNumber(plan.total)} planned votes
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-[10px] text-muted">
                vs {tableRival.name} · {tableSide === "cutoff" ? "cutoff" : "target"}
              </p>
              <Segmented
                ariaLabel="Comparison rival"
                value={tableSide}
                onChange={(value) => setTableSide(value as RivalRole)}
                options={STEP_OPTIONS}
              />
            </div>

            <div className="mt-4 grid grid-cols-[1fr_52px_52px] gap-2 border-b border-line pb-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
              <span>Category</span>
              <span className="text-right">You</span>
              <span className="text-right">Rival</span>
            </div>

            <div className="divide-y divide-line/70">
              {tableProjection.rows.map((row) => (
                <div
                  key={row.key}
                  className="grid grid-cols-[1fr_52px_52px] items-center gap-2 py-2"
                >
                  <div className="flex min-w-0 items-baseline gap-1.5">
                    <span className="truncate text-[11.5px]">{row.label}</span>
                    <span className="text-[9.5px] tabular-nums text-muted">
                      {row.weight}%
                    </span>
                  </div>
                  <span className="text-right text-[11px] tabular-nums">
                    {row.youPoints.toFixed(1)}
                  </span>
                  <span className="text-right text-[11px] tabular-nums text-muted">
                    {row.rivalPoints.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream/70 p-3 text-[10.5px] leading-relaxed text-muted">
              <Info
                size={13}
                strokeWidth={1.75}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p>
                  You are comparing against {tableRival.name}. Digital, Physical
                  and SNS use the CIRCLE-based indices. Pre-vote adds{" "}
                  {formatNumber(plan.preVote.free)} free +{" "}
                  {formatNumber(plan.preVote.paid)} paid votes to your side.
                  {hasLiveVote && (
                    <>
                      {" "}
                      Live adds {formatNumber(plan.liveVote.free)} free +{" "}
                      {formatNumber(plan.liveVote.paid)} paid.
                    </>
                  )}{" "}
                  Broadcast, on-air and committee use the average fandom index.
                </p>
                <p className="mt-1.5 font-semibold text-ink/70">
                  The rows add up to {tableProjection.confidence.toFixed(1)} for
                  you and {tableProjection.scoreRival.toFixed(1)} for the rival.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
