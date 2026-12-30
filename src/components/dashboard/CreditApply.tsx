"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, CircleDashed } from "lucide-react";
import clsx from "clsx";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { FileUpload, useToast, type UploadedFile } from "@/components/ui/Interactive";
import { Notice, PageHeader } from "@/components/ui/Layout";
import { newReference, ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

interface DocSpec {
  key: string;
  label: string;
  required: boolean;
  hint?: string;
}

const PERSONAL_DOCS: DocSpec[] = [
  { key: "statement", label: "Bank statement (last 6 months)", required: true },
  { key: "payslip", label: "Payslips (last 3 months)", required: false, hint: "Required if you're employed" },
  { key: "other", label: "Other supporting documents", required: false },
];

const BUSINESS_DOCS: DocSpec[] = [
  { key: "bizStatement", label: "Business bank statements (last 12 months)", required: true },
  { key: "financials", label: "Audited financials or management accounts", required: false, hint: "Where available" },
  { key: "contracts", label: "Contracts, purchase orders or invoices", required: false },
  { key: "tax", label: "Tax documents", required: false },
];

const num = (s: string) => Number(s.replace(/,/g, "")) || 0;
const digits = (s: string) => s.replace(/[^\d]/g, "");

export default function CreditApply() {
  const { verified, profile } = useCustomer();
  const { toast, toastNode } = useToast();
  const business = profile?.kind === "business";
  const [f, setF] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Record<string, UploadedFile[]>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!profile) return null;

  const header = (
    <PageHeader
      back={{ href: "/dashboard/credit", label: "Credit" }}
      eyebrow={business ? `Business loan · ${profile.name}` : "Personal loan"}
      title="Apply for credit"
      description="Tell us what you need. We review it, then send only the information a lender needs, with your consent, to partners that fit."
    />
  );

  if (!verified)
    return (
      <div>
        {header}
        <ServiceLock service="Credit" />
      </div>
    );

  if (submitted)
    return (
      <div>
        {header}
        <Card className="bg-night text-white">
          <Check size={28} className="text-brand" />
          <p className="display mt-5 text-[30px]">Application submitted</p>
          <p className="mt-2 text-[13px] text-white/70">
            Reference <strong className="text-white">{submitted}</strong>. We&apos;ve sent it to your email too.
          </p>
          <ol className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              ["Review", "A credit officer checks your application and documents, usually within 2 working days."],
              ["Lender matching", "We send it to lending partners that fit, sharing only what each one needs."],
              ["Offer", "If a lender makes an offer you'll see it in plain terms and decide whether to accept."],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-2xl bg-white/5 p-4">
                <p className="font-display text-[22px] font-extrabold text-brand">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-[13px] font-bold">{t}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/65">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex gap-2">
            <Link href="/dashboard/credit" className={buttonClass({ variant: "primary" })}>View applications</Link>
            <Link href="/dashboard" className={buttonClass({ variant: "light" })}>Dashboard</Link>
          </div>
        </Card>
      </div>
    );

  const docSpecs = business ? BUSINESS_DOCS : PERSONAL_DOCS;
  const employed = f.employment === "Employed";
  const requiredDocs = docSpecs.filter((d) => d.required || (d.key === "payslip" && employed));

  function set(k: string, v: string) {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    const amount = num(f.amount ?? "");
    if (amount < 50000) e.amount = "The minimum is ₦50,000.";
    if (!f.purpose?.trim()) e.purpose = "Tell us what the money is for.";
    if (!f.tenor) e.tenor = "Choose a repayment period.";
    if (business) {
      if (!f.turnover) e.turnover = "Enter annual turnover.";
      if (!f.revenue) e.revenue = "Enter monthly revenue.";
      if (!f.expenses) e.expenses = "Enter monthly expenses.";
      if (!f.liabilities) e.liabilities = "Enter 0 if none.";
      if (!f.repaymentSource?.trim()) e.repaymentSource = "Explain how the loan will be repaid.";
    } else {
      if (!f.income) e.income = "Enter your monthly income.";
      if (!f.employment) e.employment = "Choose your employment status.";
      if (employed && !f.employer?.trim()) e.employer = "Enter your employer.";
      if (!f.debts) e.debts = "Enter 0 if none.";
    }
    requiredDocs.forEach((d) => {
      if (!docs[d.key]?.length) e[`doc-${d.key}`] = "Required";
    });
    return e;
  }

  const ready = Object.keys(validate()).length === 0;

  function submit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(newReference("CR"));
    }, 700);
  }

  const money = (k: string, label: string, opts: { optional?: boolean; hint?: string } = {}) => (
    <Input label={label} prefix="₦" inputMode="numeric" value={f[k] ?? ""} optional={opts.optional} hint={opts.hint} onChange={(e) => {
        const d = digits(e.target.value);
        set(k, d ? Number(d).toLocaleString("en-NG") : "");
      }} error={errors[k]} />
  );

  return (
    <div>
      {toastNode}
      {header}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="The loan" />
            <div className="grid gap-4 sm:grid-cols-2">
              {money("amount", "Amount needed")}
              <Select label="Preferred repayment period" value={f.tenor ?? ""} onChange={(e) => set("tenor", e.target.value)} options={(business ? [6, 9, 12, 18, 24, 36] : [1, 2, 3, 4, 6, 9, 12]).map((m) => ({ value: String(m), label: `${m} month${m > 1 ? "s" : ""}` }))} error={errors.tenor} />
              <Textarea label="Purpose" rows={3} value={f.purpose ?? ""} onChange={(e) => set("purpose", e.target.value)} error={errors.purpose} wrapperClassName="sm:col-span-2" placeholder={business ? "e.g. Buy two delivery vans for a new haulage contract" : "e.g. Rent renewal"} />
            </div>
          </Card>

          {business ? (
            <Card>
              <CardHeader title="Business finances" description="Use your latest figures. Lenders compare them with your statements." />
              <div className="grid gap-4 sm:grid-cols-2">
                {money("turnover", "Annual turnover")}
                {money("revenue", "Monthly revenue")}
                {money("expenses", "Monthly expenses")}
                {money("liabilities", "Existing liabilities")}
                <Textarea label="Repayment source" rows={2} value={f.repaymentSource ?? ""} onChange={(e) => set("repaymentSource", e.target.value)} error={errors.repaymentSource} wrapperClassName="sm:col-span-2" placeholder="e.g. Monthly payments from our haulage contract with a major retailer" />
                <Textarea label="Collateral" optional rows={2} value={f.collateral ?? ""} onChange={(e) => set("collateral", e.target.value)} wrapperClassName="sm:col-span-2" placeholder="Describe any assets you can offer as security" />
              </div>
            </Card>
          ) : (
            <Card>
              <CardHeader title="Income and commitments" />
              <div className="grid gap-4 sm:grid-cols-2">
                {money("income", "Monthly income")}
                <Select label="Employment status" value={f.employment ?? ""} onChange={(e) => set("employment", e.target.value)} options={["Employed", "Self-employed", "Unemployed", "Retired"]} error={errors.employment} />
                <Input label="Employer" optional={!employed} value={f.employer ?? ""} onChange={(e) => set("employer", e.target.value)} error={errors.employer} />
                {money("debts", "Existing monthly debt repayments", { hint: "Enter 0 if none" })}
              </div>
            </Card>
          )}

          <Card>
            <CardHeader title="Documents" description="You can upload straight from your phone. Required documents are marked." />
            <div className="space-y-3">
              {docSpecs.map((d) => {
                const req = d.required || (d.key === "payslip" && employed);
                return (
                  <div key={d.key}>
                    <FileUpload label={d.label} hint={d.hint} required={req} files={docs[d.key] ?? []} onChange={(files) => { setDocs((x) => ({ ...x, [d.key]: files })); setErrors((e) => ({ ...e, [`doc-${d.key}`]: "" })); }} />
                    {errors[`doc-${d.key}`] && <p className="mt-1.5 text-[12px] font-semibold text-red-600">This document is required.</p>}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader title="Checklist" />
            <ul className="space-y-2.5 text-[12.5px]">
              {[
                ["Verified profile", true],
                ["Loan details", !!f.amount && !!f.purpose && !!f.tenor],
                [business ? "Business finances" : "Income details", business ? !!(f.turnover && f.revenue && f.expenses && f.liabilities && f.repaymentSource) : !!(f.income && f.employment && f.debts)],
                ...requiredDocs.map((d) => [d.label, !!docs[d.key]?.length] as [string, boolean]),
              ].map(([label, done]) => (
                <li key={String(label)} className="flex items-center gap-2">
                  {done ? <Check size={15} className="text-emerald-600" /> : <CircleDashed size={15} className="text-muted" />}
                  <span className={clsx(done ? "font-semibold text-ink" : "text-muted")}>{label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={submit} loading={submitting} disabled={!ready}>Submit application</Button>
              <Button variant="outline" onClick={() => toast("Draft saved")}>Save as draft</Button>
            </div>
            {!ready && <p className="mt-3 text-[11.5px] text-muted">Submit unlocks when every required field and document is in.</p>}
          </Card>
          <Notice tone="info">
            Insuro reviews and routes your application. The lender makes the credit decision. You&apos;ll always see and accept an offer before anything is disbursed.
          </Notice>
        </aside>
      </div>
    </div>
  );
}
