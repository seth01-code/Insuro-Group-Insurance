"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Plus, Trash2, UserRound } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { FileUpload, type UploadedFile } from "@/components/ui/Interactive";
import { LockedPanel, Notice, PageHeader, Stepper } from "@/components/ui/Layout";
import { addBusinessProfile, type BusinessProfile } from "@/lib/auth";
import { mask } from "@/lib/format";
import { NIGERIAN_STATES } from "./helpers";
import { useCustomer } from "./useCustomer";

const STEPS = ["Business information", "Documents", "Directors & owners", "Authorised representative", "Financial information", "Review & submit"];

interface Person {
  fullName: string;
  bvn: string;
  nin: string;
  dob: string;
  idType: string;
  idNumber: string;
  phone: string;
  email: string;
  address: string;
  position: string;
  shareholding: string;
}

const EMPTY_PERSON: Person = {
  fullName: "", bvn: "", nin: "", dob: "", idType: "", idNumber: "", phone: "", email: "", address: "", position: "", shareholding: "",
};

interface Biz {
  name: string;
  cac: string;
  type: string;
  category: string;
  industry: string;
  incorporated: string;
  regAddress: string;
  regState: string;
  opAddress: string;
  phone: string;
  email: string;
  tin: string;
  nature: string;
  cacCert: UploadedFile[];
  statusReport: UploadedFile[];
  proofAddress: UploadedFile[];
  people: Person[];
  turnover: string;
  revenue: string;
  expenses: string;
  liabilities: string;
  statements: UploadedFile[];
}

const EMPTY: Biz = {
  name: "", cac: "", type: "", category: "", industry: "", incorporated: "", regAddress: "", regState: "", opAddress: "", phone: "", email: "", tin: "", nature: "",
  cacCert: [], statusReport: [], proofAddress: [],
  people: [{ ...EMPTY_PERSON }],
  turnover: "", revenue: "", expenses: "", liabilities: "", statements: [],
};

type Errors = Record<string, string | undefined>;

function validate(step: number, b: Biz): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (b.name.trim().length < 3) e.name = "Enter the name exactly as registered with CAC.";
    if (!/^(RC|BN|IT)?\s?\d{5,8}$/i.test(b.cac.trim())) e.cac = "Enter a CAC number like RC 1234567 or BN 1234567.";
    if (!b.type) e.type = "Choose a business type.";
    if (!b.category) e.category = "Choose a category.";
    if (!b.industry) e.industry = "Choose an industry.";
    if (!b.incorporated) e.incorporated = "Enter the incorporation date.";
    if (!b.regAddress.trim()) e.regAddress = "Enter the registered address.";
    if (!b.regState) e.regState = "Choose a state.";
    if (!b.phone.trim()) e.phone = "Enter a business phone number.";
    if (!/^\S+@\S+\.\S+$/.test(b.email)) e.email = "Enter a valid business email.";
    if (b.nature.trim().length < 10) e.nature = "Describe what the business does in a sentence or two.";
  }
  if (step === 1) {
    if (!b.cacCert.length) e.cacCert = "Upload the CAC certificate.";
    if (!b.statusReport.length) e.statusReport = "Upload the CAC status report.";
    if (!b.proofAddress.length) e.proofAddress = "Upload proof of the business address.";
  }
  if (step === 2) {
    b.people.forEach((p, i) => {
      if (p.fullName.trim().length < 3) e[`p${i}.fullName`] = "Enter the full name.";
      if (!/^\d{11}$/.test(p.bvn)) e[`p${i}.bvn`] = "BVN is 11 digits.";
      if (!/^\d{11}$/.test(p.nin)) e[`p${i}.nin`] = "NIN is 11 digits.";
      if (!p.dob) e[`p${i}.dob`] = "Enter date of birth.";
      if (!p.position) e[`p${i}.position`] = "Choose a position.";
      if (!p.phone.trim()) e[`p${i}.phone`] = "Enter a phone number.";
    });
    const total = b.people.reduce((s, p) => s + (Number(p.shareholding) || 0), 0);
    if (total > 100) e.shares = `Shareholdings add up to ${total}%. They can't exceed 100%.`;
  }
  return e;
}

