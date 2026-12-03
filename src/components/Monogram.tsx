export function monogramFor(name: string): string {
  const parts = name
    .trim()
    .split(/[\s-]+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  const compact = name.replace(/[^A-Za-z0-9]/g, "");
  return (compact.slice(0, 2) || "CG").toUpperCase();
}

const SIZES = {
  sm: "h-7 w-7 rounded-[9px] text-[9px]",
  md: "h-10 w-10 rounded-xl text-[11px]",
  lg: "h-[52px] w-[52px] rounded-[15px] text-[14px]",
} as const;

const TONES = {
  ink: "bg-ink text-cream",
  rose: "bg-powder text-ink",
  outline: "border border-line bg-cream text-ink",
} as const;

export function Monogram({
  name,
  size = "md",
  tone = "ink",
  className = "",
}: {
  name: string;
  size?: keyof typeof SIZES;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-semibold uppercase tracking-[0.08em] ${SIZES[size]} ${TONES[tone]} ${className}`}
    >
      {monogramFor(name)}
    </span>
  );
}
