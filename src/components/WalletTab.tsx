"use client";

import { Info, Megaphone, Minus, Plus, Wallet } from "lucide-react";
import type {
  Currency,
  FreeCredits,
  PlatformId,
  Show,
  ShowSpend,
} from "@/lib/types";
import {
  MAX_BUDGET,
  MAX_PAID_RATE,
  MIN_PAID_RATE,
  PLATFORM_ORDER,
  PLATFORMS,
  SHOWS,
} from "@/lib/data";
import {
  budgetToVotes,
  platformFreeVotesForShow,
  toUsd,
} from "@/lib/engine";
import { formatLocalMoney, formatMoney, formatNumber } from "@/lib/format";
import { Card, Eyebrow, Segmented } from "./ui";
import { RangeSlider } from "./RangeSlider";

const SYMBOLS: Record<Currency, string> = { USD: "$", EUR: "€" };

export function WalletTab({
  currency,
  budget,
  budgetUsd,
  showSpend,
  remainingBudget,
  spend,
  paidRate,
  free,
  freeVotes,
  show,
  onCurrencyChange,
  onBudgetChange,
  onPaidRateChange,
  onFreeChange,
  simple = false,
}: {
  currency: Currency;
  budget: number;
  budgetUsd: number;
  showSpend: number;
  remainingBudget: number;
  spend: ShowSpend;
  paidRate: number;
  free: FreeCredits;
  freeVotes: number;
  show: Show;
  onCurrencyChange: (currency: Currency) => void;
  onBudgetChange: (value: number) => void;
  onPaidRateChange: (value: number) => void;
  onFreeChange: (platform: PlatformId, value: number) => void;
  simple?: boolean;
}) {
  const paidVotes = budgetToVotes(toUsd(showSpend, currency), paidRate);
  const allocatedTotal = Math.max(0, budget - remainingBudget);
  const allocatedShows = SHOWS.filter((item) => (spend[item.id] ?? 0) > 0);
  const otherCurrency: Currency = currency === "USD" ? "EUR" : "USD";
  const directVotes = show.wallets.reduce((total, id) => {
    const platform = PLATFORMS[id];
    return total + (platform.saveable ? 0 : (platform.directDailyVotes ?? 0));
  }, 0);
  const walletVotes = Math.max(0, freeVotes - directVotes);
  const saveableWallets = show.wallets.filter(
    (id) => PLATFORMS[id].saveable,
  ).length;
  const directWallets = show.wallets.length - saveableWallets;
  const walletBadge =
    saveableWallets > 0
      ? `${saveableWallets} wallet${saveableWallets > 1 ? "s" : ""}`
      : directWallets > 0
        ? "Direct only"
        : "No wallet";
  const walletNames =
    show.wallets.map((id) => PLATFORMS[id].name).join(" + ") ||
    "No saveable wallet";
  const orderedPlatforms = [...PLATFORM_ORDER].sort(
    (a, b) =>
      Number(show.wallets.includes(b)) - Number(show.wallets.includes(a)),
  );
  const visiblePlatforms = simple
    ? orderedPlatforms.filter((id) => show.wallets.includes(id))
    : orderedPlatforms;

  return (
    <div className="kv-fade space-y-5">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <Card className="h-full p-5">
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
                max={MAX_BUDGET}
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
              paid top-up uses USD estimates
            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              Allocated {formatLocalMoney(allocatedTotal, currency)} ·{" "}
              {formatLocalMoney(remainingBudget, currency)} remaining for other
              shows. Set each show&apos;s share in Plan.
            </p>

            <div className="mt-4">
              <RangeSlider
                value={budget}
                min={0}
                max={MAX_BUDGET}
                step={5}
                onChange={onBudgetChange}
                ariaLabel="Adjust monthly budget"
                tone="rose"
              />
              <div className="mt-1 flex justify-between text-[10px] text-muted">
                <span>{SYMBOLS[currency]}0</span>
                <span>
                  {SYMBOLS[currency]}
                  {formatNumber(MAX_BUDGET)}
                </span>
              </div>
            </div>

            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.13em] text-muted">
                Allocation by show
              </p>
              {allocatedShows.length > 0 ? (
                <div className="mt-1.5 space-y-1">
                  {allocatedShows.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-[10px]"
                    >
                      <span className="truncate text-muted">{item.short}</span>
                      <span className="tabular-nums">
                        {formatLocalMoney(spend[item.id] ?? 0, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-[10px] text-muted">
                  No show allocation yet. Set each show&apos;s share in Plan.
                </p>
              )}
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-line pt-1.5 text-[10px] font-semibold">
                <span>Remaining</span>
                <span className="tabular-nums">
                  {formatLocalMoney(remainingBudget, currency)}
                </span>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <div className="flex h-full flex-col justify-between rounded-2xl bg-ink p-5 text-white shadow-[0_18px_40px_-30px_rgba(37,35,35,0.9)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  Available for {show.short}
                </p>
                <p className="mt-2 text-[36px] font-semibold leading-none tracking-tight tabular-nums">
                  {formatNumber(freeVotes + paidVotes)}
                  <span className="ml-1.5 text-[12px] font-medium text-white/50">
                    votes
                  </span>
                </p>
                <p className="mt-2 truncate text-[10px] text-white/45">
                  {walletNames}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.13em] text-white/70">
                {walletBadge}
              </span>
            </div>

            <div
              className={`mt-5 grid gap-3 border-t border-white/10 pt-4 ${
                directVotes > 0 ? "grid-cols-3" : "grid-cols-2"
              }`}
            >
              <div>
                <p className="text-[9px] uppercase tracking-[0.13em] text-white/45">
                  Wallet votes
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(walletVotes)}
                </p>
              </div>
              {directVotes > 0 && (
                <div>
                  <p className="text-[9px] uppercase tracking-[0.13em] text-white/45">
                    Direct ads
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                    {formatNumber(directVotes)}
                  </p>
                </div>
              )}
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-[0.13em] text-white/45">
                  Paid votes
                </p>
                <p className="mt-0.5 text-[13px] font-semibold tabular-nums">
                  {formatNumber(paidVotes)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <Eyebrow>Free vote wallet</Eyebrow>
            <p className="mt-1 text-[12px] text-muted">
              Saved credits or tickets for {show.short}. Only linked apps count.
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-line bg-cream px-2.5 py-1 text-[10px] font-semibold tabular-nums text-muted">
            {formatNumber(freeVotes)} free votes
          </span>
        </div>

        {show.voteNote && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose/20 bg-powder/20 p-3 text-[10.5px] leading-relaxed text-ink/75">
            <Info
              size={13}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>{show.voteNote}</p>
          </div>
        )}

        <div className="mt-3 grid auto-rows-fr gap-3 sm:grid-cols-2">
          {visiblePlatforms.map((id) =>
            id === "mnetplus" ? (
              <DirectWalletCard
                key={id}
                isRelevant={show.wallets.includes(id)}
                showShort={show.short}
              />
            ) : (
              <WalletCard
                key={id}
                id={id}
                credits={free[id] ?? 0}
                show={show}
                isRelevant={show.wallets.includes(id)}
                onChange={(value) => onFreeChange(id, value)}
              />
            ),
          )}
        </div>

        {show.wallets.length === 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-2xl border border-line bg-cream/60 p-4 text-[10.5px] leading-relaxed text-muted">
            <Info
              size={13}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <p>
              No 2026 saveable wallet is linked to {show.name}. Free votes are 0
              for this show; your plan is funded by the paid top-up capacity.
            </p>
          </div>
        )}
      </section>

      <div className={`grid gap-5 ${simple ? "" : "md:grid-cols-2"}`}>
        {!simple && (
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Eyebrow>Paid votes for this show</Eyebrow>
                <p className="mt-1 text-[12px] text-muted">
                  Paid votes from this show&apos;s monthly allocation.
                </p>
              </div>
              <Wallet
                size={16}
                strokeWidth={1.6}
                className="mt-0.5 text-muted"
                aria-hidden="true"
              />
            </div>
          <p className="mt-4 text-[30px] font-semibold leading-none tracking-tight tabular-nums">
            {formatNumber(paidVotes)}
            <span className="ml-1.5 text-[12px] font-medium tracking-normal text-muted">
              votes
            </span>
          </p>
          <p className="mt-2 text-[10.5px] text-muted">
            {formatLocalMoney(showSpend, currency)} allocated at ~
            {formatNumber(paidRate)} votes / $1.
          </p>
          <p className="mt-1 text-[9.5px] leading-relaxed text-muted">
            Set this show&apos;s share in Plan. The monthly budget is a cap
            across shows.
          </p>

          <div className="mt-3 rounded-xl border border-line bg-cream/60 p-3">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="paid-rate"
                className="text-[9.5px] font-semibold uppercase tracking-[0.13em] text-muted"
              >
                Votes per $1
              </label>
              <span className="text-[9px] text-muted">editable estimate</span>
            </div>
            <input
              id="paid-rate"
              type="number"
              inputMode="numeric"
              min={MIN_PAID_RATE}
              max={MAX_PAID_RATE}
              step={10}
              value={paidRate}
              onChange={(event) => {
                const next = Number(event.target.value);
                onPaidRateChange(
                  Number.isFinite(next) ? next : MIN_PAID_RATE,
                );
              }}
              aria-label={`Paid votes per US dollar for ${show.short}`}
              className="mt-1.5 h-9 w-full rounded-lg border border-line bg-surface px-2 text-right text-[15px] font-semibold tabular-nums outline-none transition focus:border-rose/60"
            />
          </div>

          <p className="mt-3 text-[9.5px] leading-relaxed text-muted">
            Paid pack pricing varies by platform. This rate is a planning
            estimate, editable per show, and stays separate from your saved
            wallet credits.
          </p>
          </Card>
        )}

        <Card className="p-5 md:col-span-2">
          <div className="flex items-start gap-2.5">
            <Info
              size={14}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0 text-muted"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] font-semibold">
                {simple
                  ? "Only the apps linked to this show are shown."
                  : "How free votes count"}
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                {simple
                  ? "Switch shows to see another app's balance. All wallet values are saved in this browser."
                  : "Wallet credits are converted per vote type. When an app supports both pre-vote and live, its credits are split by the show's vote weights and converted at each app's rate. Live-only apps use their live rate. Mnet Plus adds direct ad votes only when M Countdown is selected."}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {!simple && (
        <p className="px-1 text-[10px] leading-relaxed text-muted">
          Wallet conversions and farming caps follow the 2026 app routines. Each
          wallet is capped at a realistic planning maximum. Paid top-up rates are
          editable planning estimates. The monthly budget is a cap; each show
          uses its own allocation.
        </p>
      )}
    </div>
  );
}

