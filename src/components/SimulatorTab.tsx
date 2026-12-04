"use client";

import { Info, SlidersHorizontal } from "lucide-react";
import type {
  Currency,
  Projection,
  ShowId,
  ShowRecommendation,
  StrengthKey,
} from "@/lib/types";
import { MAX_BUDGET, PRE_VOTE_CATEGORIES } from "@/lib/data";
import { budgetToVotes, toUsd } from "@/lib/engine";
import { formatMoney, formatNumber } from "@/lib/format";
import { Card, Eyebrow, Segmented } from "./ui";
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

const SYMBOLS: Record<Currency, string> = { USD: "$", EUR: "€" };

export function SimulatorTab({
  projection,
  recommendations,
  freeVotes,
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
  onBudgetChange,
  onCurrencyChange,
  onStrengthChange,
  onGroupChange,
  onRivalChange,
}: {
  projection: Projection;
  recommendations: ShowRecommendation[];
  freeVotes: number;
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
  onBudgetChange: (value: number) => void;
  onCurrencyChange: (currency: Currency) => void;
  onStrengthChange: (
    side: "you" | "rival",
    key: StrengthKey,
    value: number,
  ) => void;
  onGroupChange: (key: string, name: string) => void;
  onRivalChange: (key: string, name: string) => void;
}) {
  const show = projection.show;
  const votes = projection.votes;
  const paidVotes = Math.max(0, votes - freeVotes);
  const spendUsd = paidRate > 0 ? paidVotes / paidRate : 0;
  const maxVotes =
    freeVotes + budgetToVotes(toUsd(MAX_BUDGET, currency), paidRate);
  const strengthFields = STRENGTH_FIELDS.filter(
    (field) =>
      field.key !== "preVote" ||
      PRE_VOTE_CATEGORIES.some((key) => show.weights[key] !== undefined),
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
                  {formatNumber(votes)}
                  <span className="ml-1.5 text-[12px] font-medium tracking-normal text-muted">
                    votes
                  </span>
                </p>
              </div>
              <div className="rounded-full border border-line bg-cream px-3 py-1.5 text-right">
                <p className="text-[9px] uppercase tracking-[0.13em] text-muted">
                  Est. spend
                </p>
                <p className="text-[12px] font-semibold tabular-nums">
                  {formatMoney(spendUsd, currency)}
                </p>
              </div>
            </div>

            <p className="mt-2 text-[10.5px] leading-relaxed text-muted">
              Your budget converts automatically at ~
              {formatNumber(paidRate)} votes / $1 for {show.short}. Wallet
              credits add free votes on top.
            </p>

            <div className="mt-4 flex items-center gap-2">
              <span className="text-[24px] font-semibold text-muted">
                {SYMBOLS[currency]}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={MAX_BUDGET}
                step={5}
                value={budget === 0 ? "" : budget}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  onBudgetChange(Number.isFinite(next) ? Math.max(0, next) : 0);
                }}
                aria-label={`Monthly budget in ${currency}`}
                className="min-w-0 flex-1 bg-transparent text-[32px] font-semibold leading-none tracking-tight tabular-nums outline-none placeholder:text-muted/50"
                placeholder="0"
              />
              <Segmented
                ariaLabel="Budget currency"
                value={currency}
                onChange={(value) => onCurrencyChange(value as Currency)}
                options={[
                  { value: "USD", label: "USD" },
                  { value: "EUR", label: "EUR" },
                ]}
              />
            </div>

            <div className="mt-3">
              <RangeSlider
                value={budget}
                min={0}
                max={MAX_BUDGET}
                step={5}
                onChange={onBudgetChange}
                ariaLabel="Adjust monthly budget"
                tone="rose"
              />
              <div className="mt-1 flex justify-between text-[10px] tabular-nums text-muted">
                <span>{SYMBOLS[currency]}0</span>
                <span>
                  {SYMBOLS[currency]}
                  {formatNumber(MAX_BUDGET)}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-cream/60 px-3 py-2.5">
                <p className="text-[9.5px] uppercase tracking-[0.13em] text-muted">
                  Free votes
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(Math.min(votes, freeVotes))}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-cream/60 px-3 py-2.5">
                <p className="text-[9.5px] uppercase tracking-[0.13em] text-muted">
                  Paid portion
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(paidVotes)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              Your votes are split across the show&apos;s vote categories by
              weight. Other fans&apos; votes are not predicted.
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
                {formatNumber(votes)} planned votes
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
                  the prediction accounts. Pre-vote starts from the show ranking
                  on the same 0–10,000 scale and adds your planned pre-vote
                  votes. Live vote uses the same fandom base plus your planned
                  live votes. Broadcast, on-air and committee use the average
                  fandom index.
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
