import type { Status } from "./types";

type StatusMeta = {
  label: string;
  eyebrow: string;
  dot: string;
  badge: string;
  banner: string;
};

export const STATUS_META: Record<Status, StatusMeta> = {
  blocked: {
    label: "Blocked",
    eyebrow: "Low chance",
    dot: "bg-danger",
    badge: "border-danger/20 bg-danger-soft text-danger",
    banner: "border-danger/20 bg-danger-soft text-danger",
  },
  push: {
    label: "Push needed",
    eyebrow: "Push needed",
    dot: "bg-amber",
    badge: "border-amber/20 bg-amber-soft text-amber",
    banner: "border-amber/20 bg-amber-soft text-amber",
  },
  invest: {
    label: "Invest",
    eyebrow: "High ROI",
    dot: "bg-sage",
    badge: "border-sage/20 bg-sage-soft text-sage",
    banner: "border-sage/20 bg-sage-soft text-sage",
  },
};
