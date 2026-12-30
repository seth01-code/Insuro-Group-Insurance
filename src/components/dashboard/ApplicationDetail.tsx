"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, FileText, Landmark, ShieldCheck } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { Dialog, FileUpload, OtpInput, ResendButton, useToast, type UploadedFile } from "@/components/ui/Interactive";
import { Notice, PageHeader, ProgressSteps, Timeline, type TimelineEvent } from "@/components/ui/Layout";
import { verifyOtp } from "@/lib/auth";
import { TODAY, date, dateTime, money } from "@/lib/format";
import { lenderById } from "@/lib/mock/catalogue";
import { facilityById, type CreditApplication, type Offer } from "@/lib/mock/customer";
import { CREDIT_MEANING, type CreditStatus } from "@/lib/statuses";
import { ScheduleTable } from "./cards";
import { NotForProfile, ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

const JOURNEY = ["Submitted", "Under review", "With lenders", "Offer", "Accepted", "Disbursed"];

function journeyIndex(s: CreditStatus) {
  switch (s) {
    case "Draft":
      return -1;
    case "Submitted":
    case "KYC pending":
      return 0;
    case "Under review":
    case "Documents requested":
      return 1;
    case "Submitted to partner":
    case "Partner review":
      return 2;
    case "Offer available":
    case "Awaiting acceptance":
      return 3;
    case "Awaiting conditions":
    case "Ready for disbursement":
      return 4;
    default:
      return 5;
  }
}

const ENDED: CreditStatus[] = ["Disbursed", "Declined", "Withdrawn", "Closed"];

export default function ApplicationDetail({ id }: { id: string }) {
  const { verified, data } = useCustomer();
  const app = data.applications.find((a) => a.id === id);
  if (!verified) return <ServiceLock service="Credit" />;
  if (!app) return <NotForProfile what="Application" back={{ href: "/dashboard/credit", label: "Back to credit" }} />;
  return <Detail key={app.id} app={app} />;
}

function Detail({ app }: { app: CreditApplication }) {
  const { toast, toastNode } = useToast();
  const { profile } = useCustomer();
  const [status, setStatus] = useState<CreditStatus>(app.status);
  const [docs, setDocs] = useState(app.documents);
  const [uploads, setUploads] = useState<Record<string, UploadedFile[]>>({});
  const [offer, setOffer] = useState<Offer | undefined>(app.offer);
  const [events, setEvents] = useState<TimelineEvent[]>(app.timeline);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [declineOpen, setDeclineOpen] = useState(false);
  const facility = app.facilityId ? facilityById(app.facilityId) : undefined;
  const actor = profile?.kind === "business" ? `You (for ${profile.name})` : "You";

  function log(title: string, note?: string) {
    setEvents((e) => [{ title, at: new Date().toISOString(), by: actor, note }, ...e]);
  }

  const outstandingDocs = docs.filter((d) => d.required && !d.uploaded);
  const idx = journeyIndex(status);

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        back={{ href: "/dashboard/credit", label: "Credit" }}
        eyebrow={`${app.product} · ${status === "Draft" ? "Draft" : app.reference}`}
        title={money(app.amountRequested)}
        description={app.purpose}
        actions={
          <>
            <StatusBadge status={status} />
            {!ENDED.includes(status) && status !== "Draft" && (
              <Button size="sm" variant="outline" onClick={() => setWithdrawOpen(true)}>Withdraw</Button>
            )}
            {status === "Draft" && (
              <Link href="/dashboard/credit/apply" className={buttonClass({ size: "sm" })}>Continue draft</Link>
            )}
          </>
        }
      />

      <Card>
        <p className="text-[13px] font-extrabold text-ink">{CREDIT_MEANING[status]}</p>
        {idx >= 0 && !["Declined", "Withdrawn"].includes(status) && <ProgressSteps steps={JOURNEY} current={idx} className="mt-5" />}
        {status === "Declined" && <p className="mt-2 text-[12.5px] text-muted">You can apply again at any time; we&apos;ll try other lending partners.</p>}
      </Card>

      {status === "Documents requested" && outstandingDocs.length > 0 && (
        <Notice tone="warning" title="We need more documents">
          {outstandingDocs.map((d) => d.requestedNote ?? d.name).join(" ")}
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {offer && (
            <OfferCard
              offer={offer}
              status={status}
              onAccepted={(at) => {
                setOffer({ ...offer, acceptedAt: at });
                const next = offer.conditions.length ? "Awaiting conditions" : "Ready for disbursement";
                setStatus(next);
                log("Offer accepted with OTP");
                toast("Offer accepted");
              }}
              onDecline={() => setDeclineOpen(true)}
            />
          )}

          {facility && (
            <Card>
              <CardHeader title={`Loan ${facility.reference}`} description={`Disbursed by ${lenderById(facility.lenderId)?.name} on ${date(facility.disbursedAt)}`} action={<StatusBadge status={facility.status} />} />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {Object.entries(facility.amounts).map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-canvas p-3">
                    <p className="text-[11px] font-semibold text-muted capitalize">{k}</p>
                    <p className="mt-1 text-[13px] font-extrabold text-ink">{money(v)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-night p-5 text-white">
                <div>
                  <p className="text-[12px] text-white/60">Outstanding</p>
                  <p className="font-display text-[28px] font-extrabold">{money(facility.outstanding)}</p>
                </div>
                <div className="text-right text-[12px] text-white/70">
                  Pay into your virtual account with reference
                  <p className="font-display text-[16px] font-extrabold text-brand">{facility.reference}</p>
                </div>
              </div>
              <div className="mt-5">
                <ScheduleTable schedule={facility.schedule} />
              </div>
              <Link href="/dashboard/account" className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-ink hover:text-brand">
                <Landmark size={14} /> How to repay through your account
              </Link>
            </Card>
          )}

          <Card>
            <CardHeader title="Documents" description="Required documents are marked. Upload replacements or answers to requests here." />
            <ul className="space-y-3">
              {docs.map((d) => (
                <li key={d.name}>
                  {d.uploaded ? (
                    <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white"><Check size={16} /></span>
                      <span className="min-w-0 flex-1 text-[13px] font-bold text-ink">{d.name}</span>
                      <Badge tone="success">Uploaded</Badge>
                    </div>
                  ) : ENDED.includes(status) ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-line p-3.5 text-[13px] text-muted">
                      <FileText size={16} /> {d.name} · not provided
                    </div>
                  ) : (
                    <div>
                      {d.requestedNote && <p className="mb-2 text-[12px] font-semibold text-amber-700">Requested: {d.requestedNote}</p>}
                      <FileUpload
                        label={d.name}
                        required={d.required}
                        files={uploads[d.name] ?? []}
                        onChange={(files) => {
                          setUploads((u) => ({ ...u, [d.name]: files }));
                          if (files.length) {
                            setDocs((all) => all.map((x) => (x.name === d.name ? { ...x, uploaded: true } : x)));
                            log(`Document uploaded: ${d.name}`);
                            toast("Document uploaded");
                            if (status === "Documents requested" && outstandingDocs.length <= 1) setStatus("Under review");
                          }
                        }}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader title="Details" />
            <KeyValue
              columns={1}
              items={[
                { label: "Reference", value: status === "Draft" ? "Issued on submission" : app.reference },
                { label: "Product", value: app.product },
                { label: "Requested", value: money(app.amountRequested) },
                { label: "Preferred period", value: `${app.tenorMonths} months` },
                { label: "Submitted", value: app.submittedAt ? dateTime(app.submittedAt) : "Not yet" },
              ]}
            />
          </Card>
          {app.submissions.length > 0 && (
            <Card>
              <CardHeader title="Lending partners" description="Only the items listed were shared, with your consent." />
              <ul className="space-y-3">
                {app.submissions.map((s) => (
                  <li key={s.lenderId} className="rounded-2xl bg-canvas p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12.5px] font-bold text-ink">{lenderById(s.lenderId)?.name}</p>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-1 text-[11.5px] text-muted">Sent {date(s.sentAt)} · {s.sharedItems.join(", ")}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card>
            <CardHeader title="Activity" />
            <Timeline events={events} formatDate={dateTime} />
          </Card>
        </aside>
      </div>

      <Dialog
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        title="Withdraw this application?"
        description="We'll stop processing it and tell any lenders it was sent to. You can apply again later."
        footer={
          <>
            <Button variant="outline" onClick={() => setWithdrawOpen(false)}>Keep it</Button>
            <Button variant="danger" onClick={() => { setStatus("Withdrawn"); log("Application withdrawn"); setWithdrawOpen(false); toast("Application withdrawn"); }}>
              Withdraw
            </Button>
          </>
        }
      />
      <Dialog
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        title="Decline this offer?"
        description="The lender will be told you've declined. This application will close."
        footer={
          <>
            <Button variant="outline" onClick={() => setDeclineOpen(false)}>Go back</Button>
            <Button variant="danger" onClick={() => { setStatus("Withdrawn"); log("Offer declined by customer"); setDeclineOpen(false); toast("Offer declined"); }}>
              Decline offer
            </Button>
          </>
        }
      />
    </div>
  );
}

function OfferCard({
  offer,
  status,
  onAccepted,
  onDecline,
}: {
  offer: Offer;
  status: CreditStatus;
  onAccepted: (at: string) => void;
  onDecline: () => void;
}) {
  const [step, setStep] = useState<"view" | "otp">("view");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const lender = lenderById(offer.lenderId);
  const total = offer.monthlyRepayment * offer.tenorMonths;
  const expired = offer.validUntil < TODAY;
  const canAccept = !offer.acceptedAt && !expired && (status === "Offer available" || status === "Awaiting acceptance");

  async function confirm() {
    setChecking(true);
    setError(null);
    const ok = await verifyOtp(code);
    setChecking(false);
    if (!ok) {
      setError("That code isn't right or has expired. Check the SMS and try again.");
      return;
    }
    onAccepted(new Date().toISOString());
    setStep("view");
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3 bg-brand p-5 text-white sm:p-6">
        <div>
          <p className="eyebrow text-white/80">Offer from {lender?.name}</p>
          <p className="display mt-2 text-[34px]">{money(offer.amount)}</p>
          <p className="mt-1 text-[12.5px] text-white/85">over {offer.tenorMonths} months · {money(offer.monthlyRepayment)} a month</p>
        </div>
        {offer.acceptedAt ? (
          <Badge tone="dark">Accepted {dateTime(offer.acceptedAt)}</Badge>
        ) : expired ? (
          <Badge tone="dark">Expired</Badge>
        ) : (
          <Badge tone="dark">Valid until {date(offer.validUntil)}</Badge>
        )}
      </div>
      <div className="p-5 sm:p-6">
        <KeyValue
          columns={3}
          items={[
            { label: "Amount offered", value: money(offer.amount) },
            { label: "Interest rate", value: offer.interestRate },
            { label: "Fees", value: money(offer.fees) },
            { label: "Monthly repayment", value: money(offer.monthlyRepayment) },
            { label: "Total you'll repay", value: money(total) },
            { label: "Cost of credit", value: money(total - offer.amount + offer.fees) },
          ]}
        />
        <div className="mt-5 rounded-2xl bg-canvas p-4 text-[12.5px]">
          <p className="font-bold text-ink">Conditions before funds are released</p>
          {offer.conditions.length ? (
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted">
              {offer.conditions.map((c) => <li key={c}>{c}</li>)}
            </ul>
          ) : (
            <p className="mt-1 text-muted">None.</p>
          )}
        </div>

        {canAccept && step === "view" && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => setStep("otp")}>
              <ShieldCheck size={15} /> Accept offer
            </Button>
            <Button variant="outline" onClick={onDecline}>Decline</Button>
          </div>
        )}
        {canAccept && step === "otp" && (
          <div className="mt-6 rounded-2xl border border-line p-5">
            <p className="text-[13px] font-extrabold text-ink">Confirm with the code we sent to your phone</p>
            <p className="mt-1 text-[12px] text-muted">Accepting is binding once the lender disburses. Your acceptance is time-stamped.</p>
            <div className="mt-4">
              <OtpInput value={code} onChange={(v) => { setCode(v); setError(null); }} invalid={!!error} autoFocus />
            </div>
            {error && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-600">{error}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button onClick={confirm} loading={checking} disabled={code.length !== 6}>Confirm acceptance</Button>
              <Button variant="ghost" onClick={() => setStep("view")}>Cancel</Button>
              <ResendButton onResend={() => setCode("")} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
