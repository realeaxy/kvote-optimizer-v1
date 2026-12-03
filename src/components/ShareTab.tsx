"use client";

import { useRef, useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";
import type { ShowRecommendation } from "@/lib/types";
import { bestAndSkip } from "@/lib/engine";
import { slugify } from "@/lib/format";
import { Card, Eyebrow, StatusBadge } from "./ui";
import { StrategyCard } from "./StrategyCard";
import { Monogram } from "./Monogram";

export function ShareTab({
  groupName,
  groupKey,
  recommendations,
  allocatedVotes,
}: {
  groupName: string;
  groupKey: string;
  recommendations: ShowRecommendation[];
  allocatedVotes: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { best, skips } = bestAndSkip(recommendations);
  const displayName = groupName.trim() || "Custom group";

  async function downloadCard() {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    setError(null);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: "#252323",
      });
      const link = document.createElement("a");
      link.download = `kvote-strategy-${slugify(displayName)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (exportError) {
      console.error(exportError);
      setError("Couldn't export the card. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="kv-fade">
      <div className="grid gap-5 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)] md:items-start md:gap-6 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-6">
          <div className="mx-auto w-full max-w-[350px]">
            <div className="mb-3 flex items-center justify-between lg:mb-4">
              <div>
                <Eyebrow>Strategy card</Eyebrow>
                <p className="mt-1 text-[11.5px] text-muted">
                  Editorial summary for X
                </p>
              </div>
              <StatusBadge status={best.projection.status} />
            </div>
            <StrategyCard
              ref={cardRef}
              groupName={displayName}
              best={best}
              skips={skips}
              allocatedVotes={allocatedVotes}
            />
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:gap-5">
          <Card className="order-2 p-4 md:order-1">
            <div className="flex items-center gap-3">
              <Monogram name={displayName} size="md" tone="ink" />
              <div className="min-w-0 flex-1">
                <Eyebrow>Selected group</Eyebrow>
                <p className="mt-0.5 truncate text-[14px] font-semibold tracking-tight">
                  {displayName}
                </p>
              </div>
              <span className="rounded-full border border-line bg-cream px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                {groupKey === "custom" ? "Custom" : "Dec 2026"}
              </span>
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted">
              Switch artists with the group selector at the top of the app. The
              monogram and name update everywhere, including the exported card.
            </p>
          </Card>

          <div className="order-1 md:order-2">
            <button
              type="button"
              onClick={downloadCard}
              disabled={downloading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink px-5 py-4 text-[13px] font-semibold text-white transition hover:bg-[#353131] active:scale-[0.995] disabled:cursor-wait disabled:opacity-70"
            >
              {downloading ? (
                <Loader2 size={16} strokeWidth={1.9} className="animate-spin" />
              ) : (
                <Download size={16} strokeWidth={1.9} />
              )}
              {downloading ? "Rendering card…" : "Download Strategy Card"}
            </button>
            <p className="mt-2 text-center text-[10px] text-muted">
              PNG · 3× resolution · ready to post on X
            </p>
            {error && (
              <p
                role="alert"
                className="mt-1 text-center text-[10.5px] text-danger"
              >
                {error}
              </p>
            )}
          </div>

          <Card className="order-3 p-4">
            <div className="flex items-start gap-2.5">
              <Share2
                size={14}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-muted"
                aria-hidden="true"
              />
              <p className="text-[10.5px] leading-relaxed text-muted">
                <span className="font-semibold text-ink">
                  How the pick is made.
                </span>{" "}
                Every show is scored with your strengths, vote allocation and
                official category weights. The card highlights the highest win
                probability and the shows where extra spending is least likely
                to pay off.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
