import type { Status } from "./types";

type StatusMeta = {
  label: string;
  eyebrow: string;
  dot: string;
  badge: string;
  banner: string;
};

export const STATUS_META: Record<Status, StatusMeta> = {
  behind: {
    label: "Rival ahead",
    eyebrow: "Fandom edge",
    dot: "bg-danger",
    badge: "border-danger/20 bg-danger-soft text-danger",
    banner: "border-danger/20 bg-danger-soft text-danger",
  },
  close: {
    label: "Too close",
    eyebrow: "Too close to call",
    dot: "bg-amber",
    badge: "border-amber/20 bg-amber-soft text-amber",
    banner: "border-amber/20 bg-amber-soft text-amber",
  },
  ahead: {
    label: "You ahead",
    eyebrow: "Fandom edge",
    dot: "bg-sage",
    badge: "border-sage/20 bg-sage-soft text-sage",
    banner: "border-sage/20 bg-sage-soft text-sage",
  },
};
