"use client";

import { Coins, Info, SlidersHorizontal, Sparkles } from "lucide-react";
import type {
  Projection,
  ShowId,
  ShowRecommendation,
  StrengthKey,
} from "@/lib/types";
import { PRE_VOTE_CATEGORIES } from "@/lib/data";
import { formatMoney, formatNumber } from "@/lib/format";
import { Card, Eyebrow } from "./ui";
import { RangeSlider } from "./RangeSlider";
import { RawScoreField } from "./RawScoreField";
import { StatusBanner } from "./StatusBanner";
import { ShowSelector } from "./ShowSelector";
import { ProbabilityHero } from "./ProbabilityHero";

const STRENGTH_FIELDS: { key: StrengthKey; label: string; hint: string }[] = [
  { key: "digital", label: "Digital", hint: "Streams & chart index" },
  { key: "physical", label: "Physical", hint: "Album sales" },
  { key: "sns", label: "SNS", hint: "YouTube & social" },
  { key: "preVote", label: "Pre-Voting", hint: "Known pre-vote score" },
];

export function SimulatorTab({
  projection,
  recommendations,
  available,
  freeVotes,
  currency,
  groupName,
  strengths,
  competitor,
  onShowChange,
  onAllocationChange,
  onStrengthChange,
}: {
  projection: Projection;
  recommendations: ShowRecommendation[];
  available: number;
  freeVotes: number;
  currency: "USD" | "EUR";
  groupName: string;
  strengths: Record<StrengthKey, number>;
  competitor: Record<StrengthKey, number>;
  onShowChange: (id: ShowId) => void;
  onAllocationChange: (votes: number) => void;
  onStrengthChange: (
    side: "you" | "rival",
    key: StrengthKey,
    value: number,
  ) => void;
}) {
  const show = projection.show;
  const votes = projection.votes;
  const paidVotes = Math.max(0, votes - freeVotes);
  const spendUsd = paidVotes / show.paidVotesPerUsd;
  const voteSliderMax = Math.max(available, 1);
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
        available={available}
        freeVotes={freeVotes}
      />

      <ShowSelector
        recommendations={recommendations}
        selectedId={show.id}
        onSelect={onShowChange}
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12 md:items-start">
        <div className="lg:col-span-7">
          <ProbabilityHero projection={projection} groupName={groupName} />
        </div>

        <div className="lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Your vote drop</Eyebrow>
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
              Extra votes injected at the end of pre-vote or during live voting.
            </p>

            <div className="mt-4">
              <RangeSlider
                value={votes}
                min={0}
                max={voteSliderMax}
                step={1}
                onChange={onAllocationChange}
                ariaLabel="Your vote drop for this show"
                tone="rose"
              />
              <div className="mt-1 flex justify-between text-[10px] tabular-nums text-muted">
                <span>0</span>
                <span>{formatNumber(available)} available</span>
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

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onAllocationChange(Math.min(freeVotes, available))
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[10.5px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                <Coins size={12} strokeWidth={1.75} aria-hidden="true" />
                Use free votes
              </button>
              <button
                type="button"
                onClick={() => onAllocationChange(available)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[10.5px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
              >
                <Sparkles size={12} strokeWidth={1.75} aria-hidden="true" />
                Max out
              </button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Strength matchup</Eyebrow>
                <p className="mt-1 truncate text-[12px] text-muted">
                  Starting profile · {groupName}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-line bg-cream px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                0–10k pts
              </span>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose/20 bg-powder/20 px-3 py-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-rose shadow-[0_1px_2px_rgba(37,35,35,0.06)]">
                <SlidersHorizontal
                  size={12}
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
              </span>
              <p className="text-[10.5px] leading-relaxed text-ink/75">
                <span className="font-semibold text-ink">
                  Interactive Simulator
                </span>{" "}
                — Drag sliders or type raw scores to test &apos;what-if&apos;
                scenarios against your rival
              </p>
            </div>

            <div className="mt-4 space-y-5">
              {strengthFields.map((field) => (
                <div key={field.key}>
                  <div>
                    <p className="text-[12.5px] font-semibold">{field.label}</p>
                    <p className="text-[10px] text-muted">{field.hint}</p>
                  </div>

                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="flex w-10 shrink-0 items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                        You
                      </span>
                      <div className="min-w-0 flex-1">
                        <RangeSlider
                          value={strengths[field.key]}
                          min={0}
                          max={100}
                          step={0.1}
                          onChange={(value) =>
                            onStrengthChange("you", field.key, value)
                          }
                          ariaLabel={`Your ${field.label} strength`}
                          tone="rose"
                        />
                      </div>
                      <RawScoreField
                        value={strengths[field.key]}
                        onChange={(value) =>
                          onStrengthChange("you", field.key, value)
                        }
                        ariaLabel={`Your ${field.label} raw score out of 10000`}
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="flex w-10 shrink-0 items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                        Rival
                      </span>
                      <div className="min-w-0 flex-1">
                        <RangeSlider
                          value={competitor[field.key]}
                          min={0}
                          max={100}
                          step={0.1}
                          onChange={(value) =>
                            onStrengthChange("rival", field.key, value)
                          }
                          ariaLabel={`Rival ${field.label} strength`}
                          tone="ink"
                        />
                      </div>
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
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <Eyebrow>Where the points come from</Eyebrow>
              <span className="text-[10px] tabular-nums text-muted">
                {projection.voteShare.toFixed(1)}% drop share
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
              <p>
                Pre-vote categories start from the known pre-vote score and add
                your vote drop. Live vote starts from the known pre-vote share
                (50/50 when both are 0) and adds a bounded drop boost;
                broadcast, on-air and committee follow overall fandom strength.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
