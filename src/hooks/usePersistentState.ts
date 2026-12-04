"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_STATE,
  MAX_BUDGET,
  MAX_PAID_RATE,
  MIN_PAID_RATE,
  PLATFORM_ORDER,
  PLATFORMS,
  PRESET_GROUPS,
  PRESET_GROUPS_BY_ID,
  SHOWS,
} from "@/lib/data";
import type {
  AppState,
  FreeCredits,
  PaidRates,
  ShowSpend,
  StrengthKey,
} from "@/lib/types";

const STORAGE_KEY = "kvote-optimizer:v5";
const LEGACY_KEYS = [
  "kvote-optimizer:v4",
  "kvote-optimizer:v3",
  "kvote-optimizer:v2",
  "kvote-optimizer:v1",
];

function asNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function mergeStrengths(
  value: Partial<Record<StrengthKey, number>> | undefined,
  fallback: Record<StrengthKey, number>,
): Record<StrengthKey, number> {
  return {
    digital: asNumber(value?.digital, fallback.digital, 0, 100),
    physical: asNumber(value?.physical, fallback.physical, 0, 100),
    sns: asNumber(value?.sns, fallback.sns, 0, 100),
    preVote: asNumber(value?.preVote, fallback.preVote, 0, 100),
  };
}

function mergeState(
  parsed: Partial<AppState>,
  options: { resetWallet?: boolean } = {},
): AppState {
  const free = PLATFORM_ORDER.reduce((accumulator, id) => {
    accumulator[id] = options.resetWallet
      ? DEFAULT_STATE.free[id]
      : asNumber(
          parsed.free?.[id],
          DEFAULT_STATE.free[id],
          0,
          PLATFORMS[id].maxCredits,
        );
    return accumulator;
  }, {} as FreeCredits);

  const storedKey =
    typeof parsed.groupKey === "string" ? parsed.groupKey : undefined;
  const isCustom = storedKey === "custom";
  const rawName = typeof parsed.groupName === "string" ? parsed.groupName : "";
  const storedName = rawName.trim()
    ? rawName
    : isCustom
      ? ""
      : DEFAULT_STATE.groupName;
  const preset = storedKey
    ? PRESET_GROUPS.find((group) => group.id === storedKey)
    : undefined;
  const matchedPreset = PRESET_GROUPS.find(
    (group) => group.name.toLowerCase() === storedName.trim().toLowerCase(),
  );
  const group =
    preset ??
    (isCustom
      ? { id: "custom", name: storedName }
      : (matchedPreset ?? { id: "custom", name: storedName }));

  const groupProfile =
    group.id !== "custom" ? PRESET_GROUPS_BY_ID[group.id]?.profile : undefined;
  const strengthsFallback = groupProfile?.strengths ?? DEFAULT_STATE.strengths;

  const storedRivalKey =
    typeof parsed.rivalKey === "string" ? parsed.rivalKey : undefined;
  const isCustomRival = storedRivalKey === "custom" || !storedRivalKey;
  const rawRivalName =
    typeof parsed.rivalName === "string" ? parsed.rivalName : "";
  const rivalPreset = storedRivalKey
    ? PRESET_GROUPS.find((item) => item.id === storedRivalKey)
    : undefined;
  const rivalName = rawRivalName.trim()
    ? rawRivalName
    : isCustomRival
      ? "Main rival"
      : DEFAULT_STATE.rivalName;
  const rival = rivalPreset
    ? { id: rivalPreset.id, name: rivalPreset.name }
    : { id: "custom", name: rivalName };
  const rivalFallback =
    rivalPreset?.profile.strengths ?? DEFAULT_STATE.competitor;

  const paidRates = SHOWS.reduce((accumulator, show) => {
    accumulator[show.id] = asNumber(
      parsed.paidRates?.[show.id],
      show.paidVotesPerUsd,
      MIN_PAID_RATE,
      MAX_PAID_RATE,
    );
    return accumulator;
  }, {} as PaidRates);

  const budget = asNumber(parsed.budget, DEFAULT_STATE.budget, 0, MAX_BUDGET);
  const rawSpend = SHOWS.reduce((accumulator, show) => {
    accumulator[show.id] = asNumber(
      parsed.spend?.[show.id],
      0,
      0,
      MAX_BUDGET,
    );
    return accumulator;
  }, {} as ShowSpend);
  const rawSpendTotal = Object.values(rawSpend).reduce(
    (sum, value) => sum + value,
    0,
  );
  const spendFactor =
    rawSpendTotal > budget && rawSpendTotal > 0 ? budget / rawSpendTotal : 1;
  const spend = SHOWS.reduce((accumulator, show) => {
    accumulator[show.id] =
      Math.round(rawSpend[show.id] * spendFactor * 100) / 100;
    return accumulator;
  }, {} as ShowSpend);

  return {
    ...DEFAULT_STATE,
    ...parsed,
    groupName: group.name,
    groupKey: group.id,
    rivalName: rival.name,
    rivalKey: rival.id,
    showId:
      SHOWS.find((show) => show.id === parsed.showId)?.id ??
      DEFAULT_STATE.showId,
    currency: parsed.currency === "EUR" ? "EUR" : "USD",
    budget,
    spend,
    free,
    strengths: mergeStrengths(parsed.strengths, strengthsFallback),
    competitor: mergeStrengths(parsed.competitor, rivalFallback),
    paidRates,
  };
}

export function usePersistentState() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const current = window.localStorage.getItem(STORAGE_KEY);
      const legacy = current
        ? null
        : LEGACY_KEYS.map((key) => window.localStorage.getItem(key)).find(
            (value) => Boolean(value),
          );
      const raw = current ?? legacy;

      if (raw) {
        // v5 adds per-show budget allocations so the monthly budget is a shared
        // cap, not an automatic full spend on one show. Older settings are
        // preserved; a missing allocation starts at 0.
        setState(
          mergeState(JSON.parse(raw) as Partial<AppState>, {
            resetWallet: !current,
          }),
        );
      }
    } catch {
      // Corrupt or unavailable storage — keep the demo defaults.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be full or disabled; the app stays usable in memory.
    }
  }, [state, hydrated]);

  return [state, setState, hydrated] as const;
}
