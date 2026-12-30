import clsx from "clsx";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Card({
  children,
  className,
  as: Tag = "section",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag
      className={clsx(
        "rounded-3xl border border-line bg-surface p-5 sm:p-6",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({
  title,
  description,
  action,
  href,
  hrefLabel = "View all",
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div className={clsx("mb-5 flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-extrabold tracking-tight text-ink">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      {action}
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-ink hover:text-brand"
        >
          {hrefLabel} <ArrowUpRight size={14} />
        </Link>
      )}
    </div>
  );
}

/** Coloured stat tile, after the orange / black / grey cards in the design */
export function StatTile({
  label,
  value,
  note,
  tone = "light",
  icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  note?: React.ReactNode;
  tone?: "orange" | "dark" | "light";
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "flex min-h-32 flex-col justify-between rounded-3xl p-5",
        tone === "orange" && "bg-brand text-white",
        tone === "dark" && "bg-night text-white",
        tone === "light" && "bg-canvas text-ink",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={clsx(
            "text-[12px] font-semibold",
            tone === "light" ? "text-muted" : "text-white/75",
          )}
        >
          {label}
        </span>
        {icon && (
          <span
            className={clsx(
              "flex h-8 w-8 items-center justify-center rounded-full",
              tone === "orange" && "bg-white/20",
              tone === "dark" && "bg-brand",
              tone === "light" && "bg-surface",
            )}
          >
            {icon}
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-[28px] leading-none font-extrabold tracking-tight">
          {value}
        </p>
        {note && (
          <p
            className={clsx(
              "mt-2 text-[11.5px]",
              tone === "light" ? "text-muted" : "text-white/75",
            )}
          >
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

/** Label / value rows */
export function KeyValue({
  items,
  columns = 2,
  className,
}: {
  items: { label: string; value: React.ReactNode }[];
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <dl
      className={clsx(
        "grid gap-x-6 gap-y-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {items.map((it) => (
        <div key={it.label} className="min-w-0">
          <dt className="text-[11.5px] font-semibold text-muted">{it.label}</dt>
          <dd className="mt-0.5 text-[13.5px] font-semibold break-words text-ink">
            {it.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
