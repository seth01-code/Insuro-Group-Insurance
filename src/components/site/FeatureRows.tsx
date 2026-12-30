"use client";

import clsx from "clsx";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, ShieldCheck } from "lucide-react";

const ROWS = [
  {
    title: "Register & verify once",
    body: "One sign-up, one identity check. Your verified profile unlocks credit and insurance without filling the same forms twice.",
  },
  {
    title: "Dedicated virtual account",
    body: "Every verified customer gets their own account number for repayments and premiums. Payments match to the right loan or policy automatically.",
  },
  {
    title: "Credit from lending partners",
    body: "Apply for a personal or business loan. We package your application and route it to licensed lenders who fit, then show you their offer in plain terms.",
  },
  {
    title: "Insurance & claims",
    body: "Request quotes from licensed insurers, pay the premium into your account and track every claim from submission to the insurer's decision.",
  },
];

function CardShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="pop-in rounded-3xl bg-white p-5 text-night shadow-[0_30px_70px_-20px_rgba(0,0,0,0.35)] ring-1 ring-black/5">
      <div className="mb-3 flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-black/10" />
        <span className="h-2 w-2 rounded-full bg-black/10" />
        <span className="h-2 w-2 rounded-full bg-black/10" />
      </div>
      <p className="text-[14px] font-extrabold">{title}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Pill({ tone, children }: { tone: "orange" | "black" | "grey"; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        "rounded-md px-2 py-1 text-[9.5px] font-extrabold tracking-wide uppercase",
        tone === "orange" && "bg-brand text-white",
        tone === "black" && "bg-night text-white",
        tone === "grey" && "bg-black/8 text-night",
      )}
    >
      {children}
    </span>
  );
}

function Person({ name, sub, right }: { name: string; sub: string; right: React.ReactNode }) {
  const initials = name.split(" ").map((p) => p[0]).join("");
  return (
    <li className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fde3d6] text-[11px] font-extrabold text-brand">
        {initials}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-extrabold">{name}</span>
        <span className="block text-[10.5px] text-black/50">{sub}</span>
      </span>
      {right}
    </li>
  );
}

function Preview({ index }: { index: number }) {
  if (index === 0)
    return (
      <CardShell title="Verification progress">
        <div className="h-3 overflow-hidden rounded-full bg-black/8">
          <div className="h-full w-4/5 rounded-full bg-brand" />
        </div>
        <ul className="mt-4 space-y-2.5 text-[12px] font-semibold">
          {["Basic details", "Identity (NIN, BVN)", "Address", "Employment & finances"].map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-night text-white">
                <Check size={11} />
              </span>
              {s}
            </li>
          ))}
          <li className="flex items-center gap-2 text-black/50">
            <span className="h-5 w-5 rounded-full border-2 border-dashed border-black/20" /> Consents
          </li>
        </ul>
      </CardShell>
    );
  if (index === 1)
    return (
      <CardShell title="Your dedicated account">
        <div className="rounded-2xl bg-night p-4 text-white">
          <p className="text-[10.5px] text-white/60">Ardent Microfinance Bank</p>
          <p className="mt-1 font-mono text-[20px] font-bold tracking-wider">8024 117 365</p>
          <p className="mt-1 text-[10.5px] font-bold text-white/70">Insuro / Adaeze Okafor</p>
        </div>
        <ul className="mt-4 space-y-3">
          <Person name="Loan repayment" sub="20 Dec 2026 · ₦151,250" right={<Pill tone="orange">Matched</Pill>} />
          <Person name="Motor premium" sub="27 Dec 2026 · ₦475,000" right={<Pill tone="black">Pending</Pill>} />
        </ul>
        <p className="mt-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-black/50">
          <Copy size={11} /> A collection channel, not a wallet
        </p>
      </CardShell>
    );
  if (index === 2)
    return (
      <CardShell title="Offer from a lending partner">
        <p className="font-display text-[34px] leading-none font-extrabold">₦450,000</p>
        <p className="mt-1 text-[11px] text-black/50">4 months · 4.0% monthly · ₦9,000 fees</p>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-xl bg-black/5 p-2.5">
            <p className="text-black/50">Monthly</p>
            <p className="font-extrabold">₦132,750</p>
          </div>
          <div className="rounded-xl bg-black/5 p-2.5">
            <p className="text-black/50">Valid until</p>
            <p className="font-extrabold">5 Jan 2027</p>
          </div>
        </div>
        <span className="mt-4 flex items-center justify-center gap-1.5 rounded-full bg-brand py-2.5 text-[12px] font-bold text-white">
          Accept with OTP <ArrowUpRight size={13} />
        </span>
      </CardShell>
    );
  return (
    <CardShell title="Latest invoice">
      <div className="flex h-3 overflow-hidden rounded-full bg-black/8">
        <span className="h-full w-[67%] bg-brand" />
        <span className="h-full w-[14%] bg-night" />
      </div>
      <div className="mt-3 flex justify-between text-[11px]">
        <span>
          <span className="font-extrabold">● 67%</span> <span className="text-black/50">Active</span>
        </span>
        <span>
          <span className="font-extrabold">14%</span> <span className="text-black/50">Pending</span>
        </span>
        <span>
          <span className="font-extrabold">19%</span> <span className="text-black/50">Renewal</span>
        </span>
      </div>
      <ul className="mt-4 space-y-3">
        <Person name="Kelechi Williams" sub="4 Dec 2026" right={<Pill tone="orange">Active</Pill>} />
        <Person name="Jumoke Terry" sub="3 Dec 2026" right={<Pill tone="orange">Active</Pill>} />
        <Person name="Chiamaka Clark" sub="2 Dec 2026" right={<Pill tone="black">Pending</Pill>} />
      </ul>
      <p className="mt-4 flex items-center gap-1.5 text-[10.5px] font-semibold text-black/50">
        <ShieldCheck size={11} /> Active only after the insurer confirms
      </p>
    </CardShell>
  );
}

export default function FeatureRows() {
  const [active, setActive] = useState(2);

  return (
    <div className="relative">
      <ul className="space-y-px">
        {ROWS.map((r, i) => {
          const on = active === i;
          return (
            <li key={r.title}>
              <button
                type="button"
                aria-expanded={on}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={clsx(
                  "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-5 px-5 py-6 text-left transition-colors duration-300 sm:gap-10 sm:px-8",
                  on ? "bg-night text-white" : "bg-canvas text-ink hover:bg-line/60",
                )}
              >
                <span className="font-display text-[15px] font-extrabold">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 lg:max-w-[46%]">
                  <span className={clsx("block font-display text-[17px] leading-tight font-bold tracking-tight sm:text-[20px]")}>
                    {r.title}
                  </span>
                  <span
                    className={clsx(
                      "grid transition-all duration-300",
                      on ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <span className="overflow-hidden text-[13px] leading-relaxed text-white/65">{r.body}</span>
                  </span>
                </span>
                <span
                  className={clsx(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition",
                    on ? "bg-brand text-white" : "bg-black/8 dark:bg-white/10",
                  )}
                >
                  {on ? <ArrowUpRight size={17} /> : <ArrowRight size={16} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mx-5 mt-6 lg:absolute lg:top-1/2 lg:right-[14%] lg:mx-0 lg:mt-0 lg:w-[330px] lg:-translate-y-1/2">
        <div aria-live="polite" key={active}>
          <Preview index={active} />
        </div>
      </div>
    </div>
  );
}
