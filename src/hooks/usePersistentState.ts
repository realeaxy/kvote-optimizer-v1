"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_STATE,
  MAX_ALLOCATION,
  MAX_BUDGET,
  MAX_WALLET_CREDITS,
  PLATFORM_ORDER,
  PRESET_GROUPS,
  PRESET_GROUPS_BY_ID,
  SHOWS,
} from "@/lib/data";
import type { AppState, FreeCredits, StrengthKey } from "@/lib/types";

const STORAGE_KEY = "kvote-optimizer:v3";
const LEGACY_KEYS = ["kvote-optimizer:v2", "kvote-optimizer:v1"];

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
          MAX_WALLET_CREDITS,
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
  const rivalFallback = groupProfile?.rival ?? DEFAULT_STATE.competitor;

  return {
    ...DEFAULT_STATE,
    ...parsed,
    groupName: group.name,
    groupKey: group.id,
    showId:
      SHOWS.find((show) => show.id === parsed.showId)?.id ??
      DEFAULT_STATE.showId,
    currency: parsed.currency === "EUR" ? "EUR" : "USD",
    budget: asNumber(parsed.budget, DEFAULT_STATE.budget, 0, MAX_BUDGET),
    allocation: asNumber(
      parsed.allocation,
      DEFAULT_STATE.allocation,
      0,
      MAX_ALLOCATION,
    ),
    free,
    strengths: mergeStrengths(parsed.strengths, strengthsFallback),
    competitor: mergeStrengths(parsed.competitor, rivalFallback),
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
        // v3 introduces the 2026 wallet currencies. Non-wallet settings are
        // preserved; legacy wallet keys are reset to the new defaults.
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
