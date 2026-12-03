"use client";

import { Share2, SlidersHorizontal, Wallet } from "lucide-react";
import type { TabId } from "@/lib/types";

const TABS: {
  id: TabId;
  label: string;
  icon: typeof Wallet;
}[] = [
  { id: "simulator", label: "Simulator", icon: SlidersHorizontal },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "share", label: "Share", icon: Share2 },
];

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-4 pb-[max(env(safe-area-inset-bottom),14px)] md:hidden"
    >
      <div className="rounded-2xl border border-line bg-surface/95 p-1.5 shadow-[0_18px_50px_-26px_rgba(37,35,35,0.55)] backdrop-blur-xl">
        <div className="grid grid-cols-3 gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-ink text-white shadow-[0_6px_18px_-12px_rgba(37,35,35,0.9)]"
                    : "text-muted hover:bg-cream hover:text-ink"
                }`}
              >
                <Icon
                  size={17}
                  strokeWidth={isActive ? 1.9 : 1.7}
                  aria-hidden="true"
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export function DesktopNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <nav
      aria-label="Primary"
      className="hidden items-center gap-1 rounded-full border border-line bg-surface p-1 shadow-[0_1px_2px_rgba(37,35,35,0.03)] md:inline-flex"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold transition-colors ${
              isActive
                ? "bg-ink text-white"
                : "text-muted hover:bg-cream hover:text-ink"
            }`}
          >
            <Icon
              size={14}
              strokeWidth={isActive ? 1.9 : 1.7}
              aria-hidden="true"
            />
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}
