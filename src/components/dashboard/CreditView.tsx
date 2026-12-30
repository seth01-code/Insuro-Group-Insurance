"use client";

import Link from "next/link";
import { ArrowUpRight, CreditCard, Plus } from "lucide-react";
import { Card, CardHeader, StatTile } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState, PageHeader, Table, Td } from "@/components/ui/Layout";
import { date, money, moneyShort } from "@/lib/format";
import { lenderById } from "@/lib/mock/catalogue";
import { CREDIT_MEANING } from "@/lib/statuses";
import { ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

export default function CreditView() {
  const { verified, data, profile } = useCustomer();
  if (!profile) return null;

  const header = (
    <PageHeader
      eyebrow="Credit"
      title="Loans and applications"
      description="Apply once and we route your application to lending partners that fit. Lenders make the credit decision and release the funds; you repay through your virtual account."
      actions={
        verified && (
          <Link href="/dashboard/credit/apply" className={buttonClass()}>
            <Plus size={15} /> Apply for credit
          </Link>
        )
      }
    />
  );

  if (!verified)
    return (
      <div>
        {header}
        <ServiceLock service="Credit" />
      </div>
    );

  const { facilities, applications } = data;
  const live = facilities.filter((f) => f.status === "Active" || f.status === "Overdue");
  const outstanding = live.reduce((s, f) => s + f.outstanding, 0);
  const nextDue = live
    .flatMap((f) => f.schedule.filter((s) => s.status === "Due" || s.status === "Overdue"))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const open = applications.filter((a) => !["Disbursed", "Declined", "Withdrawn", "Closed"].includes(a.status));

  return (
    <div className="space-y-6">
      {header}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile tone="orange" label="Outstanding" value={moneyShort(outstanding)} note={`Across ${live.length} loan${live.length === 1 ? "" : "s"}`} />
        <StatTile tone="dark" label="Next repayment" value={nextDue ? money(nextDue.amount) : "—"} note={nextDue ? `${nextDue.status === "Overdue" ? "Overdue since" : "Due"} ${date(nextDue.dueDate)}` : "Nothing due"} />
        <StatTile tone="light" label="Open applications" value={open.length} note={`${applications.length} in total`} />
      </div>

      <Card>
        <CardHeader title="Your loans" description="Facilities disbursed by our lending partners." />
        {facilities.length === 0 ? (
          <EmptyState icon={<CreditCard size={20} />} title="No loans yet" description="When a lender disburses an accepted offer, the loan appears here with its repayment schedule." className="py-8" />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {facilities.map((f) => {
              const next = f.schedule.find((s) => s.status === "Due" || s.status === "Overdue");
              const paid = f.schedule.filter((s) => s.status === "Paid").length;
              return (
                <Link key={f.id} href={`/dashboard/credit/${f.applicationId}`} className="group rounded-3xl border border-line p-5 transition hover:border-ink">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13.5px] font-extrabold text-ink">{f.reference}</p>
                      <p className="text-[12px] text-muted">{lenderById(f.lenderId)?.name}</p>
                    </div>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="mt-5 font-display text-[26px] leading-none font-extrabold text-ink">{money(f.outstanding)}</p>
                  <p className="mt-1 text-[11.5px] text-muted">outstanding of {money(f.amounts.disbursed)} disbursed</p>
                  <div className="mt-4 h-1.5 rounded-full bg-canvas">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${(paid / f.schedule.length) * 100}%` }} />
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[12px]">
                    <span className="text-muted">{paid} of {f.schedule.length} repayments made</span>
                    {next && (
                      <span className={next.status === "Overdue" ? "font-bold text-red-600" : "font-bold text-ink"}>
                        {money(next.amount)} {next.status === "Overdue" ? "overdue" : `due ${date(next.dueDate)}`}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Card>

      <Card>
        <CardHeader title="Applications" />
        {applications.length === 0 ? (
          <EmptyState title="No applications yet" action={<Link href="/dashboard/credit/apply" className={buttonClass({ size: "sm" })}>Apply for credit</Link>} className="py-8" />
        ) : (
          <Table head={["Reference", "Product", "Amount", "Status", "What it means", ""]}>
            {applications.map((a) => (
              <tr key={a.id} className="hover:bg-canvas/50">
                <Td className="font-bold">{a.status === "Draft" ? "Draft" : a.reference}</Td>
                <Td>{a.product}<span className="block text-[11px] text-muted">{a.purpose}</span></Td>
                <Td className="font-bold">{money(a.amountRequested)}</Td>
                <Td><StatusBadge status={a.status} /></Td>
                <Td className="max-w-56 text-muted">{CREDIT_MEANING[a.status]}</Td>
                <Td>
                  <Link href={`/dashboard/credit/${a.id}`} aria-label={`Open ${a.reference}`} className="inline-flex items-center gap-1 font-bold text-ink hover:text-brand">
                    Open <ArrowUpRight size={14} />
                  </Link>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
