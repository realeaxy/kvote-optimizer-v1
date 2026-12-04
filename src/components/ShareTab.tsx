"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Share2 } from "lucide-react";
import type { DataStatus, ShowId, ShowRecommendation } from "@/lib/types";
import { bestPick } from "@/lib/engine";
import { slugify } from "@/lib/format";
import { Card, DataBadge, Eyebrow, StatusBadge } from "./ui";
import { StrategyCard } from "./StrategyCard";
import { Monogram } from "./Monogram";

type FileShareData = {
  files: File[];
  title?: string;
  text?: string;
};

function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return isIOSDevice() || /Android/i.test(navigator.userAgent);
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: string }).name === "AbortError"
  );
}

function canShareFile(file: File): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & {
    canShare?: (data?: FileShareData) => boolean;
    share?: (data?: FileShareData) => Promise<void>;
  };
  if (typeof nav.share !== "function" || typeof nav.canShare !== "function") {
    return false;
  }
  try {
    return nav.canShare({ files: [file] });
  } catch {
    return false;
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(header)?.[1] ?? "image/png";

  if (!header.includes(";base64")) {
    return new Blob([decodeURIComponent(data)], { type: mime });
  }

  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}

export function ShareTab({
  groupName,
  groupKey,
  targetName,
  selectedShowId,
  recommendations,
  dataStatus,
  dataUpdatedAt,
}: {
  groupName: string;
  groupKey: string;
  targetName: string;
  selectedShowId: ShowId;
  recommendations: ShowRecommendation[];
  dataStatus: DataStatus;
  dataUpdatedAt: string | null;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ url: string; file: File } | null>(
    null,
  );
  const best = bestPick(recommendations);
  const selected =
    recommendations.find((item) => item.show.id === selectedShowId) ?? best;
  const displayName = groupName.trim() || "Custom group";
  const canSharePrepared = preview ? canShareFile(preview.file) : false;

  // A generated image is only valid for the current card content.
  useEffect(() => {
    setPreview(null);
  }, [recommendations, displayName]);

  async function sharePrepared() {
    if (!preview) return;
    const nav = navigator as Navigator & {
      share?: (data?: FileShareData) => Promise<void>;
    };
    if (typeof nav.share !== "function") return;

    try {
      await nav.share({
        files: [preview.file],
        title: "K-Vote Optimizer strategy card",
        text: `${displayName} · vote plan`,
      });
      setPreview(null);
      setError(null);
    } catch (shareError) {
      if (isAbortError(shareError)) return;
      setError(
        "Couldn't open the share sheet. Long-press the image below to save it.",
      );
    }
  }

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
      const fileName = `kvote-strategy-${slugify(displayName)}.png`;
      const blob = dataUrlToBlob(dataUrl);
      const file = new File([blob], fileName, { type: "image/png" });
      const mobile = isMobileDevice();
      const nav = navigator as Navigator & {
        canShare?: (data?: FileShareData) => boolean;
        share?: (data?: FileShareData) => Promise<void>;
      };

      // On iOS/Android, the native share sheet can save the PNG to Photos or
      // Files. This is the reliable path on iOS, where anchor downloads of
      // generated data URLs are often ignored.
      if (
        mobile &&
        typeof nav.share === "function" &&
        typeof nav.canShare === "function" &&
        nav.canShare({ files: [file] })
      ) {
        try {
          await nav.share({
            files: [file],
            title: "K-Vote Optimizer strategy card",
            text: `${displayName} · vote plan`,
          });
          return;
        } catch (shareError) {
          // Dismissing the share sheet is not an error.
          if (isAbortError(shareError)) return;
        }
      }

      // iOS fallback: render the PNG inline so it can be long-pressed and
      // saved. Do not trigger the broken anchor download prompt.
      if (isIOSDevice()) {
        setPreview({ url: dataUrl, file });
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000);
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
              rivalName={targetName.trim() || "Main rival"}
              best={best}
              selected={selected}
              dataStatus={dataStatus}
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
                <p className="mt-0.5 truncate text-[10px] text-muted">
                  vs {targetName.trim() || "Main rival"}
                </p>
                <div className="mt-1.5">
                  <DataBadge status={dataStatus} updatedAt={dataUpdatedAt} />
                </div>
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
            <p className="mt-0.5 text-center text-[9.5px] leading-relaxed text-muted">
              On mobile, choose “Save Image” or “Save to Files” in the share
              sheet.
            </p>
            {error && (
              <p
                role="alert"
                className="mt-1 text-center text-[10.5px] text-danger"
              >
                {error}
              </p>
            )}

            {preview && (
              <div
                role="region"
                aria-label="Save the strategy card image"
                className="mt-3 rounded-2xl border border-line bg-surface p-3 text-left shadow-[0_1px_2px_rgba(37,35,35,0.03)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold">
                      Save the image on iPhone/iPad
                    </p>
                    <p className="mt-1 text-[10px] leading-relaxed text-muted">
                      Long-press the preview, then choose “Save to Photos” or
                      “Save Image”.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="shrink-0 rounded-full border border-line bg-cream px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted"
                  >
                    Hide
                  </button>
                </div>

                {canSharePrepared && (
                  <button
                    type="button"
                    onClick={sharePrepared}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-[#353131] active:scale-[0.995]"
                  >
                    <Share2 size={13} strokeWidth={1.9} aria-hidden="true" />
                    Share image
                  </button>
                )}

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview.url}
                  alt={`${displayName} K-Vote strategy card preview`}
                  className="mt-3 w-full rounded-xl border border-line"
                />
              </div>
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
                Every show is scored by your projected share of the weighted
                score against the rival. The card highlights the best show, your
                current pick, and the votes still needed for a tie.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
