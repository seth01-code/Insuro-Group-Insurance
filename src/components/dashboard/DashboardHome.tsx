"use client";

import clsx from "clsx";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CreditCard,
  Landmark,
  Lock,
  ShieldCheck,
  Umbrella,
} from "lucide-react";
import { Card, CardHeader, StatTile } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Layout";
import { useToast } from "@/components/ui/Interactive";
import { TODAY, date, daysBetween, money, moneyShort } from "@/lib/format";
import { productById } from "@/lib/mock/catalogue";
import { AccountCard } from "./cards";
import { lockCta, lockReason } from "./helpers";
import { useCustomer } from "./useCustomer";

interface DueItem {
  key: string;
  label: string;
  sub: string;
  amount?: number;
  date: string;
  href: string;
  overdue?: boolean;
}

function LockedMini({ title, icon }: { title: string; icon: React.ReactNode }) {
  const { profile, user } = useCustomer();
  if (!profile || !user) return null;
  return (
    <div className="flex h-full flex-col rounded-3xl border border-dashed border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-ink">{icon}</span>
        <p className="text-[14px] font-extrabold text-ink">{title}</p>
        <Lock size={15} className="ml-auto text-muted" />
      </div>
      <p className="mt-3 flex-1 text-[12.5px] leading-relaxed text-muted">
        {lockReason(profile.status, profile.kind === "business", user.kycRejectionReason)}
      </p>
      <Link href="/dashboard/verification" className="mt-4 inline-flex items-center gap-1 text-[12.5px] font-bold text-ink hover:text-brand">
        {lockCta(profile.status)} <ArrowRight size={14} />
      </Link>
    </div>
  );
}

