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
  SHOW_SLOTS,
} from "@/lib/data";
import type {
  AppState,
  FreeCredits,
  PaidRates,
  RivalProfile,
  ShowSpend,
  SlotCounts,
  StrengthKey,
} from "@/lib/types";

const STORAGE_KEY = "kvote-optimizer:v7";
const LEGACY_KEYS = [
  "kvote-optimizer:v6",
  "kvote-optimizer:v5",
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

function mergeRival(
  value: Partial<RivalProfile> | undefined,
  fallback: RivalProfile,
  legacyName: string | undefined,
  legacyKey: string | undefined,
  defaultName: string,
): RivalProfile {
  const name =
    typeof value?.name === "string" && value.name.trim()
      ? value.name
      : legacyName?.trim() || defaultName;
  const key =
    typeof value?.key === "string" && value.key
      ? value.key
      : legacyKey || fallback.key;
  return {
    name,
    key,
    strengths: mergeStrengths(value?.strengths, fallback.strengths),
  };
}

function mergeState(
  parsed: Partial<AppState>,
  options: { resetWallet?: boolean } = {},
): AppState {
  const legacy = parsed as Partial<AppState> & {
    competitor?: Partial<Record<StrengthKey, number>>;
    rivalName?: string;
    rivalKey?: string;
  };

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

  const legacyStrengths = mergeStrengths(
    legacy.competitor,
    DEFAULT_STATE.rivals.target.strengths,
  );
  const targetFallback: RivalProfile = {
    ...DEFAULT_STATE.rivals.target,
    strengths: legacyStrengths,
  };
  const cutoffFallback: RivalProfile = {
    ...DEFAULT_STATE.rivals.cutoff,
    strengths: mergeStrengths(
      legacy.competitor,
      DEFAULT_STATE.rivals.cutoff.strengths,
    ),
  };

  const rivals = {
    target: mergeRival(
      parsed.rivals?.target,
      targetFallback,
      legacy.rivalName,
      legacy.rivalKey,
      "Main rival",
    ),
    cutoff: mergeRival(
      parsed.rivals?.cutoff,
      cutoffFallback,
      undefined,
      undefined,
      "Cutoff rival",
    ),
  };

  const paidRates = SHOWS.reduce((accumulator, show) => {
    accumulator[show.id] = asNumber(
      parsed.paidRates?.[show.id],
      show.paidVotesPerUsd,
      MIN_PAID_RATE,
      MAX_PAID_RATE,
    );
    return accumulator;
  }, {} as PaidRates);

  const slots = SHOWS.reduce((accumulator, show) => {
    accumulator[show.id] = asNumber(
      parsed.slots?.[show.id],
      SHOW_SLOTS[show.id],
      1,
      10,
    );
    return accumulator;
  }, {} as SlotCounts);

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
    rivals,
    showId:
      SHOWS.find((show) => show.id === parsed.showId)?.id ??
      DEFAULT_STATE.showId,
    currency: parsed.currency === "EUR" ? "EUR" : "USD",
    budget,
    spend,
    free,
    strengths: mergeStrengths(parsed.strengths, strengthsFallback),
    paidRates,
    slots,
    dataStatus: parsed.dataStatus === "verified" ? "verified" : "sample",
    dataUpdatedAt:
      typeof parsed.dataUpdatedAt === "string" ? parsed.dataUpdatedAt : null,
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
        // v7 adds a data-trust flag. Existing states keep their values and
        // start as "sample" until the user marks the numbers as verified.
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
