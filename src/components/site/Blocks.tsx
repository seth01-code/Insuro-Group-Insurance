import clsx from "clsx";
import Link from "next/link";
import { ArrowUpRight, Check, Info } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { Sparkle } from "./Visuals";

/** Numbered process steps on grey cards; the last one is highlighted black */
export function StepsGrid({
  steps,
  className,
}: {
  steps: { title: string; body: string }[];
  className?: string;
}) {
  return (
    <ol
      className={clsx(
        "grid gap-4 sm:grid-cols-2",
        steps.length === 3 && "lg:grid-cols-3",
        steps.length === 4 && "lg:grid-cols-4",
        steps.length >= 5 && "lg:grid-cols-5",
        className,
      )}
    >
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li
            key={s.title}
            className={clsx(
              "flex min-h-52 flex-col rounded-3xl p-6",
              last ? "bg-night text-white" : "bg-canvas text-ink",
            )}
          >
            <span
              className={clsx(
                "flex h-10 w-10 items-center justify-center rounded-full font-display text-[14px] font-extrabold",
                last ? "bg-brand text-white" : "bg-surface text-ink",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <p className="mt-auto pt-8 font-display text-[18px] leading-tight font-bold tracking-tight">{s.title}</p>
            <p className={clsx("mt-2 text-[12.5px] leading-relaxed", last ? "text-white/65" : "text-muted")}>{s.body}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={clsx("space-y-3", className)}>
      {items.map((b) => (
        <li key={b} className="flex items-start gap-3 text-[13.5px] leading-relaxed text-ink">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <Check size={11} strokeWidth={3} />
          </span>
          {b}
        </li>
      ))}
    </ul>
  );
}

/** Callout that states who makes the decision */
export function DecisionNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-3xl border border-line bg-surface p-5 text-[13px] leading-relaxed text-ink">
      <Info size={18} className="mt-0.5 shrink-0 text-brand" />
      <div>{children}</div>
    </div>
  );
}

export function CtaBand({
  title,
  body,
  href = "/register",
  label = "Get started",
}: {
  title: React.ReactNode;
  body: string;
  href?: string;
  label?: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-3 pt-24 sm:px-6">
      <div className="relative overflow-hidden rounded-[32px] bg-brand px-6 py-12 text-white sm:px-12">
        <Sparkle className="absolute top-8 right-8 h-12 w-12 fill-white/90" />
        <div className="relative grid items-end gap-6 md:grid-cols-[1.5fr_1fr]">
          <div>
            <h2 className="display text-[34px] sm:text-[48px]">{title}</h2>
            <p className="mt-4 max-w-lg text-[13.5px] leading-relaxed text-white/85">{body}</p>
          </div>
          <div className="md:justify-self-end">
            <Link href={href} className={buttonClass({ variant: "dark", size: "lg" })}>
              {label} <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Section({
  id,
  children,
  className,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={clsx("mx-auto max-w-7xl scroll-mt-24 px-5 pt-24 sm:px-8", className)}>
      {children}
    </section>
  );
}
