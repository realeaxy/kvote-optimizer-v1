"use client";

import type { StrengthKey } from "@/lib/types";
import { RawScoreField } from "./RawScoreField";

const FIELDS: { key: StrengthKey; label: string; hint: string }[] = [
  { key: "digital", label: "Digital", hint: "CIRCLE Global K-pop" },
  { key: "physical", label: "Physical", hint: "CIRCLE Album" },
  { key: "sns", label: "SNS", hint: "CIRCLE Social" },
  { key: "preVote", label: "Pre-vote", hint: "Show app ranking" },
];

export function StrengthTable({
  you,
  rival,
  rivalLabel,
  onYouChange,
  onRivalChange,
  showPreVote = true,
}: {
  you: Record<StrengthKey, number>;
  rival: Record<StrengthKey, number>;
  rivalLabel: string;
  onYouChange: (key: StrengthKey, value: number) => void;
  onRivalChange: (key: StrengthKey, value: number) => void;
  showPreVote?: boolean;
}) {
  const fields = FIELDS.filter(
    (field) => field.key !== "preVote" || showPreVote,
  );

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_84px_84px] gap-2 border-b border-line pb-1.5 text-[8.5px] font-semibold uppercase tracking-[0.12em] text-muted">
        <span>CIRCLE data</span>
        <span className="text-right">You</span>
        <span className="truncate text-right">{rivalLabel}</span>
      </div>

      <div className="divide-y divide-line/70">
        {fields.map((field) => (
          <div
            key={field.key}
            className="grid grid-cols-[minmax(0,1fr)_84px_84px] items-center gap-2 py-1.5"
          >
            <div className="min-w-0">
              <p className="text-[11.5px] font-medium">{field.label}</p>
              <p className="hidden truncate text-[9px] text-muted sm:block">
                {field.hint}
              </p>
            </div>
            <RawScoreField
              value={you[field.key]}
              onChange={(value) => onYouChange(field.key, value)}
              ariaLabel={`Your ${field.label} raw score out of 10000`}
            />
            <RawScoreField
              value={rival[field.key]}
              onChange={(value) => onRivalChange(field.key, value)}
              ariaLabel={`${rivalLabel} ${field.label} raw score out of 10000`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
