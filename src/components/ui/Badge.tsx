import clsx from "clsx";
import { toneFor, type Tone } from "@/lib/statuses";

const TONE_CLASS: Record<Tone, string> = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-sky-50 text-sky-700",
  neutral: "bg-canvas text-muted",
  brand: "bg-brand text-white",
  dark: "bg-night text-white dark:bg-ink dark:text-page",
};

const DOT_CLASS: Record<Tone, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-sky-500",
  neutral: "bg-muted",
  brand: "bg-white",
  dark: "bg-brand",
};

export function Badge({
  children,
  tone = "neutral",
  dot,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
        TONE_CLASS[tone],
        className,
      )}
    >
      {dot && <span className={clsx("h-1.5 w-1.5 rounded-full", DOT_CLASS[tone])} />}
      {children}
    </span>
  );
}

/** Badge whose colour comes from the status vocabulary in lib/statuses */
export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge tone={toneFor(status)} dot className={className}>
      {status}
    </Badge>
  );
}
