"use client";

import { useState } from "react";
import { ChevronDown, SlidersHorizontal, Wallet } from "lucide-react";
import type {
  Currency,
  DataStatus,
  Projection,
  RivalProfile,
  ShowId,
  ShowRecommendation,
  StrengthKey,
} from "@/lib/types";
import { MAX_BUDGET, PRE_VOTE_CATEGORIES } from "@/lib/data";
import { fromUsd, toUsd } from "@/lib/engine";
import {
  formatLocalMoney,
  formatMoney,
  formatNumber,
  formatSigned,
} from "@/lib/format";
import { Card, DataBadge, Eyebrow } from "./ui";
import { RangeSlider } from "./RangeSlider";
import { StatusBanner } from "./StatusBanner";
import { ShowSelector } from "./ShowSelector";
import { ConfidenceHero } from "./ConfidenceHero";
import { GroupSelector } from "./GroupSelector";
import { StrengthTable } from "./StrengthTable";

const SYMBOLS: Record<Currency, string> = { USD: "$", EUR: "€" };

export function SimplePlan({
  projection,
  recommendations,
  currency,
  monthlyBudget,
  showSpend,
  remainingBudget,
  paidRate,
  groupName,
  strengths,
  rival,
  onShowChange,
  onShowSpendChange,
  onBudgetChange,
  onStrengthChange,
  onRivalChange,
  onRivalStrengthChange,
  onGoToWallet,
  onToggleAdvanced,
  dataStatus,
  dataUpdatedAt,
  onDataStatusChange,
}: {
  projection: Projection;
  recommendations: ShowRecommendation[];
  currency: Currency;
  monthlyBudget: number;
  showSpend: number;
  remainingBudget: number;
  paidRate: number;
  groupName: string;
  strengths: Record<StrengthKey, number>;
  rival: RivalProfile;
  onShowChange: (id: ShowId) => void;
  onShowSpendChange: (value: number) => void;
  onBudgetChange: (value: number) => void;
  onStrengthChange: (key: StrengthKey, value: number) => void;
  onRivalChange: (key: string, name: string) => void;
  onRivalStrengthChange: (key: StrengthKey, value: number) => void;
  onGoToWallet: () => void;
  onToggleAdvanced: () => void;
  dataStatus: DataStatus;
  dataUpdatedAt: string | null;
  onDataStatusChange: (status: DataStatus) => void;
}) {
  const [dataOpen, setDataOpen] = useState(false);
  const show = projection.show;
  const plan = projection.votePlan;
  const maxShowSpend = showSpend + remainingBudget;
  const hasPreVote = PRE_VOTE_CATEGORIES.some(
    (key) => show.weights[key] !== undefined,
  );

  const outOfReach = projection.requiredVotes === null;
  const covered = !outOfReach && projection.extraVotes <= 0;
  const rawCover = outOfReach
    ? remainingBudget
    : Math.min(fromUsd(projection.extraCostUsd, currency), remainingBudget);
  const coverValue = Math.round(Math.max(0, rawCover) * 100) / 100;
  const canCover = !covered && coverValue > 0;
  const coverLabel = covered
    ? projection.status === "ahead"
      ? "Ahead"
      : "At a tie"
    : canCover
      ? outOfReach
        ? `Use remaining ${formatLocalMoney(coverValue, currency)}`
        : `Cover the gap · ${formatLocalMoney(coverValue, currency)}`
      : "No budget left";

  return (
    <div className="kv-fade space-y-5">
      <Card className="p-4">
        <GroupSelector
          value={{ key: rival.key, name: rival.name }}
          onChange={onRivalChange}
          label="Rival to beat"
          ariaLabel="Select the rival to beat"
        />

        <div className="mt-2.5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] leading-relaxed text-muted">
              Your group:{" "}
              <span className="font-semibold text-ink">{groupName}</span>. Change
              it at the top.
            </p>
            <div className="mt-1.5">
              <DataBadge status={dataStatus} updatedAt={dataUpdatedAt} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDataOpen((previous) => !previous)}
            aria-expanded={dataOpen}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-cream px-2.5 py-1 text-[9.5px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
          >
            {dataOpen ? "Hide data" : "Edit data"}
            <ChevronDown
              size={11}
              strokeWidth={2}
              aria-hidden="true"
              className={`transition-transform ${dataOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {dataOpen && (
          <div className="mt-3 rounded-xl border border-line bg-cream/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <DataBadge status={dataStatus} updatedAt={dataUpdatedAt} />
              <button
                type="button"
                onClick={() =>
                  onDataStatusChange(
                    dataStatus === "verified" ? "sample" : "verified",
                  )
                }
                className="rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                {dataStatus === "verified"
                  ? "Mark as sample"
                  : "Mark as verified"}
              </button>
            </div>
            <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
              {dataStatus === "verified"
                ? "These numbers are marked as verified. Keep the source and date with your notes."
                : "Sample values are illustrative. Paste this week's CIRCLE indices and the show app's pre-vote score, then mark them as verified."}
            </p>
            <div className="mt-2">
              <StrengthTable
                you={strengths}
                rival={rival.strengths}
                rivalLabel={rival.name}
                onYouChange={onStrengthChange}
                onRivalChange={onRivalStrengthChange}
                showPreVote={hasPreVote}
              />
            </div>
          </div>
        )}
      </Card>

      <ShowSelector
        recommendations={recommendations}
        selectedId={show.id}
        onSelect={onShowChange}
        simple
      />

      <StatusBanner
        projection={projection}
        targetProjection={projection}
        cutoffProjection={projection}
        eligible
        currency={currency}
        maxVotes={
          plan.total + Math.floor(toUsd(remainingBudget, currency) * paidRate)
        }
        targetName={rival.name}
        cutoffName={rival.name}
        slots={1}
        simple
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12 md:items-start">
        <div className="lg:col-span-7">
          <ConfidenceHero
            projection={projection}
            targetProjection={projection}
            cutoffProjection={projection}
            eligible
            groupName={groupName}
            targetName={rival.name}
            cutoffName={rival.name}
            slots={1}
            simple
          />
        </div>

        <div className="lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Your budget</Eyebrow>
                <p className="mt-1 text-[11px] text-muted">
                  One monthly cap, shared across shows.
                </p>
              </div>
              <span className="rounded-full border border-line bg-cream px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                {currency}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-[18px] font-semibold text-muted">
                {SYMBOLS[currency]}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={MAX_BUDGET}
                step={5}
                value={monthlyBudget === 0 ? "" : monthlyBudget}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  onBudgetChange(Number.isFinite(next) ? Math.max(0, next) : 0);
                }}
                aria-label={`Monthly budget in ${currency}`}
                className="w-full bg-transparent text-[34px] font-semibold leading-none tracking-tight tabular-nums outline-none placeholder:text-muted/50"
                placeholder="0"
              />
            </div>
            <div className="mt-1">
              <RangeSlider
                value={monthlyBudget}
                min={0}
                max={MAX_BUDGET}
                step={5}
                onChange={onBudgetChange}
                ariaLabel="Adjust monthly budget"
                tone="rose"
              />
            </div>

            <div className="mt-2 rounded-xl border border-line bg-cream/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                  Budget for {show.short}
                </p>
                <p className="text-[11px] font-semibold tabular-nums">
                  {formatLocalMoney(showSpend, currency)}
                </p>
              </div>
              <div className="mt-1">
                <RangeSlider
                  value={showSpend}
                  min={0}
                  max={Math.max(showSpend, maxShowSpend)}
                  step={1}
                  onChange={onShowSpendChange}
                  ariaLabel={`Budget for ${show.short}`}
                  tone="rose"
                />
              </div>
              <div className="flex justify-between text-[9.5px] tabular-nums text-muted">
                <span>{formatLocalMoney(0, currency)}</span>
                <span>max {formatLocalMoney(maxShowSpend, currency)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (canCover) onShowSpendChange(showSpend + coverValue);
              }}
              disabled={!canCover}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-[11.5px] font-semibold text-white transition hover:bg-[#353131] active:scale-[0.995] disabled:cursor-default disabled:bg-cream disabled:text-muted"
            >
              {coverLabel}
            </button>

            {covered && (
              <p className="mt-1.5 text-center text-[9.5px] text-sage">
                This allocation is enough to reach a tie.
              </p>
            )}

            <div className="mt-3 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-cream/50 py-2.5 text-center">
              <div>
                <p className="text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  Votes
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(plan.total)}
                </p>
              </div>
              <div>
                <p className="text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  Free
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(plan.free)}
                </p>
              </div>
              <div>
                <p className="text-[8.5px] uppercase tracking-[0.1em] text-muted">
                  Paid
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(plan.paid)}
                </p>
              </div>
            </div>

            <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
              {formatSigned(projection.planDelta)} matchup points from your
              plan.{" "}
              {remainingBudget > 0
                ? `${formatLocalMoney(remainingBudget, currency)} is still free for other shows.`
                : "The monthly budget is fully allocated."}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
              <button
                type="button"
                onClick={onGoToWallet}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[10px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                <Wallet size={12} strokeWidth={1.75} aria-hidden="true" />
                Free vote wallets
              </button>
              <span className="text-[9.5px] text-muted">
                ~{formatNumber(paidRate)} votes / $1
              </span>
            </div>

            <p className="mt-2 text-[9px] leading-relaxed text-muted">
              Paid votes are an estimate. Paid cost for the gap:{" "}
              {projection.extraCostUsd > 0
                ? formatMoney(projection.extraCostUsd, currency)
                : "none"}
              .
            </p>
          </Card>
        </div>
      </div>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onToggleAdvanced}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[10px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
        >
          <SlidersHorizontal size={12} strokeWidth={1.8} aria-hidden="true" />
          Advanced: cutoff slots, second rival & score table
        </button>
      </div>
    </div>
  );
}
