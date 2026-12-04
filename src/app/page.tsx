"use client";

import { useEffect, useMemo, useState } from "react";
import { Vote } from "lucide-react";
import {
  EUR_PER_USD,
  MAX_ALLOCATION,
  MAX_BUDGET,
  MAX_PAID_RATE,
  MIN_PAID_RATE,
  PLATFORMS,
  PRESET_GROUPS_BY_ID,
  SHOWS_BY_ID,
} from "@/lib/data";
import {
  availableVotes,
  buildRecommendations,
  freeVotesForShow,
  paidRateFor,
  project,
  toUsd,
} from "@/lib/engine";
import type { Currency, PlatformId, StrengthKey, TabId } from "@/lib/types";
import { usePersistentState } from "@/hooks/usePersistentState";
import { SimulatorTab } from "@/components/SimulatorTab";
import { WalletTab } from "@/components/WalletTab";
import { ShareTab } from "@/components/ShareTab";
import { BottomNav, DesktopNav } from "@/components/BottomNav";
import { GroupSelector } from "@/components/GroupSelector";

export default function Home() {
  const [state, setState] = usePersistentState();
  const [tab, setTab] = useState<TabId>("simulator");

  const budgetUsd = toUsd(state.budget, state.currency);
  const show = SHOWS_BY_ID[state.showId];
  const paidRate = paidRateFor(state, show);
  const freeVotes = freeVotesForShow(state.free, show);
  const available = availableVotes(state.free, budgetUsd, show, paidRate);
  const votes = Math.min(available, MAX_ALLOCATION);

  const projection = useMemo(
    () =>
      project(
        show,
        state.strengths,
        state.competitor,
        votes,
        freeVotes,
        paidRate,
      ),
    [show, state.strengths, state.competitor, votes, freeVotes, paidRate],
  );

  const recommendations = useMemo(
    () => buildRecommendations(state, budgetUsd),
    [state, budgetUsd],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  const updateFree = (platform: PlatformId, value: number) => {
    const maxCredits = PLATFORMS[platform].maxCredits;
    setState((previous) => ({
      ...previous,
      free: {
        ...previous.free,
        [platform]: Math.min(maxCredits, Math.max(0, Math.round(value))),
      },
    }));
  };

  const updateStrength = (
    side: "you" | "rival",
    key: StrengthKey,
    value: number,
  ) => {
    setState((previous) =>
      side === "you"
        ? {
            ...previous,
            strengths: { ...previous.strengths, [key]: value },
          }
        : {
            ...previous,
            competitor: { ...previous.competitor, [key]: value },
          },
    );
  };

  const updateGroup = (groupKey: string, groupName: string) => {
    const preset = PRESET_GROUPS_BY_ID[groupKey];
    setState((previous) =>
      preset
        ? {
            ...previous,
            groupKey,
            groupName,
            strengths: { ...preset.profile.strengths },
          }
        : { ...previous, groupKey, groupName },
    );
  };

  const updateRival = (rivalKey: string, rivalName: string) => {
    const preset = PRESET_GROUPS_BY_ID[rivalKey];
    setState((previous) =>
      preset
        ? {
            ...previous,
            rivalKey,
            rivalName,
            competitor: { ...preset.profile.strengths },
          }
        : { ...previous, rivalKey, rivalName },
    );
  };

  const updateCurrency = (currency: Currency) =>
    setState((previous) => {
      if (previous.currency === currency) return previous;
      const converted =
        currency === "EUR"
          ? previous.budget * EUR_PER_USD
          : previous.budget / EUR_PER_USD;
      return {
        ...previous,
        currency,
        budget: Math.min(
          MAX_BUDGET,
          Math.max(0, Math.round(converted * 100) / 100),
        ),
      };
    });

  const updateBudget = (value: number) =>
    setState((previous) => ({
      ...previous,
      budget: Math.min(MAX_BUDGET, Math.max(0, value)),
    }));

  const updatePaidRate = (value: number) =>
    setState((previous) => ({
      ...previous,
      paidRates: {
        ...previous.paidRates,
        [show.id]: Math.min(
          MAX_PAID_RATE,
          Math.max(MIN_PAID_RATE, Math.round(value)),
        ),
      },
    }));

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 pb-32 pt-6 md:max-w-6xl md:px-6 md:pb-14 md:pt-8 lg:px-8">
      <header className="mb-6 md:mb-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 md:gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white shadow-[0_4px_12px_-6px_rgba(37,35,35,0.8)] md:h-10 md:w-10">
              <Vote size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[14px] font-semibold leading-tight tracking-[-0.01em] md:text-[15px]">
                K-Vote Optimizer
              </p>
              <p className="mt-0.5 text-[10px] text-muted">
                Vote strategy, simplified
              </p>
            </div>
          </div>

          <div className="hidden w-[292px] shrink-0 md:block lg:w-[320px]">
            <GroupSelector
              value={{ key: state.groupKey, name: state.groupName }}
              onChange={updateGroup}
            />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted md:hidden">
            <span className="h-1.5 w-1.5 rounded-full bg-rose" />
            V1
          </span>
        </div>

        <div className="mt-4 md:hidden">
          <GroupSelector
            value={{ key: state.groupKey, name: state.groupName }}
            onChange={updateGroup}
          />
        </div>

        <div className="mt-5 hidden items-center justify-between gap-4 md:flex">
          <DesktopNav active={tab} onChange={setTab} />
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-rose" />
              V1
            </span>
            <p className="text-[9.5px] font-medium uppercase tracking-[0.16em] text-muted">
              December 2026 · Music show cycle
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {tab === "simulator" && (
          <SimulatorTab
            projection={projection}
            recommendations={recommendations}
            freeVotes={freeVotes}
            currency={state.currency}
            budget={state.budget}
            paidRate={paidRate}
            groupName={state.groupName.trim() || "Custom group"}
            groupKey={state.groupKey}
            rivalName={state.rivalName.trim() || "Main rival"}
            rivalKey={state.rivalKey}
            strengths={state.strengths}
            competitor={state.competitor}
            onShowChange={(id) =>
              setState((previous) => ({ ...previous, showId: id }))
            }
            onBudgetChange={updateBudget}
            onCurrencyChange={updateCurrency}
            onStrengthChange={updateStrength}
            onGroupChange={updateGroup}
            onRivalChange={updateRival}
          />
        )}

        {tab === "wallet" && (
          <WalletTab
            currency={state.currency}
            budget={state.budget}
            budgetUsd={budgetUsd}
            paidRate={paidRate}
            free={state.free}
            freeVotes={freeVotes}
            show={show}
            onCurrencyChange={updateCurrency}
            onBudgetChange={updateBudget}
            onPaidRateChange={updatePaidRate}
            onFreeChange={updateFree}
          />
        )}

        {tab === "share" && (
          <ShareTab
            groupName={state.groupName}
            groupKey={state.groupKey}
            rivalName={state.rivalName}
            selectedShowId={state.showId}
            recommendations={recommendations}
          />
        )}
      </main>

      <footer className="mt-8 pb-1 text-center text-[9.5px] leading-relaxed text-muted md:mt-10">
        Fan-made planning tool · Illustrative estimates, not affiliated with
        broadcasters or voting apps.
      </footer>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 bg-gradient-to-t from-cream via-cream/95 to-transparent md:hidden"
      />

      <BottomNav active={tab} onChange={setTab} />
    </div>
  );
}
