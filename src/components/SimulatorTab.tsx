"use client";

import { Info, SlidersHorizontal, Wallet } from "lucide-react";
import type {
  Currency,
  Projection,
  ShowId,
  ShowRecommendation,
  StrengthKey,
} from "@/lib/types";
import { MAX_BUDGET, PRE_VOTE_CATEGORIES } from "@/lib/data";
import { budgetToVotes, toUsd } from "@/lib/engine";
import { formatMoney, formatNumber, formatSigned } from "@/lib/format";
import { Card, Eyebrow } from "./ui";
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

export function SimulatorTab({
  projection,
  recommendations,
  currency,
  budget,
  paidRate,
  groupName,
  groupKey,
  rivalName,
  rivalKey,
  strengths,
  competitor,
  onShowChange,
  onStrengthChange,
  onGroupChange,
  onRivalChange,
  onGoToWallet,
}: {
  projection: Projection;
  recommendations: ShowRecommendation[];
  currency: Currency;
  budget: number;
  paidRate: number;
  groupName: string;
  groupKey: string;
  rivalName: string;
  rivalKey: string;
  strengths: Record<StrengthKey, number>;
  competitor: Record<StrengthKey, number>;
  onShowChange: (id: ShowId) => void;
  onStrengthChange: (
    side: "you" | "rival",
    key: StrengthKey,
    value: number,
  ) => void;
  onGroupChange: (key: string, name: string) => void;
  onRivalChange: (key: string, name: string) => void;
  onGoToWallet: () => void;
}) {
  const show = projection.show;
  const plan = projection.votePlan;
  const budgetUsd = toUsd(budget, currency);
  const paidSpendUsd = paidRate > 0 ? plan.paid / paidRate : 0;
  const maxVotes =
    plan.free + budgetToVotes(toUsd(MAX_BUDGET, currency), paidRate);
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
        currency={currency}
        maxVotes={maxVotes}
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
            groupName={groupName}
            rivalName={rivalName}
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
                  {formatMoney(budgetUsd, currency)}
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
                Change budget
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
              confidence points vs fandom only. Free credits are split between
              pre-vote and live by the show&apos;s vote weights, then converted
              at each app&apos;s rate. Extra votes have diminishing returns once
              a category is already dominated — that is why the impact grows
              more slowly at higher budgets.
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

            <div className="mt-4 space-y-2">
              <GroupSelector
                value={{ key: groupKey, name: groupName }}
                onChange={onGroupChange}
                label="Your group"
                ariaLabel="Select your group"
              />
              <GroupSelector
                value={{ key: rivalKey, name: rivalName }}
                onChange={onRivalChange}
                label="Rival group"
                ariaLabel="Select the rival group"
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
                  Where the numbers come from.
                </span>{" "}
                Digital is the CIRCLE Global K-pop Chart (streaming), Physical is
                the CIRCLE Album Chart and SNS is the CIRCLE Social Chart.
                @KshowAnalysis1 turns those charts into 0–10,000 indices — paste
                the values from there. Pre-vote is the 0–10,000 score derived
                from the show app&apos;s pre-vote ranking. Presets are sample
                profiles.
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
                        Rival
                      </p>
                      <div className="mt-1">
                        <RawScoreField
                          value={competitor[field.key]}
                          onChange={(value) =>
                            onStrengthChange("rival", field.key, value)
                          }
                          ariaLabel={`Rival ${field.label} raw score out of 10000`}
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

            <div className="mt-4 grid grid-cols-[1fr_52px_52px] gap-2 border-b border-line pb-2 text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
              <span>Category</span>
              <span className="text-right">You</span>
              <span className="text-right">Rival</span>
            </div>

            <div className="divide-y divide-line/70">
              {projection.rows.map((row) => (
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
                  Digital, Physical and SNS use the CIRCLE-based indices from
                  the prediction accounts. Pre-vote adds{" "}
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
                  The rows add up to {projection.confidence.toFixed(1)} for you
                  and {projection.scoreRival.toFixed(1)} for the rival.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
