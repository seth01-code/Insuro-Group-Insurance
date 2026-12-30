import clsx from "clsx";
import Link from "next/link";
import { ArrowLeft, Info, AlertTriangle, CheckCircle2, XCircle, Lock } from "lucide-react";

/** Title row at the top of every app page */
export function PageHeader({
  title,
  description,
  eyebrow,
  back,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={clsx("mb-6 sm:mb-8", className)}>
      {back && (
        <Link
          href={back.href}
          className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-muted transition hover:text-ink"
        >
          <ArrowLeft size={14} /> {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow mb-2 text-muted">{eyebrow}</p>}
          <h1 className="display text-[30px] text-ink sm:text-[38px]">{title}</h1>
          {description && (
            <p className="mt-3 max-w-2xl text-[13.5px] leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

const NOTICE = {
  info: { cls: "border-sky-200 bg-sky-50 text-sky-700", Icon: Info },
  warning: { cls: "border-amber-200 bg-amber-50 text-amber-700", Icon: AlertTriangle },
  success: { cls: "border-emerald-200 bg-emerald-50 text-emerald-700", Icon: CheckCircle2 },
  danger: { cls: "border-red-200 bg-red-50 text-red-700", Icon: XCircle },
};

export function Notice({
  tone = "info",
  title,
  children,
  action,
  className,
}: {
  tone?: keyof typeof NOTICE;
  title?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  const { cls, Icon } = NOTICE[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={clsx(
        "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center",
        cls,
        className,
      )}
    >
      <Icon size={18} className="shrink-0" />
      <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={clsx(title && "mt-0.5", "opacity-90")}>{children}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-canvas text-ink">
          {icon}
        </span>
      )}
      <p className="text-[14px] font-extrabold text-ink">{title}</p>
      {description && (
        <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Shown in place of a restricted service: why it's locked and how to unlock it */
export function LockedPanel({
  title,
  reason,
  action,
  className,
}: {
  title: string;
  reason: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-3xl bg-night p-6 text-white sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute -top-16 -right-16 h-48 w-48 rounded-full border-[28px] border-brand/25"
      />
      <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-brand">
        <Lock size={18} />
      </span>
      <p className="relative mt-5 font-display text-[22px] leading-tight font-bold tracking-tight">
        {title}
      </p>
      <p className="relative mt-2 max-w-md text-[13px] leading-relaxed text-white/70">
        {reason}
      </p>
      {action && <div className="relative mt-6">{action}</div>}
    </div>
  );
}

/** Simple responsive table wrapper */
export function Table({
  head,
  children,
  className,
}: {
  head: React.ReactNode[];
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("-mx-5 overflow-x-auto sm:-mx-6", className)}>
      <table className="w-full min-w-[640px] border-collapse text-left text-[12.5px]">
        <thead>
          <tr className="border-y border-line bg-canvas/60">
            {head.map((h, i) => (
              <th
                key={i}
                scope="col"
                className="px-5 py-2.5 text-[11px] font-bold tracking-wide text-muted uppercase first:pl-5 sm:first:pl-6 last:pr-5 sm:last:pr-6"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <td
      className={clsx(
        "px-5 py-3.5 align-middle text-ink first:pl-5 sm:first:pl-6 last:pr-5 sm:last:pr-6",
        className,
      )}
    >
      {children}
    </td>
  );
}

/** Vertical step list for wizards */
export function Stepper({
  steps,
  current,
  onSelect,
  className,
}: {
  steps: string[];
  /** zero-based index of the current step */
  current: number;
  /** Lets the user jump back to a completed step */
  onSelect?: (i: number) => void;
  className?: string;
}) {
  return (
    <ol className={clsx("flex gap-2 overflow-x-auto lg:flex-col lg:gap-1", className)}>
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        const clickable = onSelect && i <= current;
        return (
          <li key={s} className="shrink-0">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onSelect(i)}
              aria-current={active ? "step" : undefined}
              className={clsx(
                "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-[12.5px] font-bold transition",
                active && "bg-night text-white dark:bg-ink dark:text-page",
                !active && done && "text-ink hover:bg-canvas",
                !active && !done && "text-muted",
              )}
            >
              <span
                className={clsx(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px]",
                  active && "bg-brand text-white",
                  done && !active && "bg-emerald-500 text-white",
                  !active && !done && "bg-canvas text-muted",
                )}
              >
                {done && !active ? "✓" : String(i + 1).padStart(2, "0")}
              </span>
              <span className="whitespace-nowrap">{s}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export interface TimelineEvent {
  title: string;
  at: string;
  by?: string;
  note?: string;
}

/** Activity history: what happened, who did it and when */
export function Timeline({
  events,
  formatDate,
  className,
}: {
  events: TimelineEvent[];
  formatDate: (iso: string) => string;
  className?: string;
}) {
  return (
    <ol className={clsx("relative space-y-5 border-l border-line pl-5", className)}>
      {events.map((e, i) => (
        <li key={i} className="relative">
          <span
            className={clsx(
              "absolute top-1 -left-[25.5px] h-3 w-3 rounded-full border-2 border-surface",
              i === 0 ? "bg-brand" : "bg-line",
            )}
          />
          <p className="text-[13px] font-bold text-ink">{e.title}</p>
          <p className="mt-0.5 text-[11.5px] text-muted">
            {formatDate(e.at)}
            {e.by && <> · {e.by}</>}
          </p>
          {e.note && (
            <p className="mt-1.5 rounded-xl bg-canvas px-3 py-2 text-[12px] leading-relaxed text-ink">
              {e.note}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Horizontal progress through a status list */
export function ProgressSteps({
  steps,
  current,
  className,
}: {
  steps: string[];
  current: number;
  className?: string;
}) {
  return (
    <ol className={clsx("grid gap-2", className)} style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((s, i) => (
        <li key={s} className="min-w-0">
          <span
            className={clsx(
              "block h-1.5 rounded-full",
              i < current && "bg-ink",
              i === current && "bg-brand",
              i > current && "bg-line",
            )}
          />
          <span
            className={clsx(
              "mt-2 block truncate text-[10.5px] font-bold",
              i <= current ? "text-ink" : "text-muted",
            )}
            title={s}
          >
            {s}
          </span>
        </li>
      ))}
    </ol>
  );
}
