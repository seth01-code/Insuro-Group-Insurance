"use client";

import clsx from "clsx";
import { useState } from "react";
import { Check, Clock, Loader2 } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CopyButton, useToast } from "@/components/ui/Interactive";
import { EmptyState, Notice, PageHeader } from "@/components/ui/Layout";
import { TODAY, date, daysBetween, money } from "@/lib/format";
import { insurerById, productById } from "@/lib/mock/catalogue";
import type { QuoteRequest } from "@/lib/mock/customer";
import { NotForProfile, ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

export default function QuoteDetail({ id }: { id: string }) {
  const { verified, data } = useCustomer();
  const req = data.quoteRequests.find((q) => q.id === id);
  if (!verified) return <ServiceLock service="Insurance" />;
  if (!req) return <NotForProfile what="Quote request" back={{ href: "/dashboard/insurance", label: "Back to insurance" }} />;
  return <Detail key={req.id} req={req} />;
}

function Detail({ req }: { req: QuoteRequest }) {
  const { account } = useCustomer();
  const { toast, toastNode } = useToast();
  const [selected, setSelected] = useState<string | undefined>(req.selectedQuoteId);
  const [status, setStatus] = useState(req.status);
  const quote = req.quotes.find((q) => q.id === selected);
  const paymentRef = quote ? `PRM-${req.reference.slice(-4)}-${quote.id.toUpperCase()}` : "";
  const sorted = [...req.quotes].sort((a, b) => a.premium - b.premium);

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        back={{ href: "/dashboard/insurance", label: "Insurance" }}
        eyebrow={`Quote request · ${req.reference}`}
        title={`${req.vehicle.make} ${req.vehicle.model}`}
        description={`${req.vehicle.year} · ${req.vehicle.registration} · ${money(req.vehicle.value)} · ${req.vehicle.use} use · ${req.coverType}`}
        actions={<StatusBadge status={status} />}
      />

      {req.quotes.length === 0 ? (
        <EmptyState
          icon={<Clock size={20} />}
          title="We're getting your quotes"
          description="Our insurance team has sent your details to insurers. We'll notify you as soon as quotes are entered, usually within 1–2 working days."
        />
      ) : (
        <Card>
          <CardHeader title="Your quotes" description="Prices from insurers, cheapest first. A quote can't be bought after its expiry date." />
          <ul className="space-y-3">
            {sorted.map((q) => {
              const expired = q.validUntil < TODAY;
              const days = daysBetween(TODAY, q.validUntil);
              const isSel = q.id === selected;
              const insurer = insurerById(q.insurerId);
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    disabled={expired || status === "Payment processing"}
                    onClick={() => setSelected(q.id)}
                    aria-pressed={isSel}
                    className={clsx(
                      "flex w-full flex-col gap-4 rounded-3xl border-2 p-5 text-left transition sm:flex-row sm:items-center",
                      isSel ? "border-brand bg-brand-soft" : "border-line hover:border-ink",
                      expired && "cursor-not-allowed opacity-50 hover:border-line",
                    )}
                  >
                    <span className={clsx("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2", isSel ? "border-brand bg-brand text-white" : "border-line")}>
                      {isSel && <Check size={13} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-extrabold text-ink">{insurer?.name}</span>
                      <span className="block text-[12px] text-muted">{productById(q.productId)?.name} · {q.cover}</span>
                      <span className="mt-1 block text-[11.5px] text-muted">Excess: {q.excess}</span>
                    </span>
                    <span className="sm:text-right">
                      <span className="block font-display text-[24px] font-extrabold text-ink">{money(q.premium)}</span>
                      {expired ? (
                        <Badge tone="neutral">Expired {date(q.validUntil)}</Badge>
                      ) : (
                        <Badge tone={days <= 7 ? "warning" : "neutral"}>Valid until {date(q.validUntil)}</Badge>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      {quote && account && (
        <section className="overflow-hidden rounded-3xl bg-night text-white">
          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-brand">Checkout</p>
              <p className="display mt-3 text-[32px]">Pay {money(quote.premium)}</p>
              <p className="mt-3 text-[13px] leading-relaxed text-white/70">
                Transfer the full premium from any bank into your virtual account and use the payment reference as the narration, so we can match it to this policy straight away. Paying in instalments comes later.
              </p>
              {status === "Payment processing" ? (
                <div className="mt-6 rounded-2xl bg-white/5 p-4 text-[12.5px] leading-relaxed text-white/80">
                  <p className="flex items-center gap-2 font-bold text-white"><Loader2 size={15} className="animate-spin text-brand" /> Waiting for your payment</p>
                  <p className="mt-1">Once it arrives and is matched, your policy moves to <strong>Awaiting insurer confirmation</strong>. It becomes active only after the insurer confirms issuance, then we upload your certificate.</p>
                </div>
              ) : (
                <Button
                  size="lg"
                  className="mt-6"
                  onClick={() => {
                    setStatus("Payment processing");
                    toast("Thanks, we'll confirm when the payment arrives");
                  }}
                >
                  I&apos;ve made the transfer
                </Button>
              )}
            </div>
            <div className="rounded-3xl bg-white/5 p-5">
              <KeyValue
                columns={1}
                className="[&_dd]:text-white [&_dt]:text-white/55"
                items={[
                  { label: "Amount", value: money(quote.premium) },
                  { label: "Bank", value: account.bankName },
                  { label: "Account number", value: <span className="inline-flex items-center gap-2">{account.accountNumber} <CopyButton variant="onDark" label="Copy" value={account.accountNumber.replace(/\s/g, "")} /></span> },
                  { label: "Account name", value: account.accountName },
                  { label: "Payment reference", value: <span className="inline-flex items-center gap-2 text-brand">{paymentRef} <CopyButton variant="onDark" label="Copy" value={paymentRef} /></span> },
                ]}
              />
            </div>
          </div>
        </section>
      )}
      {quote && !account && <Notice tone="info">Your virtual account is still being created. Checkout opens as soon as it&apos;s ready.</Notice>}
    </div>
  );
}