export default function BusinessOnboarding() {
  const { user, profile, switchProfile } = useCustomer();
  const [b, setB] = useState<Biz>(EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState<BusinessProfile | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user || !profile) return null;

  const header = (
    <PageHeader
      back={{ href: "/dashboard", label: "Dashboard" }}
      eyebrow="Business onboarding"
      title="Add a business profile"
      description="Register your business under the same login. The business gets its own profile, verification and dedicated virtual account; you act for it as the authorised representative."
    />
  );

  if (user.kycStatus !== "Approved") {
    return (
      <div>
        {header}
        <LockedPanel
          title="Verify yourself first"
          reason="Only a verified individual can add a business profile and act as its authorised representative. Finish your own identity verification first."
          action={<Link href="/dashboard/verification" className={buttonClass()}>Go to verification <ArrowRight size={15} /></Link>}
        />
      </div>
    );
  }

  if (created) {
    return (
      <div>
        {header}
        <Card className="bg-night text-white">
          <Building2 size={28} className="text-brand" />
          <p className="display mt-5 text-[28px]">{created.name} submitted</p>
          <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-white/70">
            Business customer ID <strong className="text-white">{created.customerId}</strong>. Our compliance team will review the business and the directors you listed. In the MVP directors are reviewed by staff; we may contact you for more documents. Credit, insurance and the business virtual account unlock once the review is approved.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              onClick={() => switchProfile(created.id)}
            >
              Switch to this profile
            </Button>
            <Link href="/dashboard" className={buttonClass({ variant: "light" })}>Back to dashboard</Link>
          </div>
        </Card>
      </div>
    );
  }

  function set<K extends keyof Biz>(k: K, v: Biz[K]) {
    setB((x) => ({ ...x, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function setPerson(i: number, k: keyof Person, v: string) {
    setB((x) => ({ ...x, people: x.people.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }));
    setErrors((e) => ({ ...e, [`p${i}.${k}`]: undefined, shares: undefined }));
  }

  function next() {
    const e = validate(step, b);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStep((s) => s + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submit() {
    for (let s = 0; s < 3; s++) {
      const e = validate(s, b);
      if (Object.keys(e).length) {
        setStep(s);
        setErrors(e);
        return;
      }
    }
    setSubmitting(true);
    setTimeout(() => {
      setCreated(addBusinessProfile({ name: b.name, cac: b.cac.toUpperCase() }));
      setSubmitting(false);
    }, 700);
  }

  const totalShares = b.people.reduce((s, p) => s + (Number(p.shareholding) || 0), 0);

  return (
    <div>
      {header}
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Card className="h-fit p-3 sm:p-3">
          <Stepper steps={STEPS} current={step} onSelect={setStep} />
        </Card>
        <Card>
          {step === 0 && (
            <div className="space-y-5">
              <CardHeader title="Business information" className="mb-0" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Registered name" value={b.name} onChange={(e) => set("name", e.target.value)} error={errors.name} wrapperClassName="sm:col-span-2" />
                <Input label="CAC number" placeholder="RC 1234567" value={b.cac} onChange={(e) => set("cac", e.target.value)} error={errors.cac} />
                <Select label="Business type" value={b.type} onChange={(e) => set("type", e.target.value)} options={["Limited company", "Business name", "Partnership", "Other"]} error={errors.type} />
                <Select label="Category" value={b.category} onChange={(e) => set("category", e.target.value)} options={["Micro (under 10 staff)", "Small (10 – 49 staff)", "Medium (50 – 199 staff)", "Large (200+ staff)"]} error={errors.category} />
                <Select label="Industry" value={b.industry} onChange={(e) => set("industry", e.target.value)} options={["Logistics & transport", "Retail & trade", "Manufacturing", "Agriculture", "Technology", "Professional services", "Construction", "Hospitality", "Health", "Other"]} error={errors.industry} />
                <Input label="Incorporation date" type="date" value={b.incorporated} onChange={(e) => set("incorporated", e.target.value)} error={errors.incorporated} />
                <Input label="TIN" optional value={b.tin} onChange={(e) => set("tin", e.target.value)} hint="Tax identification number, where applicable" />
                <Input label="Registered address" value={b.regAddress} onChange={(e) => set("regAddress", e.target.value)} error={errors.regAddress} />
                <Select label="State" value={b.regState} onChange={(e) => set("regState", e.target.value)} options={NIGERIAN_STATES} error={errors.regState} />
                <Input label="Operating address" optional hint="Leave blank if it's the same as the registered address" value={b.opAddress} onChange={(e) => set("opAddress", e.target.value)} wrapperClassName="sm:col-span-2" />
                <Input label="Business phone" type="tel" value={b.phone} onChange={(e) => set("phone", e.target.value)} error={errors.phone} />
                <Input label="Business email" type="email" value={b.email} onChange={(e) => set("email", e.target.value)} error={errors.email} />
                <Textarea label="Nature of business" rows={3} value={b.nature} onChange={(e) => set("nature", e.target.value)} error={errors.nature} wrapperClassName="sm:col-span-2" />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <CardHeader title="Documents" description="Clear scans or photos. Other documents a product needs can be added later." className="mb-0" />
              {(
                [
                  ["cacCert", "CAC certificate of incorporation or registration"],
                  ["statusReport", "CAC status report"],
                  ["proofAddress", "Proof of business address"],
                ] as const
              ).map(([k, label]) => (
                <div key={k}>
                  <FileUpload label={label} required multiple={false} files={b[k]} onChange={(f) => set(k, f)} />
                  {errors[k] && <p className="mt-1.5 text-[12px] font-semibold text-red-600">{errors[k]}</p>}
                </div>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <CardHeader
                title="Directors and beneficial owners"
                description="List every director and anyone who owns 5% or more. A person already verified with Insuro is matched to their existing identity, so nobody is recorded twice."
                className="mb-0"
              />
              {b.people.map((p, i) => (
                <div key={i} className="rounded-3xl border border-line p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <p className="flex items-center gap-2 text-[13px] font-extrabold text-ink">
                      <UserRound size={16} /> Person {i + 1}
                    </p>
                    {b.people.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setB((x) => ({ ...x, people: x.people.filter((_, j) => j !== i) }))}
                        className="inline-flex items-center gap-1 text-[12px] font-bold text-red-600 hover:underline"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Full name" value={p.fullName} onChange={(e) => setPerson(i, "fullName", e.target.value)} error={errors[`p${i}.fullName`]} />
                    <Select label="Position" value={p.position} onChange={(e) => setPerson(i, "position", e.target.value)} options={["Director", "Managing director", "Shareholder", "Director and shareholder", "Partner", "Proprietor"]} error={errors[`p${i}.position`]} />
                    <Input label="BVN" inputMode="numeric" maxLength={11} value={p.bvn} onChange={(e) => setPerson(i, "bvn", e.target.value.replace(/\D/g, ""))} error={errors[`p${i}.bvn`]} />
                    <Input label="NIN" inputMode="numeric" maxLength={11} value={p.nin} onChange={(e) => setPerson(i, "nin", e.target.value.replace(/\D/g, ""))} error={errors[`p${i}.nin`]} />
                    <Input label="Date of birth" type="date" value={p.dob} onChange={(e) => setPerson(i, "dob", e.target.value)} error={errors[`p${i}.dob`]} />
                    <Input label="Shareholding" optional inputMode="decimal" value={p.shareholding} onChange={(e) => setPerson(i, "shareholding", e.target.value.replace(/[^\d.]/g, ""))} hint="Percentage, where applicable" />
                    <Select label="ID type" optional value={p.idType} onChange={(e) => setPerson(i, "idType", e.target.value)} options={["National ID card", "International passport", "Driver's licence", "Voter's card"]} />
                    <Input label="ID number" optional value={p.idNumber} onChange={(e) => setPerson(i, "idNumber", e.target.value)} />
                    <Input label="Phone" type="tel" value={p.phone} onChange={(e) => setPerson(i, "phone", e.target.value)} error={errors[`p${i}.phone`]} />
                    <Input label="Email" optional type="email" value={p.email} onChange={(e) => setPerson(i, "email", e.target.value)} />
                    <Input label="Residential address" optional value={p.address} onChange={(e) => setPerson(i, "address", e.target.value)} wrapperClassName="sm:col-span-2" />
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" onClick={() => setB((x) => ({ ...x, people: [...x.people, { ...EMPTY_PERSON }] }))}>
                  <Plus size={15} /> Add another person
                </Button>
                <p className={totalShares > 100 ? "text-[12.5px] font-bold text-red-600" : "text-[12.5px] font-semibold text-muted"}>
                  Total shareholding listed: {totalShares}%
                </p>
              </div>
              {errors.shares && <Notice tone="danger">{errors.shares}</Notice>}
              <Notice tone="info">In the MVP our staff review directors and owners manually. Automatic director checks come later.</Notice>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <CardHeader title="Authorised representative" description="The person who manages this business on Insuro. It must be a verified individual, so it's you." className="mb-0" />
              <div className="rounded-3xl bg-canvas p-5">
                <KeyValue
                  items={[
                    { label: "Name", value: `${user.firstName} ${user.middleName ? `${user.middleName} ` : ""}${user.lastName}` },
                    { label: "Customer ID", value: user.customerId },
                    { label: "Email", value: user.email },
                    { label: "Phone", value: user.phone },
                    { label: "Verification", value: "Verified individual" },
                  ]}
                />
              </div>
              <Notice tone="info">
                Every transaction you start for the business records that you started it. Adding more business users with their own roles comes after launch.
              </Notice>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <CardHeader title="Financial information" description="Optional now. You can add this, and bank statements, when you apply for a loan." className="mb-0" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Annual turnover" optional prefix="₦" inputMode="numeric" value={b.turnover} onChange={(e) => set("turnover", e.target.value.replace(/[^\d,]/g, ""))} />
                <Input label="Monthly revenue" optional prefix="₦" inputMode="numeric" value={b.revenue} onChange={(e) => set("revenue", e.target.value.replace(/[^\d,]/g, ""))} />
                <Input label="Monthly expenses" optional prefix="₦" inputMode="numeric" value={b.expenses} onChange={(e) => set("expenses", e.target.value.replace(/[^\d,]/g, ""))} />
                <Input label="Existing liabilities" optional prefix="₦" inputMode="numeric" value={b.liabilities} onChange={(e) => set("liabilities", e.target.value.replace(/[^\d,]/g, ""))} />
              </div>
              <FileUpload label="Business bank statements" hint="Last 6–12 months, PDF" files={b.statements} onChange={(f) => set("statements", f)} />
            </div>
          )}

          {step === 5 && (
            <div className="space-y-5">
              <CardHeader title="Review and submit" className="mb-0" />
              <div className="rounded-2xl bg-canvas p-4">
                <KeyValue
                  items={[
                    { label: "Registered name", value: b.name },
                    { label: "CAC number", value: b.cac.toUpperCase() },
                    { label: "Type", value: b.type },
                    { label: "Industry", value: b.industry },
                    { label: "Registered address", value: `${b.regAddress}, ${b.regState}` },
                    { label: "Documents", value: `${b.cacCert.length + b.statusReport.length + b.proofAddress.length} uploaded` },
                  ]}
                />
              </div>
              <div className="rounded-2xl bg-canvas p-4">
                <p className="mb-3 text-[13px] font-extrabold text-ink">Directors and owners</p>
                <ul className="space-y-2 text-[12.5px]">
                  {b.people.map((p, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-2">
                      <span className="font-bold text-ink">{p.fullName} · {p.position}</span>
                      <span className="text-muted">BVN {mask(p.bvn)}{p.shareholding && ` · ${p.shareholding}%`}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-[12px] leading-relaxed text-muted">
                By submitting you confirm you&apos;re authorised to act for this business and that the information is accurate.
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft size={15} /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next}>
                Continue <ArrowRight size={15} />
              </Button>
            ) : (
              <Button onClick={submit} loading={submitting}>Submit for review</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
