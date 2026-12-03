"use client";

import { Minus, Plus, Wallet } from "lucide-react";
import type { Currency, FreeCredits, PlatformId, Show } from "@/lib/types";
import { PLATFORM_ORDER, PLATFORMS } from "@/lib/data";
import { formatMoney, formatNumber } from "@/lib/format";
import { Card, Eyebrow, Segmented } from "./ui";
import { RangeSlider } from "./RangeSlider";

const SYMBOLS: Record<Currency, string> = { USD: "$", EUR: "€" };

export function WalletTab({
  currency,
  budget,
  budgetUsd,
  free,
  freeTotal,
  show,
  onCurrencyChange,
  onBudgetChange,
  onFreeChange,
}: {
  currency: Currency;
  budget: number;
  budgetUsd: number;
  free: FreeCredits;
  freeTotal: number;
  show: Show;
  onCurrencyChange: (currency: Currency) => void;
  onBudgetChange: (value: number) => void;
  onFreeChange: (platform: PlatformId, value: number) => void;
}) {
  const selectedPlatform = PLATFORMS[show.platform];
  const paidVotes = Math.floor(budgetUsd * selectedPlatform.votesPerUsd);
  const otherCurrency: Currency = currency === "USD" ? "EUR" : "USD";

  return (
    <div className="kv-fade">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12 md:items-start">
        <div className="md:col-start-1 md:row-start-1 lg:col-span-5 lg:col-start-1 lg:row-start-1">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Eyebrow>Monthly budget</Eyebrow>
                <p className="mt-1 text-[12px] text-muted">
                  Your monthly voting budget.
                </p>
              </div>
              <Segmented
                ariaLabel="Budget currency"
                value={currency}
                onChange={(value) => onCurrencyChange(value as Currency)}
                options={[
                  { value: "USD", label: "$ USD" },
                  { value: "EUR", label: "€ EUR" },
                ]}
              />
            </div>

            <div className="mt-5 flex items-center gap-2">
              <span className="text-[26px] font-semibold text-muted">
                {SYMBOLS[currency]}
              </span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={1000}
                step={5}
                value={budget === 0 ? "" : budget}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  onBudgetChange(Number.isFinite(next) ? Math.max(0, next) : 0);
                }}
                aria-label={`Monthly budget in ${currency}`}
                className="w-full bg-transparent text-[44px] font-semibold leading-none tracking-tight tabular-nums outline-none placeholder:text-muted/50"
                placeholder="0"
              />
            </div>

            <p className="mt-2 text-[11px] text-muted">
              ≈ {formatMoney(budgetUsd, otherCurrency)} in {otherCurrency} ·
              calculations run in USD
            </p>

            <div className="mt-4">
              <RangeSlider
                value={Math.min(budget, 300)}
                min={0}
                max={300}
                step={5}
                onChange={onBudgetChange}
                ariaLabel="Adjust monthly budget"
                tone="rose"
              />
              <div className="mt-1 flex justify-between text-[10px] text-muted">
                <span>$0</span>
                <span>$300</span>
              </div>
            </div>
          </Card>
        </div>

        <div className="md:col-start-2 md:row-start-1 lg:col-span-7 lg:col-start-6 lg:row-start-1">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Free vote wallet</Eyebrow>
                <p className="mt-1 text-[12px] text-muted">
                  Credits already collected across your apps.
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-line bg-cream px-2.5 py-1 text-[10px] font-semibold tabular-nums text-muted">
                {formatNumber(freeTotal)} total
              </span>
            </div>

            <div className="mt-3 divide-y divide-line/70">
              {PLATFORM_ORDER.map((id) => {
                const platform = PLATFORMS[id];
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold">
                        {platform.name}
                      </p>
                      <p className="truncate text-[10px] text-muted">
                        {platform.app} · free credits
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${platform.name} credits`}
                        onClick={() => onFreeChange(id, free[id] - 100)}
                        className="grid h-9 w-9 place-items-center rounded-full border border-line bg-cream text-ink transition hover:border-ink/20 active:scale-95"
                      >
                        <Minus size={13} strokeWidth={1.9} />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={100}
                        value={free[id] === 0 ? "" : free[id]}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          onFreeChange(
                            id,
                            Number.isFinite(next) ? Math.max(0, next) : 0,
                          );
                        }}
                        aria-label={`${platform.name} free credits`}
                        className="h-10 w-[72px] rounded-xl border border-line bg-cream px-1 text-center text-[12px] font-medium tabular-nums outline-none transition focus:border-rose/60"
                        placeholder="0"
                      />
                      <button
                        type="button"
                        aria-label={`Increase ${platform.name} credits`}
                        onClick={() => onFreeChange(id, free[id] + 100)}
                        className="grid h-9 w-9 place-items-center rounded-full border border-line bg-cream text-ink transition hover:border-ink/20 active:scale-95"
                      >
                        <Plus size={13} strokeWidth={1.9} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="md:col-start-2 md:row-start-2 lg:col-span-7 lg:col-start-6 lg:row-start-2">
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>What your budget buys</Eyebrow>
                <p className="mt-1 text-[12px] text-muted">
                  Estimated paid votes at demo conversion rates.
                </p>
              </div>
              <Wallet
                size={16}
                strokeWidth={1.6}
                className="mt-0.5 text-muted"
              />
            </div>

            <div className="mt-3 space-y-1.5">
              {PLATFORM_ORDER.map((id) => {
                const platform = PLATFORMS[id];
                const votes = Math.floor(budgetUsd * platform.votesPerUsd);
                const isSelected = id === show.platform;
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${
                      isSelected
                        ? "border border-line bg-cream"
                        : "border border-transparent"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12px] font-semibold">
                          {platform.name}
                        </p>
                        {isSelected && (
                          <span className="rounded-full bg-surface px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-muted">
                            {show.short}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[10px] text-muted">
                        {platform.app} · {platform.votesPerUsd} votes / $1
                      </p>
                    </div>
                    <p className="shrink-0 text-[13px] font-semibold tabular-nums">
                      {formatNumber(votes)}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <div className="md:col-start-1 md:row-start-2 lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <div className="rounded-2xl bg-ink p-5 text-white shadow-[0_18px_40px_-30px_rgba(37,35,35,0.9)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  Available for {show.short}
                </p>
                <p className="mt-2 text-[36px] font-semibold leading-none tracking-tight tabular-nums">
                  {formatNumber(freeTotal + paidVotes)}
                  <span className="ml-1.5 text-[12px] font-medium text-white/50">
                    votes
                  </span>
                </p>
              </div>
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.13em] text-white/70">
                {selectedPlatform.name}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.13em] text-white/45">
                  Free
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(freeTotal)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[9.5px] uppercase tracking-[0.13em] text-white/45">
                  Purchased
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(paidVotes)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 px-1 text-[10px] leading-relaxed text-muted">
        Conversion rates and competitor vote pools are illustrative demo
        estimates for planning, not official broadcaster figures.
      </p>
    </div>
  );
}
