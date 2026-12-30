"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Car, Check, Clock, FileSearch, Plus, X } from "lucide-react";
import { Card, CardHeader, KeyValue, StatTile } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Field";
import { EmptyState, Notice, PageHeader } from "@/components/ui/Layout";
import { date, money } from "@/lib/format";
import { INSURANCE_LINES, isLineLive, lineAvailability } from "@/lib/insurance-lines";
import { customerProducts, insurerById, productById, type InsuranceProduct } from "@/lib/mock/catalogue";
import { PolicyRow } from "./cards";
import { ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

/* ───────── /dashboard/insurance ───────── */

export function InsuranceView() {
  const { verified, data, profile } = useCustomer();
  if (!profile) return null;
  const header = (
    <PageHeader
      eyebrow="Insurance"
      title="Policies and quotes"
      description="Get insurance quotes from our insurer partners, pay the premium into your account, and keep every policy document in one place. Insurers issue the policy and decide claims."
      actions={
        verified && (
          <>
            <Link href="/dashboard/insurance/products" className={buttonClass({ variant: "outline" })}>Browse products</Link>
            <Link href="/dashboard/insurance/quote" className={buttonClass()}>
              <Plus size={15} /> Get a quote
            </Link>
          </>
        )
      }
    />
  );
  if (!verified)
    return (
      <div>
        {header}
        <ServiceLock service="Insurance" />
      </div>
    );

  const { policies, quoteRequests } = data;
  const active = policies.filter((p) => ["Active", "Renewal due", "Claim in progress"].includes(p.status));
  const renewals = policies.filter((p) => p.status === "Renewal due");
  const pending = policies.filter((p) => p.status === "Awaiting insurer confirmation");

  return (
    <div className="space-y-6">
      {header}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile tone="dark" label="Active policies" value={active.length} note={`${policies.length} in total`} />
        <StatTile tone="orange" label="Renewals due" value={renewals.length} note={renewals[0] ? `Next: ${date(renewals[0].endDate)}` : "Nothing due"} />
        <StatTile tone="light" label="Quote requests" value={quoteRequests.length} note={`${quoteRequests.filter((q) => q.status === "Quotation available").length} with quotes ready`} />
      </div>

      <LineGrid />

      {renewals.map((p) => (
        <Notice
          key={p.id}
          tone="warning"
          title={`${p.vehicle} · renewal due`}
          action={<Link href={`/dashboard/insurance/quote?renew=${p.id}`} className={buttonClass({ size: "sm", variant: "dark" })}>Renew now</Link>}
        >
          This policy ends on {date(p.endDate)}. Renewing starts a new quote request with your details filled in.
        </Notice>
      ))}
      {pending.length > 0 && (
        <Notice tone="info" title="Waiting for insurer confirmation">
          We&apos;ve received your premium and sent it to the insurer. Your policy becomes active once they confirm issuance; we&apos;ll upload your certificate and notify you.
        </Notice>
      )}

      <Card>
        <CardHeader title="Quote requests" />
        {quoteRequests.length === 0 ? (
          <EmptyState icon={<FileSearch size={20} />} title="No quote requests" action={<Link href="/dashboard/insurance/quote" className={buttonClass({ size: "sm" })}>Get a quote</Link>} className="py-8" />
        ) : (
          <ul className="space-y-3">
            {quoteRequests.map((q) => (
              <li key={q.id}>
                <Link href={`/dashboard/insurance/quotes/${q.id}`} className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-ink">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-white"><Car size={19} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-extrabold text-ink">{q.vehicle.make} {q.vehicle.model} {q.vehicle.year} · {q.vehicle.registration}</span>
                    <span className="block text-[12px] text-muted">{q.reference} · {q.coverType} · requested {date(q.createdAt)}</span>
                  </span>
                  <span className="hidden sm:block"><StatusBadge status={q.status} /></span>
                  <span className="hidden text-[12px] font-bold text-ink md:block">{q.quotes.length} quote{q.quotes.length === 1 ? "" : "s"}</span>
                  <ArrowUpRight size={16} className="shrink-0 text-muted group-hover:text-brand" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <CardHeader title="Policies" />
        {policies.length === 0 ? (
          <EmptyState icon={<Car size={20} />} title="No policies yet" description="Policies appear here once an insurer confirms them." className="py-8" />
        ) : (
          <div className="space-y-3">
            {policies.map((p) => <PolicyRow key={p.id} policy={p} />)}
          </div>
        )}
      </Card>
    </div>
  );
}

/** All insurance categories; only those with a configured product can be quoted */
function LineGrid() {
  return (
    <Card>
      <CardHeader title="Insurance categories" />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {INSURANCE_LINES.map(({ key, title, Icon }) => {
          const live = isLineLive(key);
          const inner = (
            <>
              <span className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", live ? "bg-brand text-white" : "bg-canvas text-muted")}>
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={clsx("block truncate text-[13.5px] font-extrabold", live ? "text-ink" : "text-muted")}>{title}</span>
                <span className="block text-[12px] text-muted">{lineAvailability(key)}</span>
              </span>
              {live ? (
                <ArrowUpRight size={16} className="shrink-0 text-muted group-hover:text-brand" />
              ) : (
                <Badge tone="neutral"><Clock size={11} className="mr-1 inline" />Coming soon</Badge>
              )}
            </>
          );
          return (
            <li key={key}>
              {live ? (
                <Link href="/dashboard/insurance/products" className="group flex items-center gap-3 rounded-2xl border border-line p-3.5 transition hover:border-ink">
                  {inner}
                </Link>
              ) : (
                <div aria-label={`${title}, coming soon`} className="flex items-center gap-3 rounded-2xl border border-dashed border-line p-3.5">
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ───────── /dashboard/insurance/products ───────── */

type CoverFilter = "All" | InsuranceProduct["coverType"];

export function ProductsView() {
  const { verified } = useCustomer();
  const [filter, setFilter] = useState<CoverFilter>("All");
  const products = customerProducts().filter((p) => filter === "All" || p.coverType === filter);
  return (
    <div>
      <PageHeader
        back={{ href: "/dashboard/insurance", label: "Insurance" }}
        eyebrow="Catalogue"
        title="Motor insurance"
        description="Products authorised for distribution by our insurer partners. More categories are coming after launch."
      />
      <Segmented<CoverFilter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: "All", label: "All" },
          { value: "Comprehensive", label: "Comprehensive" },
          { value: "Third party, fire & theft", label: "Third party, fire & theft" },
          { value: "Third party", label: "Third party" },
        ]}
        className="mb-6"
      />
      {products.length === 0 ? (
        <EmptyState title="No products match" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((p, i) => (
            <Link
              key={p.id}
              href={`/dashboard/insurance/products/${p.id}`}
              className={clsx(
                "group flex flex-col rounded-3xl p-6 transition hover:-translate-y-0.5",
                i % 3 === 0 ? "bg-night text-white" : i % 3 === 1 ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <Badge tone={i % 3 === 2 ? "neutral" : "dark"} className={i % 3 === 0 ? "bg-white/10" : undefined}>{p.coverType}</Badge>
                <ArrowUpRight size={18} className="shrink-0" />
              </div>
              <p className="display mt-8 text-[24px]">{p.name}</p>
              <p className={clsx("mt-1 text-[12px]", i % 3 === 2 ? "text-muted" : "text-white/70")}>{insurerById(p.insurerId)?.name}</p>
              <p className={clsx("mt-4 flex-1 text-[12.5px] leading-relaxed", i % 3 === 2 ? "text-muted" : "text-white/80")}>{p.summary}</p>
              <p className="mt-6 text-[12px] font-semibold">
                From <span className="font-display text-[22px] font-extrabold">{money(p.fromPremium)}</span> / year
              </p>
            </Link>
          ))}
        </div>
      )}
      {!verified && <p className="mt-6 text-[12.5px] text-muted">You can browse products now. Requesting a quote unlocks after verification.</p>}
    </div>
  );
}

/* ───────── /dashboard/insurance/products/[id] ───────── */

export function ProductDetail({ id }: { id: string }) {
  const { verified } = useCustomer();
  const p = productById(id);
  const visible = customerProducts().some((x) => x.id === id);
  if (!p || !visible)
    return (
      <EmptyState
        title="This product isn't available"
        description="It may have been withdrawn by the insurer."
        action={<Link href="/dashboard/insurance/products" className={buttonClass({ variant: "outline" })}>See available products</Link>}
      />
    );
  const insurer = insurerById(p.insurerId);
  return (
    <div className="space-y-6">
      <PageHeader
        back={{ href: "/dashboard/insurance/products", label: "Products" }}
        eyebrow={`${p.category} · ${p.coverType}`}
        title={p.name}
        description={p.summary}
        actions={
          verified ? (
            <Link href={`/dashboard/insurance/quote?product=${p.id}`} className={buttonClass({ size: "lg" })}>Request a quote</Link>
          ) : (
            <Link href="/dashboard/verification" className={buttonClass({ variant: "dark", size: "lg" })}>Verify to request a quote</Link>
          )
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile tone="dark" label="Insurer" value={<span className="text-[20px]">{insurer?.short}</span>} note={insurer?.name} />
        <StatTile tone="orange" label="Indicative premium" value={money(p.fromPremium)} note="per year, final price on your quote" />
        <StatTile tone="light" label="Policy duration" value={p.duration} note={p.premiumBasis} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <ListCard title="What's covered" items={p.coverage} good />
        <ListCard title="Benefits" items={p.benefits} good />
        <ListCard title="Exclusions" items={p.exclusions} />
        <ListCard title="To make a claim you'll need" items={p.claimRequirements} />
      </div>
      <Card>
        <CardHeader title="Terms" />
        <KeyValue items={[
          { label: "Premium basis", value: p.premiumBasis },
          { label: "Renewal terms", value: p.renewalTerms },
          { label: "Insurer", value: insurer?.name },
          { label: "Status", value: <StatusBadge status={p.status} /> },
        ]} />
        <p className="mt-5 text-[12px] leading-relaxed text-muted">
          Insuro arranges this cover. {insurer?.name} underwrites it, issues the policy and decides claims.
        </p>
      </Card>
    </div>
  );
}

function ListCard({ title, items, good }: { title: string; items: string[]; good?: boolean }) {
  return (
    <Card>
      <CardHeader title={title} />
      <ul className="space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex gap-3 text-[13px] text-ink">
            <span className={clsx("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full", good ? "bg-brand text-white" : "bg-canvas text-muted")}>
              {good ? <Check size={12} /> : <X size={12} />}
            </span>
            {it}
          </li>
        ))}
      </ul>
    </Card>
  );
}
