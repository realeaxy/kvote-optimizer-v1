"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, Vote } from "lucide-react";
import {
  EUR_PER_USD,
  MAX_BUDGET,
  MAX_PAID_RATE,
  MIN_PAID_RATE,
  PLATFORMS,
  PRESET_GROUPS_BY_ID,
  SHOW_SLOTS,
} from "@/lib/data";
import { buildRecommendations, paidRateFor, toUsd } from "@/lib/engine";
import type {
  Currency,
  DataStatus,
  PlatformId,
  RivalRole,
  ShowSpend,
  StrengthKey,
  TabId,
} from "@/lib/types";
import { usePersistentState } from "@/hooks/usePersistentState";
import { SimulatorTab } from "@/components/SimulatorTab";
import { SimplePlan } from "@/components/SimplePlan";
import { WalletTab } from "@/components/WalletTab";
import { ShareTab } from "@/components/ShareTab";
import { BottomNav, DesktopNav } from "@/components/BottomNav";
import { GroupSelector } from "@/components/GroupSelector";

export default function Home() {
  const [state, setState] = usePersistentState();
  const [tab, setTab] = useState<TabId>("simulator");
  const [advanced, setAdvanced] = useState(false);

  const budgetUsd = toUsd(state.budget, state.currency);
  const recommendations = useMemo(
    () => buildRecommendations(state),
    [state],
  );
  const selected =
    recommendations.find((item) => item.show.id === state.showId) ??
    recommendations[0];
  const show = selected.show;
  const targetProjection = selected.projection;
  const cutoffProjection = selected.cutoff;
  const eligible = selected.eligible;
  const stepProjection = eligible ? targetProjection : cutoffProjection;
  const target = state.rivals.target;
  const cutoff = state.rivals.cutoff;
  const paidRate = paidRateFor(state, show);
  const freeVotes = targetProjection.votePlan.free;
  const showSpend = state.spend[show.id] ?? 0;
  const totalSpend = Object.values(state.spend).reduce(
    (sum, amount) => sum + amount,
    0,
  );
  const remainingBudget = Math.max(0, state.budget - totalSpend);
  const slots = state.slots[show.id] ?? SHOW_SLOTS[show.id];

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
        : previous,
    );
  };

  const updateRivalStrength = (
    role: RivalRole,
    key: StrengthKey,
    value: number,
  ) => {
    setState((previous) => ({
      ...previous,
      rivals: {
        ...previous.rivals,
        [role]: {
          ...previous.rivals[role],
          strengths: { ...previous.rivals[role].strengths, [key]: value },
        },
      },
    }));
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
            dataStatus: "sample",
            dataUpdatedAt: null,
          }
        : { ...previous, groupKey, groupName },
    );
  };

  const updateRival = (role: RivalRole, key: string, name: string) => {
    const preset = PRESET_GROUPS_BY_ID[key];
    setState((previous) => ({
      ...previous,
      rivals: {
        ...previous.rivals,
        [role]: preset
          ? {
              key,
              name,
              strengths: { ...preset.profile.strengths },
            }
          : { ...previous.rivals[role], key, name },
      },
      ...(preset ? { dataStatus: "sample" as const, dataUpdatedAt: null } : {}),
    }));
  };

  const updateSlots = (value: number) =>
    setState((previous) => ({
      ...previous,
      slots: {
        ...previous.slots,
        [show.id]: Math.min(10, Math.max(1, Math.round(value))),
      },
    }));

  const scaleSpend = (spend: ShowSpend, budget: number): ShowSpend => {
    const total = Object.values(spend).reduce((sum, amount) => sum + amount, 0);
    if (total <= budget || total === 0) return spend;
    const factor = budget / total;
    return Object.fromEntries(
      Object.entries(spend).map(([id, amount]) => [
        id,
        Math.round(amount * factor * 100) / 100,
      ]),
    ) as ShowSpend;
  };

  const updateCurrency = (currency: Currency) =>
    setState((previous) => {
      if (previous.currency === currency) return previous;
      const factor = currency === "EUR" ? EUR_PER_USD : 1 / EUR_PER_USD;
      const convert = (value: number) =>
        Math.round(value * factor * 100) / 100;
      const nextBudget = Math.min(
        MAX_BUDGET,
        Math.max(0, convert(previous.budget)),
      );
      const convertedSpend = Object.fromEntries(
        Object.entries(previous.spend).map(([id, amount]) => [
          id,
          convert(amount),
        ]),
      ) as ShowSpend;
      return {
        ...previous,
        currency,
        budget: nextBudget,
        spend: scaleSpend(convertedSpend, nextBudget),
      };
    });

  const updateBudget = (value: number) =>
    setState((previous) => {
      const nextBudget = Math.min(MAX_BUDGET, Math.max(0, value));
      return {
        ...previous,
        budget: nextBudget,
        spend: scaleSpend(previous.spend, nextBudget),
      };
    });

  const updateShowSpend = (value: number) =>
    setState((previous) => {
      const otherSpend = Object.entries(previous.spend).reduce(
        (sum, [id, amount]) => (id === show.id ? sum : sum + amount),
        0,
      );
      const max = Math.max(0, previous.budget - otherSpend);
      return {
        ...previous,
        spend: {
          ...previous.spend,
          [show.id]:
            Math.round(Math.min(max, Math.max(0, value)) * 100) / 100,
        },
      };
    });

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

  const updateDataStatus = (status: DataStatus) =>
    setState((previous) => ({
      ...previous,
      dataStatus: status,
      dataUpdatedAt: status === "verified" ? new Date().toISOString() : null,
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
        {tab !== "share" && (
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setAdvanced((previous) => !previous)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[10px] font-semibold text-muted transition hover:border-ink/20 hover:text-ink"
            >
              <SlidersHorizontal size={12} strokeWidth={1.8} aria-hidden="true" />
              {advanced ? "Simple view" : "Advanced view"}
            </button>
          </div>
        )}

        {tab === "simulator" &&
          (advanced ? (
            <SimulatorTab
              projection={stepProjection}
              targetProjection={targetProjection}
              cutoffProjection={cutoffProjection}
              eligible={eligible}
              recommendations={recommendations}
              currency={state.currency}
              monthlyBudget={state.budget}
              showSpend={showSpend}
              remainingBudget={remainingBudget}
              paidRate={paidRate}
              slots={slots}
              groupName={state.groupName.trim() || "Custom group"}
              groupKey={state.groupKey}
              strengths={state.strengths}
              target={target}
              cutoff={cutoff}
              onShowChange={(id) =>
                setState((previous) => ({ ...previous, showId: id }))
              }
              onShowSpendChange={updateShowSpend}
              onSlotsChange={updateSlots}
              onStrengthChange={updateStrength}
              onGroupChange={updateGroup}
              onRivalChange={updateRival}
              onRivalStrengthChange={updateRivalStrength}
              onGoToWallet={() => setTab("wallet")}
              dataStatus={state.dataStatus}
              dataUpdatedAt={state.dataUpdatedAt}
              onDataStatusChange={updateDataStatus}
            />
          ) : (
            <SimplePlan
              projection={targetProjection}
              recommendations={recommendations}
              currency={state.currency}
              monthlyBudget={state.budget}
              showSpend={showSpend}
              remainingBudget={remainingBudget}
              paidRate={paidRate}
              groupName={state.groupName.trim() || "Custom group"}
              strengths={state.strengths}
              rival={target}
              onShowChange={(id) =>
                setState((previous) => ({ ...previous, showId: id }))
              }
              onShowSpendChange={updateShowSpend}
              onBudgetChange={updateBudget}
              onStrengthChange={(key, value) =>
                updateStrength("you", key, value)
              }
              onRivalChange={(key, name) =>
                updateRival("target", key, name)
              }
              onRivalStrengthChange={(key, value) =>
                updateRivalStrength("target", key, value)
              }
              onGoToWallet={() => setTab("wallet")}
              onToggleAdvanced={() => setAdvanced(true)}
              dataStatus={state.dataStatus}
              dataUpdatedAt={state.dataUpdatedAt}
              onDataStatusChange={updateDataStatus}
            />
          ))}

        {tab === "wallet" && (
          <WalletTab
            currency={state.currency}
            budget={state.budget}
            budgetUsd={budgetUsd}
            showSpend={showSpend}
            remainingBudget={remainingBudget}
            spend={state.spend}
            paidRate={paidRate}
            free={state.free}
            freeVotes={freeVotes}
            show={show}
            onCurrencyChange={updateCurrency}
            onBudgetChange={updateBudget}
            onPaidRateChange={updatePaidRate}
            onFreeChange={updateFree}
            simple={!advanced}
          />
        )}

        {tab === "share" && (
          <ShareTab
            groupName={state.groupName}
            groupKey={state.groupKey}
            targetName={state.rivals.target.name}
            selectedShowId={state.showId}
            recommendations={recommendations}
            dataStatus={state.dataStatus}
            dataUpdatedAt={state.dataUpdatedAt}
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