export default function DashboardHome() {
  const { user, profile, verified, data, account } = useCustomer();
  const { toast, toastNode } = useToast();
  if (!user || !profile) return null;

  const { facilities, applications, policies, claims, transactions, quoteRequests } = data;

  const liveFacilities = facilities.filter((f) => f.status === "Active" || f.status === "Overdue");
  const outstanding = liveFacilities.reduce((s, f) => s + f.outstanding, 0);
  const openApps = applications.filter(
    (a) => !["Draft", "Disbursed", "Declined", "Withdrawn", "Closed"].includes(a.status),
  );
  const activePolicies = policies.filter((p) =>
    ["Active", "Renewal due", "Claim in progress"].includes(p.status),
  );
  const renewals = policies.filter((p) => p.status === "Renewal due");
  const openClaims = claims.filter((c) => c.status !== "Closed" && c.status !== "Draft");

  const due: DueItem[] = [
    ...facilities.flatMap((f) =>
      f.schedule
        .filter((s) => s.status === "Due" || s.status === "Overdue")
        .map((s) => ({
          key: `${f.id}-${s.dueDate}`,
          label: `Loan repayment · ${f.reference}`,
          sub: s.status === "Overdue" ? "Overdue" : "Repayment",
          amount: s.amount,
          date: s.dueDate,
          href: `/dashboard/credit/${f.applicationId}`,
          overdue: s.status === "Overdue",
        })),
    ),
    ...renewals.map((p) => ({
      key: p.id,
      label: `Renewal · ${p.vehicle}`,
      sub: "Policy expires",
      date: p.endDate,
      href: `/dashboard/insurance/policies/${p.id}`,
    })),
    ...quoteRequests
      .filter((q) => q.status === "Quotation available" || q.status === "Awaiting payment")
      .map((q) => {
        const valid = q.quotes
          .filter((x) => x.validUntil > TODAY)
          .sort((a, b) => a.validUntil.localeCompare(b.validUntil))[0];
        return {
          key: q.id,
          label: `Quotes ready · ${q.vehicle.make} ${q.vehicle.model}`,
          sub: "Earliest quote expires",
          amount: valid?.premium,
          date: valid?.validUntil ?? q.createdAt,
          href: `/dashboard/insurance/quotes/${q.id}`,
        };
      }),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      {toastNode}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-muted">
            {greeting}, {user.firstName}
          </p>
          <h1 className="display mt-2 text-[34px] text-ink sm:text-[44px]">
            {profile.kind === "business" ? profile.name : "Your money, covered"}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <span className="font-semibold">
              {profile.kind === "business" ? "Business" : "Individual"} · {profile.customerId}
            </span>
            <StatusBadge status={profile.status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/credit/apply" className={buttonClass({ variant: "dark" })}>
            Get credit
          </Link>
          <Link href="/dashboard/insurance/quote" className={buttonClass({ variant: "primary" })}>
            Buy insurance
          </Link>
        </div>
      </header>

      {!verified && (
        <VerificationBanner />
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          {verified && account ? (
            <AccountCard
              account={account}
              onShared={(how) => toast(how === "shared" ? "Payment instructions shared" : "Payment instructions copied")}
              className="h-full"
            />
          ) : (
            <LockedMini title="Virtual account" icon={<Landmark size={18} />} />
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
          <StatTile
            tone="orange"
            label="Outstanding credit"
            value={verified ? moneyShort(outstanding) : "—"}
            note={verified ? `${liveFacilities.length} active loan${liveFacilities.length === 1 ? "" : "s"}` : "Unlocks after verification"}
            icon={<CreditCard size={15} />}
          />
          <StatTile
            tone="dark"
            label="Active policies"
            value={verified ? activePolicies.length : "—"}
            note={verified ? `${renewals.length} renewal${renewals.length === 1 ? "" : "s"} due` : "Unlocks after verification"}
            icon={<Umbrella size={15} />}
          />
          <StatTile
            tone="light"
            label="Open claims"
            value={openClaims.length}
            note={`${claims.length} claim${claims.length === 1 ? "" : "s"} in total`}
            icon={<ShieldCheck size={15} />}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Credit */}
        {verified ? (
          <Card>
            <CardHeader title="Credit" href="/dashboard/credit" />
            {liveFacilities.length === 0 && openApps.length === 0 ? (
              <EmptyState
                title="No loans yet"
                description="Apply for a personal or business loan. We match you with lending partners."
                action={<Link href="/dashboard/credit/apply" className={buttonClass({ size: "sm" })}>Apply for credit</Link>}
                className="py-8"
              />
            ) : (
              <ul className="space-y-3">
                {liveFacilities.map((f) => (
                  <li key={f.id}>
                    <Link href={`/dashboard/credit/${f.applicationId}`} className="flex items-center justify-between gap-3 rounded-2xl bg-canvas p-3.5 hover:bg-line">
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-bold text-ink">{f.reference}</span>
                        <span className="block text-[11.5px] text-muted">{money(f.outstanding)} outstanding</span>
                      </span>
                      <StatusBadge status={f.status} />
                    </Link>
                  </li>
                ))}
                {openApps.map((a) => (
                  <li key={a.id}>
                    <Link href={`/dashboard/credit/${a.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3.5 hover:border-ink">
                      <span className="min-w-0">
                        <span className="block text-[12.5px] font-bold text-ink">{a.reference}</span>
                        <span className="block text-[11.5px] text-muted">{money(a.amountRequested)} · {a.product}</span>
                      </span>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ) : (
          <LockedMini title="Credit" icon={<CreditCard size={18} />} />
        )}

        {/* Insurance */}
        {verified ? (
          <Card>
            <CardHeader title="Insurance" href="/dashboard/insurance" />
            {policies.length === 0 ? (
              <EmptyState
                title="No policies yet"
                description="Get motor insurance quotes from our insurer partners."
                action={<Link href="/dashboard/insurance/quote" className={buttonClass({ size: "sm" })}>Get a quote</Link>}
                className="py-8"
              />
            ) : (
              <ul className="space-y-3">
                {policies.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link href={`/dashboard/insurance/policies/${p.id}`} className="flex items-center justify-between gap-3 rounded-2xl bg-canvas p-3.5 hover:bg-line">
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-bold text-ink">{p.vehicle}</span>
                        <span className="block truncate text-[11.5px] text-muted">{productById(p.productId)?.name}</span>
                      </span>
                      <StatusBadge status={p.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        ) : (
          <LockedMini title="Insurance" icon={<Umbrella size={18} />} />
        )}

        {/* Due soon */}
        <Card>
          <CardHeader title="Due soon" description="Repayments, renewals and quotes waiting on you" />
          {due.length === 0 ? (
            <EmptyState icon={<CalendarClock size={20} />} title="Nothing due" className="py-8" />
          ) : (
            <ul className="space-y-3">
              {due.slice(0, 5).map((d) => {
                const days = daysBetween(TODAY, d.date);
                return (
                  <li key={d.key}>
                    <Link href={d.href} className="flex items-center gap-3 rounded-2xl p-1.5 hover:bg-canvas">
                      <span
                        className={clsx(
                          "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-2xl text-center leading-none",
                          d.overdue ? "bg-red-50 text-red-700" : days <= 7 ? "bg-brand text-white" : "bg-canvas text-ink",
                        )}
                      >
                        <span className="font-display text-[15px] font-extrabold">{new Date(d.date).getUTCDate()}</span>
                        <span className="text-[9px] font-bold uppercase">
                          {new Date(d.date).toLocaleString("en-GB", { month: "short", timeZone: "UTC" })}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-bold text-ink">{d.label}</span>
                        <span className={clsx("block text-[11.5px]", d.overdue ? "font-bold text-red-600" : "text-muted")}>
                          {d.overdue ? `Overdue by ${-days} days` : `${d.sub} in ${days} day${days === 1 ? "" : "s"}`}
                        </span>
                      </span>
                      {d.amount !== undefined && (
                        <span className="shrink-0 text-[12.5px] font-extrabold text-ink">{money(d.amount)}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Recent transactions" href="/dashboard/transactions" hrefLabel="Full history" />
          {recent.length === 0 ? (
            <EmptyState title="No transactions yet" description="Payments into your virtual account will appear here." className="py-8" />
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <span
                    className={clsx(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold",
                      t.direction === "Credit" ? "bg-emerald-50 text-emerald-700" : "bg-canvas text-ink",
                    )}
                  >
                    {t.direction === "Credit" ? "↓" : "↑"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-bold text-ink">{t.type} · {t.description}</span>
                    <span className="block text-[11.5px] text-muted">{date(t.date)} · {t.reference}</span>
                  </span>
                  <span className="hidden sm:block">
                    <StatusBadge status={t.status} />
                  </span>
                  <span className="shrink-0 text-[13px] font-extrabold text-ink">{money(t.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Quick actions" />
          <div className="grid grid-cols-2 gap-3">
            {[
              { href: "/dashboard/credit/apply", label: "Get credit", icon: CreditCard, tone: "bg-brand text-white" },
              { href: "/dashboard/insurance/quote", label: "Buy insurance", icon: Umbrella, tone: "bg-night text-white" },
              { href: "/dashboard/claims/new", label: "File a claim", icon: ShieldCheck, tone: "bg-canvas text-ink" },
              { href: "/dashboard/account", label: "My account", icon: Landmark, tone: "bg-canvas text-ink" },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.href}
                  href={q.href}
                  className={clsx("group flex aspect-square flex-col justify-between rounded-3xl p-4 transition hover:-translate-y-0.5", q.tone)}
                >
                  <Icon size={20} />
                  <span className="flex items-end justify-between gap-1 text-[13px] font-extrabold">
                    {q.label} <ArrowUpRight size={15} className="shrink-0" />
                  </span>
                </Link>
              );
            })}
          </div>
          {openClaims.length > 0 && (
            <Link href="/dashboard/claims" className="mt-4 block rounded-2xl bg-canvas p-3.5 text-[12px] hover:bg-line">
              <span className="font-bold text-ink">{openClaims.length} open claim{openClaims.length > 1 ? "s" : ""}</span>
              <span className="block text-muted">{openClaims[0].reference} · {openClaims[0].status === "Insurer assessing" ? "Under review by the insurer" : openClaims[0].status}</span>
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}

function VerificationBanner() {
  const { user, profile } = useCustomer();
  if (!user || !profile) return null;
  const business = profile.kind === "business";
  const pct = business ? null : Math.round((user.kycStep / 5) * 100);
  const waiting = profile.status === "Submitted" || profile.status === "Under review";
  return (
    <div className="flex flex-col gap-5 rounded-3xl bg-night p-6 text-white sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="eyebrow text-brand">{business ? "Business verification" : "Verify your identity"}</p>
        <p className="mt-2 font-display text-[22px] leading-tight font-bold tracking-tight">
          {waiting ? "We're reviewing your details" : "Unlock credit, insurance and your account"}
        </p>
        <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-white/70">
          {lockReason(profile.status, business, user.kycRejectionReason)}
        </p>
        {pct !== null && !waiting && (
          <div className="mt-4 max-w-sm">
            <div className="flex justify-between text-[11px] font-bold text-white/70">
              <span>{user.kycStep} of 5 steps saved</span>
              <span>{pct}%</span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/15">
              <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
      </div>
      <Link href="/dashboard/verification" className={buttonClass({ variant: "primary", size: "lg" })}>
        {lockCta(profile.status)} <ArrowRight size={15} />
      </Link>
    </div>
  );
}