function WalletCard({
  id,
  credits,
  show,
  isRelevant,
  onChange,
}: {
  id: PlatformId;
  credits: number;
  show: Show;
  isRelevant: boolean;
  onChange: (value: number) => void;
}) {
  const platform = PLATFORMS[id];
  const split = platformFreeVotesForShow(id, show, credits);

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border bg-surface p-4 shadow-[0_1px_2px_rgba(37,35,35,0.03)] transition ${
        isRelevant ? "border-rose/35" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">{platform.name}</p>
          <p className="truncate text-[9.5px] text-muted">{platform.venue}</p>
        </div>
        {isRelevant && (
          <span className="shrink-0 rounded-full border border-rose/25 bg-powder/25 px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-ink">
            Used now
          </span>
        )}
      </div>

      <div className="mt-2 space-y-0.5 text-[9px] leading-relaxed text-muted">
        {platform.preVoteCost !== null && (
          <p>
            {platform.preVoteCost} {platform.unit ?? platform.currency} = 1
            pre-vote
          </p>
        )}
        {platform.liveVoteCost !== null && (
          <p>
            {platform.liveVoteCost} {platform.unit ?? platform.currency} = 1
            live vote
          </p>
        )}
      </div>

      <div className="mt-3 rounded-xl border border-line bg-cream/60 p-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.13em] text-muted">
            {platform.currency}
          </p>
          <p className="text-[8px] tabular-nums text-muted">
            max {formatNumber(platform.maxCredits)}
          </p>
        </div>
        <div className="mt-1.5 flex items-center gap-1">
          <button
            type="button"
            aria-label={`Decrease ${platform.name} ${platform.currency}`}
            onClick={() => onChange(Math.max(0, credits - platform.creditStep))}
            disabled={credits <= 0}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-ink/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={13} strokeWidth={1.9} />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={platform.maxCredits}
            step={1}
            value={credits === 0 ? "" : credits}
            onChange={(event) => {
              const next = Number(event.target.value);
              onChange(
                Number.isFinite(next)
                  ? Math.min(
                      platform.maxCredits,
                      Math.max(0, Math.round(next)),
                    )
                  : 0,
              );
            }}
            onFocus={(event) => event.target.select()}
            aria-label={`${platform.name} ${platform.currency}`}
            className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-surface px-1 text-center text-[16px] font-medium tabular-nums outline-none transition focus:border-rose/60"
            placeholder="0"
          />
          <button
            type="button"
            aria-label={`Increase ${platform.name} ${platform.currency}`}
            onClick={() =>
              onChange(
                Math.min(
                  platform.maxCredits,
                  credits + platform.creditStep,
                ),
              )
            }
            disabled={credits >= platform.maxCredits}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink transition hover:border-ink/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={13} strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-2.5">
        <div>
          <p className="text-[8.5px] uppercase tracking-[0.13em] text-muted">
            Pre-votes
          </p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {platform.preVoteCost === null
              ? "—"
              : formatNumber(split.preVote)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[8.5px] uppercase tracking-[0.13em] text-muted">
            Live votes
          </p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {platform.liveVoteCost === null
              ? "—"
              : formatNumber(split.liveVote)}
          </p>
        </div>
      </div>

      <p className="mt-2 flex items-start gap-1 text-[9px] leading-relaxed text-muted">
        <Megaphone
          size={10}
          strokeWidth={1.8}
          className="mt-0.5 shrink-0"
          aria-hidden="true"
        />
        {platform.farmingTip}
      </p>
    </div>
  );
}

function DirectWalletCard({
  isRelevant,
  showShort,
}: {
  isRelevant: boolean;
  showShort: string;
}) {
  const platform = PLATFORMS.mnetplus;

  return (
    <div
      className={`flex h-full flex-col rounded-2xl border bg-surface p-4 shadow-[0_1px_2px_rgba(37,35,35,0.03)] transition sm:col-span-2 ${
        isRelevant ? "border-rose/35" : "border-line"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold">{platform.name}</p>
          <p className="text-[9.5px] text-muted">{platform.venue}</p>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-cream px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.1em] text-muted">
          Direct only
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-dashed border-line bg-cream/60 p-3">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.13em] text-muted">
          No saved credits
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-ink/75">
          {platform.directNote}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-2.5">
        <div>
          <p className="text-[8.5px] uppercase tracking-[0.13em] text-muted">
            Pre
          </p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {platform.directPreVotes ?? 0}
          </p>
        </div>
        <div>
          <p className="text-[8.5px] uppercase tracking-[0.13em] text-muted">
            Live
          </p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {platform.directLiveVotes ?? 0}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[8.5px] uppercase tracking-[0.13em] text-muted">
            Daily
          </p>
          <p className="mt-0.5 text-[15px] font-semibold tabular-nums">
            {platform.directDailyVotes ?? 0}
          </p>
        </div>
      </div>

      <p className="mt-2 text-[9px] leading-relaxed text-muted">
        {isRelevant
          ? `Auto-applied to ${showShort}.`
          : "Auto-applied only when M Countdown is selected."}
      </p>
    </div>
  );
}
