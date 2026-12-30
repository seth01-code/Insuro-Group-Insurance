"use client";

import Link from "next/link";
import { Download, FileText, RefreshCw, ShieldCheck } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Interactive";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { TODAY, date, dateTime, daysBetween, money } from "@/lib/format";
import { insurerById, productById } from "@/lib/mock/catalogue";
import { claimById } from "@/lib/mock/customer";
import { downloadText, NotForProfile, ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

export default function PolicyDetail({ id }: { id: string }) {
  const { verified, data } = useCustomer();
  const { toast, toastNode } = useToast();
  const p = data.policies.find((x) => x.id === id);
  if (!verified) return <ServiceLock service="Insurance" />;
  if (!p) return <NotForProfile what="Policy" back={{ href: "/dashboard/insurance", label: "Back to insurance" }} />;

  const product = productById(p.productId);
  const insurer = insurerById(p.insurerId);
  const canClaim = p.status === "Active" || p.status === "Renewal due";
  const daysLeft = daysBetween(TODAY, p.endDate);

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        back={{ href: "/dashboard/insurance", label: "Insurance" }}
        eyebrow={`${product?.name} · ${insurer?.short}`}
        title={p.vehicle}
        description={p.policyNumber ? `Policy ${p.policyNumber}` : "Policy number pending insurer confirmation"}
        actions={
          <>
            <StatusBadge status={p.status} />
            {p.status === "Renewal due" && (
              <Link href={`/dashboard/insurance/quote?renew=${p.id}`} className={buttonClass({ size: "sm" })}>
                <RefreshCw size={14} /> Renew
              </Link>
            )}
            {canClaim && (
              <Link href={`/dashboard/claims/new?policy=${p.id}`} className={buttonClass({ size: "sm", variant: "dark" })}>
                <ShieldCheck size={14} /> File a claim
              </Link>
            )}
          </>
        }
      />

      {p.status === "Awaiting insurer confirmation" && (
        <Notice tone="info" title="Waiting for the insurer">
          Your premium has been received and sent to {insurer?.name}. This policy becomes active once they confirm issuance; we&apos;ll then upload your policy number and certificate.
        </Notice>
      )}
      {p.status === "Renewal due" && (
        <Notice tone="warning" title={`Ends in ${daysLeft} days`}>
          Renew before {date(p.endDate)} to stay covered. Renewal starts a new quote request with your details filled in.
        </Notice>
      )}
      {p.status === "Claim in progress" && (
        <Notice tone="info" title="A claim is open on this policy">
          You&apos;ll see updates on the claim page. The insurer decides claims; we keep you informed at every step.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Policy record" />
            <KeyValue
              items={[
                { label: "Policy number", value: p.policyNumber ?? "Pending insurer confirmation" },
                { label: "Insurer", value: insurer?.name },
                { label: "Product", value: `${product?.name} (${product?.coverType})` },
                { label: "Premium paid", value: money(p.premiumPaid) },
                { label: "Start date", value: date(p.startDate) },
                { label: "End date", value: date(p.endDate) },
                { label: "Renewal date", value: date(p.endDate) },
                { label: "Status", value: <StatusBadge status={p.status} /> },
              ]}
            />
            <div className="mt-6">
              <p className="mb-2 text-[12px] font-bold text-muted">Coverage</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {p.coverage.map((c) => (
                  <li key={c} className="rounded-2xl bg-canvas px-3.5 py-2.5 text-[12.5px] font-semibold text-ink">{c}</li>
                ))}
              </ul>
            </div>
          </Card>

          <Card>
            <CardHeader title="Payment history" />
            <Table head={["Date", "Amount", "Reference"]}>
              {p.payments.map((pay) => (
                <tr key={pay.ref}>
                  <Td>{dateTime(pay.date)}</Td>
                  <Td className="font-bold">{money(pay.amount)}</Td>
                  <Td className="text-muted">{pay.ref}</Td>
                </tr>
              ))}
            </Table>
          </Card>

          <Card>
            <CardHeader title="Claims history" />
            {p.claimIds.length === 0 ? (
              <p className="text-[12.5px] text-muted">No claims on this policy.</p>
            ) : (
              <ul className="space-y-2">
                {p.claimIds.map((cid) => {
                  const c = claimById(cid);
                  if (!c) return null;
                  return (
                    <li key={cid}>
                      <Link href={`/dashboard/claims/${cid}`} className="flex items-center justify-between gap-3 rounded-2xl bg-canvas p-3.5 hover:bg-line">
                        <span className="text-[12.5px] font-bold text-ink">{c.reference} · {c.category}</span>
                        <StatusBadge status={c.status} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader title="Documents" />
            {p.documents.length === 0 ? (
              <EmptyState icon={<FileText size={18} />} title="No documents yet" description="Your certificate appears here once the insurer confirms." className="py-6" />
            ) : (
              <ul className="space-y-2">
                {p.documents.map((d) => (
                  <li key={d.name}>
                    <button
                      type="button"
                      onClick={() => {
                        downloadText(d.name.replace(/\.pdf$/, ".txt"), `${d.name}\nPolicy ${p.policyNumber}\n${insurer?.name}\n(Demo document)`);
                        toast("Download started");
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl bg-canvas p-3.5 text-left hover:bg-line"
                    >
                      <FileText size={16} className="shrink-0 text-muted" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-bold text-ink">{d.name}</span>
                        <span className="block text-[11px] text-muted">Uploaded {date(d.uploadedAt)}</span>
                      </span>
                      <Download size={15} className="shrink-0 text-ink" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title="Activity" />
            <Timeline events={p.timeline} formatDate={dateTime} />
          </Card>
        </aside>
      </div>
    </div>
  );
}
