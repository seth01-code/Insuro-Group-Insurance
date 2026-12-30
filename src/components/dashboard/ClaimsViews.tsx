"use client";

import clsx from "clsx";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Check, FileText, Plus, ShieldCheck } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { FileUpload, useToast, type UploadedFile } from "@/components/ui/Interactive";
import { EmptyState, Notice, PageHeader, ProgressSteps, Timeline, type TimelineEvent } from "@/components/ui/Layout";
import { TODAY, date, dateTime, money } from "@/lib/format";
import { insurerById, productById } from "@/lib/mock/catalogue";
import type { Claim } from "@/lib/mock/customer";
import { CLAIM_MEANING, type ClaimStatus } from "@/lib/statuses";
import { newReference, NotForProfile } from "./helpers";
import { useCustomer } from "./useCustomer";

/** Customer wording for a claim status. Never says "approved" before a decision. */
function claimLabel(s: ClaimStatus) {
  return s === "Insurer assessing" ? "Under review by the insurer" : s;
}

/* ───────── /dashboard/claims ───────── */

export function ClaimsView() {
  const { data } = useCustomer();
  const claims = data.claims;
  return (
    <div>
      <PageHeader
        eyebrow="Claims"
        title="Your claims"
        description="File a claim against an active policy and follow it to the end. Your insurer assesses and decides every claim; we handle the paperwork and keep you updated."
        actions={
          <Link href="/dashboard/claims/new" className={buttonClass()}>
            <Plus size={15} /> File a claim
          </Link>
        }
      />
      {claims.length === 0 ? (
        <EmptyState icon={<ShieldCheck size={20} />} title="No claims" description="If something happens to an insured vehicle, file a claim here." action={<Link href="/dashboard/claims/new" className={buttonClass({ size: "sm" })}>File a claim</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {claims.map((c) => {
            const policy = data.policies.find((p) => p.id === c.policyId);
            return (
              <Link key={c.id} href={`/dashboard/claims/${c.id}`} className="group rounded-3xl border border-line bg-surface p-5 transition hover:border-ink">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13.5px] font-extrabold text-ink">{c.reference}</p>
                    <p className="text-[12px] text-muted">{c.category}</p>
                  </div>
                  <ArrowUpRight size={16} className="text-muted group-hover:text-brand" />
                </div>
                <p className="mt-4 font-display text-[24px] font-extrabold text-ink">{money(c.amount)}</p>
                <p className="text-[11.5px] text-muted">{policy?.vehicle ?? "Policy"} · incident {date(c.incidentDate)}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusBadge status={c.status} />
                  <span className="text-[12px] text-muted">{claimLabel(c.status) !== c.status ? claimLabel(c.status) : CLAIM_MEANING[c.status]}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ───────── /dashboard/claims/new ───────── */

export function ClaimNew() {
  const params = useSearchParams();
  const { data } = useCustomer();
  const { toast, toastNode } = useToast();
  const policies = data.policies;
  const eligible = (s: string) => s === "Active" || s === "Renewal due";
  const pre = params.get("policy");
  const [policyId, setPolicyId] = useState<string>(pre && policies.some((p) => p.id === pre && eligible(p.status)) ? pre : "");
  const [f, setF] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Record<string, UploadedFile[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const policy = policies.find((p) => p.id === policyId);
  const product = policy ? productById(policy.productId) : undefined;
  const requirements = product?.claimRequirements ?? [];
  const requiredDocs = requirements.slice(0, 2);

  const header = (
    <PageHeader
      back={{ href: "/dashboard/claims", label: "Claims" }}
      eyebrow="New claim"
      title="File a claim"
      description="Tell us what happened and upload what your insurer needs. You can save a draft and come back."
    />
  );

  if (done)
    return (
      <div>
        {header}
        <Card className="bg-night text-white">
          <Check size={28} className="text-brand" />
          <p className="display mt-5 text-[30px]">Claim submitted</p>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/70">
            Reference <strong className="text-white">{done}</strong>. A claims officer will check it&apos;s complete, then send it to {insurerById(policy!.insurerId)?.name}. The insurer assesses and decides; we&apos;ll update you at every step.
          </p>
          <Link href="/dashboard/claims" className={buttonClass({ className: "mt-6" })}>Back to claims</Link>
        </Card>
      </div>
    );

  function set(k: string, v: string) {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  }

  function submit() {
    const e: Record<string, string> = {};
    if (!policy) e.policy = "Choose the policy this claim is for.";
    if (!f.incidentDate) e.incidentDate = "Enter when it happened.";
    else if (f.incidentDate > TODAY.slice(0, 10)) e.incidentDate = "The date can't be in the future.";
    if (!f.location?.trim()) e.location = "Enter where it happened.";
    if ((f.description ?? "").trim().length < 20) e.description = "Describe what happened in a few sentences.";
    requiredDocs.forEach((d) => {
      if (!docs[d]?.length) e[`doc-${d}`] = "Required";
    });
    setErrors(e);
    if (Object.keys(e).length) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(newReference("CLM"));
    }, 700);
  }

  return (
    <div>
      {toastNode}
      {header}
      <div className="space-y-6">
        <Card>
          <CardHeader title="Which policy?" description="Claims can only be filed against an active policy." />
          {errors.policy && <p className="mb-3 text-[12px] font-semibold text-red-600">{errors.policy}</p>}
          {policies.length === 0 ? (
            <EmptyState title="No policies on this profile" description="You need an active policy to file a claim." action={<Link href="/dashboard/insurance/quote" className={buttonClass({ size: "sm" })}>Get insurance</Link>} className="py-8" />
          ) : (
            <div role="radiogroup" className="grid gap-3 md:grid-cols-2">
              {policies.map((p) => {
                const ok = eligible(p.status);
                const sel = p.id === policyId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={sel}
                    disabled={!ok}
                    onClick={() => { setPolicyId(p.id); setErrors((e) => ({ ...e, policy: "" })); }}
                    className={clsx(
                      "rounded-3xl border-2 p-4 text-left transition",
                      sel ? "border-brand bg-brand-soft" : "border-line hover:border-ink",
                      !ok && "cursor-not-allowed opacity-55 hover:border-line",
                    )}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[13px] font-extrabold text-ink">{p.vehicle}</span>
                      <StatusBadge status={p.status} />
                    </span>
                    <span className="mt-1 block text-[11.5px] text-muted">{productById(p.productId)?.name} · {p.policyNumber ?? "number pending"}</span>
                    {!ok && (
                      <span className="mt-2 block text-[11.5px] font-semibold text-muted">
                        {p.status === "Claim in progress"
                          ? "A claim is already open on this policy."
                          : p.status === "Awaiting insurer confirmation"
                            ? "Not active until the insurer confirms it."
                            : `Can't claim on a ${p.status.toLowerCase()} policy.`}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        {policy && (
          <>
            <Card>
              <CardHeader title="What happened" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Date of incident" type="date" max={TODAY.slice(0, 10)} value={f.incidentDate ?? ""} onChange={(e) => set("incidentDate", e.target.value)} error={errors.incidentDate} />
                <Input label="Estimated loss or claim amount" optional prefix="₦" inputMode="numeric" value={f.amount ?? ""} onChange={(e) => { const d = e.target.value.replace(/\D/g, ""); set("amount", d ? Number(d).toLocaleString("en-NG") : ""); }} />
                <Input label="Location" placeholder="Street, area, city" value={f.location ?? ""} onChange={(e) => set("location", e.target.value)} error={errors.location} wrapperClassName="sm:col-span-2" />
                <Textarea label="Description" rows={5} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} error={errors.description} wrapperClassName="sm:col-span-2" placeholder="What happened, who was involved, and what was damaged" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Supporting documents" description={`${insurerById(policy.insurerId)?.short} asks for these for ${product?.name}.`} />
              <div className="space-y-3">
                {requirements.map((d) => (
                  <div key={d}>
                    <FileUpload label={d} required={requiredDocs.includes(d)} files={docs[d] ?? []} onChange={(v) => { setDocs((x) => ({ ...x, [d]: v })); setErrors((e) => ({ ...e, [`doc-${d}`]: "" })); }} />
                    {errors[`doc-${d}`] && <p className="mt-1.5 text-[12px] font-semibold text-red-600">This document is required.</p>}
                  </div>
                ))}
              </div>
            </Card>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => toast("Draft saved")}>Save draft</Button>
              <Button size="lg" onClick={submit} loading={submitting}>Submit claim</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────── /dashboard/claims/[id] ───────── */

const JOURNEY: ClaimStatus[] = ["Submitted", "Under Insuro review", "Submitted to insurer", "Insurer assessing", "Decision received", "Closed"];

function journeyIndex(s: ClaimStatus) {
  if (s === "Draft") return -1;
  if (s === "More information needed") return 1;
  if (s === "Settlement processing") return 4;
  return JOURNEY.indexOf(s);
}

export function ClaimDetail({ id }: { id: string }) {
  const { data } = useCustomer();
  const claim = data.claims.find((c) => c.id === id);
  if (!claim) return <NotForProfile what="Claim" back={{ href: "/dashboard/claims", label: "Back to claims" }} />;
  return <ClaimRecord key={claim.id} claim={claim} />;
}

function ClaimRecord({ claim }: { claim: Claim }) {
  const { data } = useCustomer();
  const { toast, toastNode } = useToast();
  const [outstanding, setOutstanding] = useState(claim.outstandingDocs);
  const [uploads, setUploads] = useState<Record<string, UploadedFile[]>>({});
  const [events, setEvents] = useState<TimelineEvent[]>(claim.timeline);
  const policy = data.policies.find((p) => p.id === claim.policyId);
  const insurer = policy ? insurerById(policy.insurerId) : undefined;
  const d = claim.decision;

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        back={{ href: "/dashboard/claims", label: "Claims" }}
        eyebrow={`Claim · ${claim.reference}`}
        title={claim.category}
        description={claim.description}
        actions={<StatusBadge status={claim.status} />}
      />

      <Card>
        <p className="text-[13px] font-extrabold text-ink">{claimLabel(claim.status) !== claim.status ? claimLabel(claim.status) : CLAIM_MEANING[claim.status]}</p>
        <ProgressSteps steps={JOURNEY.map((s) => (s === "Insurer assessing" ? "Insurer review" : s === "Under Insuro review" ? "Insuro review" : s))} current={journeyIndex(claim.status)} className="mt-5" />
      </Card>

      {d ? (
        <section className="rounded-3xl bg-night p-6 text-white sm:p-8">
          <p className="eyebrow text-brand">Insurer decision</p>
          <p className="display mt-3 text-[30px]">{d.outcome}</p>
          <KeyValue
            columns={3}
            className="mt-6 [&_dd]:text-white [&_dt]:text-white/55"
            items={[
              { label: "Insurer reference", value: d.insurerRef },
              { label: "Settlement amount", value: d.settlementAmount !== undefined ? money(d.settlementAmount) : "—" },
              { label: "Settlement date", value: d.settlementDate ? date(d.settlementDate) : "—" },
            ]}
          />
        </section>
      ) : (
        claim.status !== "Draft" && (
          <Notice tone="info" title="No decision yet">
            {insurer?.name ?? "Your insurer"} decides this claim. We&apos;ll tell you as soon as they do. Until then nothing on this page is a promise of payment.
          </Notice>
        )
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Claim details" />
            <KeyValue
              items={[
                { label: "Reference", value: claim.reference },
                { label: "Policy number", value: policy?.policyNumber ?? "—" },
                { label: "Vehicle", value: policy?.vehicle },
                { label: "Insurer", value: insurer?.name },
                { label: "Claim date", value: date(claim.createdAt) },
                { label: "Incident", value: `${date(claim.incidentDate)} · ${claim.location}` },
                { label: "Category", value: claim.category },
                { label: "Submitted amount", value: money(claim.amount) },
                { label: "Assigned contact", value: claim.contact },
                { label: "Status", value: claimLabel(claim.status) },
              ]}
            />
          </Card>
          <Card>
            <CardHeader title="Documents" />
            {outstanding.length > 0 && (
              <div className="mb-4 space-y-3">
                <Notice tone="warning" title="Outstanding documents">Upload these so the claim can move forward.</Notice>
                {outstanding.map((doc) => (
                  <FileUpload
                    key={doc}
                    label={doc}
                    required
                    files={uploads[doc] ?? []}
                    onChange={(v) => {
                      setUploads((u) => ({ ...u, [doc]: v }));
                      if (v.length) {
                        setOutstanding((o) => o.filter((x) => x !== doc));
                        setEvents((e) => [{ title: `Document uploaded: ${doc}`, at: new Date().toISOString(), by: "You" }, ...e]);
                        toast("Document uploaded");
                      }
                    }}
                  />
                ))}
              </div>
            )}
            <ul className="space-y-2">
              {claim.documents.map((doc) => (
                <li key={doc} className="flex items-center gap-3 rounded-2xl bg-canvas p-3 text-[12.5px] font-semibold text-ink">
                  <FileText size={15} className="text-muted" /> <span className="flex-1">{doc}</span> <Badge tone="success">Received</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <aside>
          <Card>
            <CardHeader title="Activity" />
            <Timeline events={events} formatDate={dateTime} />
          </Card>
        </aside>
      </div>
    </div>
  );
}
