"use client";

import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Banknote, ClipboardCheck, FileSearch, Users } from "lucide-react";
import { Card, CardHeader, StatTile } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { PageHeader, EmptyState } from "@/components/ui/Layout";
import { money, moneyShort } from "@/lib/format";
import { CLAIM_STATUSES, CREDIT_STATUSES } from "@/lib/statuses";
import { lenderById } from "@/lib/mock/catalogue";
import { useStaff } from "./StaffProvider";
import { ageDays, ReadOnlyBadge } from "./common";
import {
  useApplications,
  useClaims,
  useCustomers,
  useDisbursements,
  useKyc,
  usePayments,
  usePolicies,
  useQuotes,
  useThresholds,
} from "./data";

function CountRow({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <li className="flex items-center gap-3">
      <span className="w-40 shrink-0 truncate text-[12px] font-semibold text-ink" title={label}>
        {label}
      </span>
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
        <span
          className="block h-full rounded-full bg-ink"
          style={{ width: `${max ? (value / max) * 100 : 0}%` }}
        />
      </span>
      <span className="w-6 text-right text-[12px] font-extrabold text-ink">{value}</span>
    </li>
  );
}

function AttentionList({
  title,
  href,
  items,
  empty,
}: {
  title: string;
  href: string;
  items: { key: string; label: string; meta: string; href: string; status?: string }[];
  empty: string;
}) {
  return (
    <Card>
      <CardHeader title={title} href={href} />
      {items.length === 0 ? (
        <p className="text-[12.5px] text-muted">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.slice(0, 5).map((i) => (
            <li key={i.key}>
              <Link href={i.href} className="group flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink group-hover:text-brand">{i.label}</p>
                  <p className="truncate text-[11.5px] text-muted">{i.meta}</p>
                </div>
                {i.status && <StatusBadge status={i.status} />}
                <ArrowUpRight size={15} className="shrink-0 text-muted group-hover:text-brand" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default function Overview() {
  const { staff, can } = useStaff();
  const [customers] = useCustomers();
  const [kyc] = useKyc();
  const [apps] = useApplications();
  const [quotes] = useQuotes();
  const [policies] = usePolicies();
  const [claims] = useClaims();
  const [payments] = usePayments();
  const [disbursements] = useDisbursements();
  const [thresholds] = useThresholds();

  const individuals = customers.filter((c) => c.type === "Individual").length;
  const businesses = customers.length - individuals;
  const verified = customers.filter((c) => c.kycStatus === "Approved").length;
  const disbursed = apps.filter((a) => a.disbursement?.approvedBy);
  const disbursedTotal = disbursed.reduce((s, a) => s + (a.disbursement?.amount ?? 0), 0);
  const sold = policies.filter((p) => p.policyNumber);
  const premiums = policies.reduce((s, p) => s + p.premiumPaid, 0);

  const appCounts = CREDIT_STATUSES.map((s) => ({ s, n: apps.filter((a) => a.status === s).length })).filter((x) => x.n);
  const claimCounts = CLAIM_STATUSES.map((s) => ({ s, n: claims.filter((c) => c.status === s).length })).filter((x) => x.n);
  const appMax = Math.max(...appCounts.map((x) => x.n), 1);
  const claimMax = Math.max(...claimCounts.map((x) => x.n), 1);

  const kycWaiting = kyc.filter((k) => ["Submitted", "Under review"].includes(k.status));
  const unmatched = payments.filter((p) => p.status === "Unmatched");
  const stale = claims.filter(
    (c) => c.status !== "Closed" && ageDays(c.lastInsurerUpdate ?? c.createdAt) > thresholds.claimNoUpdateDays,
  );
  const pendingDsb = disbursements.filter((d) => d.status === "Pending approval");

  return (
    <>
      <PageHeader
        eyebrow={`Good morning, ${staff?.name.split(" ")[0]}`}
        title="Operations overview"
        description="Counts across the platform, and the queues that need someone today. You only see the queues your role can act on."
        actions={<ReadOnlyBadge />}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile tone="orange" label="Registered customers" value={customers.length} note={`${individuals} individuals · ${businesses} businesses`} icon={<Users size={15} />} />
        <StatTile tone="dark" label="Verified customers" value={verified} note={`${Math.round((verified / customers.length) * 100)}% of registrations`} icon={<BadgeCheck size={15} />} />
        <StatTile label="Disbursements" value={moneyShort(disbursedTotal)} note={`${disbursed.length} facilities disbursed`} icon={<Banknote size={15} />} />
        <StatTile label="Premiums collected" value={moneyShort(premiums)} note={`${sold.length} policies sold · ${quotes.length} quote requests`} icon={<ClipboardCheck size={15} />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Applications by status" description={`${apps.length} credit applications`} href={can("credit") ? "/admin/credit" : undefined} />
          <ul className="space-y-2.5">
            {appCounts.map((x) => (
              <CountRow key={x.s} label={x.s} value={x.n} max={appMax} />
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Claims by status" description={`${claims.length} claims`} href={can("claims") ? "/admin/claims" : undefined} />
          <ul className="space-y-2.5">
            {claimCounts.map((x) => (
              <CountRow key={x.s} label={x.s} value={x.n} max={claimMax} />
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mt-10 mb-4 font-display text-[22px] font-bold tracking-tight text-ink">Needs attention</h2>
      {!(can("kyc") || can("finance") || can("claims")) ? (
        <EmptyState
          icon={<FileSearch size={20} />}
          title="No queues for your role"
          description="Your role can read customer profiles and timelines. Use Customers to look someone up."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {can("kyc") && (
            <AttentionList
              title={`KYC waiting · ${kycWaiting.length}`}
              href="/admin/kyc"
              empty="The KYC queue is clear."
              items={kycWaiting.map((k) => {
                const c = customers.find((x) => x.id === k.customerRef);
                return {
                  key: k.id,
                  label: c?.name ?? k.customerRef,
                  meta: `${c?.type} · waiting ${ageDays(k.submittedAt)} days · ${k.assignedTo ?? "Unassigned"}`,
                  href: `/admin/kyc/${k.id}`,
                  status: k.status,
                };
              })}
            />
          )}
          {can("finance") && (
            <AttentionList
              title={`Unmatched payments · ${unmatched.length}`}
              href="/admin/finance"
              empty="Every payment is matched."
              items={unmatched.map((p) => ({
                key: p.id,
                label: `${money(p.amount)} from ${p.sender.split(" · ")[0]}`,
                meta: `${p.providerRef} · ${ageDays(p.date)} days ago`,
                href: "/admin/finance",
                status: p.status,
              }))}
            />
          )}
          {can("claims") && (
            <AttentionList
              title={`Claims without insurer update > ${thresholds.claimNoUpdateDays} days · ${stale.length}`}
              href="/admin/claims"
              empty="All open claims have recent insurer updates."
              items={stale.map((c) => ({
                key: c.id,
                label: `${c.reference} · ${c.customerName}`,
                meta: `${ageDays(c.lastInsurerUpdate ?? c.createdAt)} days since last insurer update`,
                href: `/admin/claims/${c.id}`,
                status: c.status,
              }))}
            />
          )}
          {can("finance") && (
            <AttentionList
              title={`Disbursements awaiting approval · ${pendingDsb.length}`}
              href="/admin/finance"
              empty="No disbursements waiting."
              items={pendingDsb.map((d) => ({
                key: d.id,
                label: `${d.reference} · ${money(d.amount)}`,
                meta: `${d.customerName} · ${lenderById(d.lenderId)?.name}`,
                href: `/admin/credit/${d.applicationId}`,
                status: d.status,
              }))}
            />
          )}
        </div>
      )}
    </>
  );
}
