import type { Currency } from "./types";
import { EUR_PER_USD } from "./data";

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function formatCompact(value: number): string {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    return `${millions.toFixed(millions >= 10 ? 0 : 1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    const thousands = value / 1_000;
    return `${thousands.toFixed(thousands >= 100 ? 0 : 1).replace(/\.0$/, "")}k`;
  }
  return `${Math.round(value)}`;
}

export function formatMoney(
  usd: number,
  currency: Currency,
  options: { compact?: boolean } = {},
): string {
  const value = currency === "USD" ? usd : usd * EUR_PER_USD;
  const maximumFractionDigits = options.compact || value >= 100 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Format an amount already expressed in the selected currency. */
export function formatLocalMoney(value: number, currency: Currency): string {
  const maximumFractionDigits = value >= 100 ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatSigned(value: number, digits = 1): string {
  const fixed = Math.abs(value) < 0.05 ? 0 : value;
  return `${fixed > 0 ? "+" : ""}${fixed.toFixed(digits)}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "strategy"
  );
}
