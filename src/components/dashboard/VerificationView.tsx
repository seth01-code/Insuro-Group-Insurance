"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, FlaskConical, ShieldCheck } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { FileUpload, useToast, type UploadedFile } from "@/components/ui/Interactive";
import { Notice, PageHeader, Stepper, Timeline, type TimelineEvent } from "@/components/ui/Layout";
import { updateCurrentUser, type KycStatus } from "@/lib/auth";
import { date, dateTime, mask } from "@/lib/format";
import { NIGERIAN_STATES } from "./helpers";
import { useCustomer } from "./useCustomer";

const STEPS = ["Identity", "Address", "Employment & finances", "Consents", "Review & submit"];
const CONSENT_VERSION = "v2026.1";

const CONSENTS = [
  { key: "privacy", label: "Privacy policy", desc: "I have read how Insuro collects, uses and protects my personal data.", required: true },
  { key: "terms", label: "Terms of use", desc: "I agree to the Insuro customer terms.", required: true },
  { key: "identity", label: "Identity verification", desc: "Insuro may check my BVN, NIN and ID with approved verification providers.", required: true },
  { key: "credit", label: "Credit assessment", desc: "Insuro may assess my credit information when I apply for a loan.", required: true },
  { key: "processing", label: "Data processing", desc: "Insuro may process my data to provide credit and insurance services.", required: true },
  { key: "partners", label: "Partner data sharing", desc: "Insuro may share only the data a lender or insurer needs, when I apply through them. Required before any partner submission.", required: true },
] as const;

interface Draft {
  nin: string;
  bvn: string;
  idType: string;
  idNumber: string;
  idDob: string;
  idFiles: UploadedFile[];
  country: string;
  state: string;
  city: string;
  address: string;
  postal: string;
  addressFiles: UploadedFile[];
  employment: string;
  employer: string;
  occupation: string;
  income: string;
  expenses: string;
  sourceOfFunds: string;
  bankName: string;
  bankAccount: string;
  obligations: string;
  consents: Record<string, string | null>;
  marketing: boolean;
}

const EMPTY: Draft = {
  nin: "",
  bvn: "",
  idType: "",
  idNumber: "",
  idDob: "",
  idFiles: [],
  country: "Nigeria",
  state: "",
  city: "",
  address: "",
  postal: "",
  addressFiles: [],
  employment: "",
  employer: "",
  occupation: "",
  income: "",
  expenses: "",
  sourceOfFunds: "",
  bankName: "",
  bankAccount: "",
  obligations: "",
  consents: {},
  marketing: false,
};

const draftKey = (id: string) => `insuro-kyc-draft-${id}`;

function loadDraft(id: string): Draft {
  try {
    const raw = localStorage.getItem(draftKey(id));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function saveDraft(id: string, d: Draft) {
  try {
    localStorage.setItem(draftKey(id), JSON.stringify(d));
  } catch {
    /* storage blocked */
  }
}

type Errors = Partial<Record<keyof Draft | "consents", string>>;

function validate(step: number, d: Draft, dob: string): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!/^\d{11}$/.test(d.nin)) e.nin = "Your NIN is 11 digits.";
    if (!/^\d{11}$/.test(d.bvn)) e.bvn = "Your BVN is 11 digits. It's required for financial services.";
    if (!d.idType) e.idType = "Choose an ID type.";
    if (d.idNumber.trim().length < 5) e.idNumber = "Enter the number on your ID.";
    if (!d.idDob) e.idDob = "Enter the date of birth shown on your ID.";
    else if (d.idDob !== dob)
      e.idDob = `This doesn't match the date of birth on your profile (${date(dob)}). Check your ID, or correct your profile in Settings.`;
    if (d.idFiles.length === 0) e.idFiles = "Upload a photo or scan of your ID.";
  }
  if (step === 1) {
    if (!d.country) e.country = "Choose a country.";
    if (!d.state) e.state = "Choose a state.";
    if (!d.city.trim()) e.city = "Enter your city or town.";
    if (d.address.trim().length < 8) e.address = "Enter your full residential address.";
    if (d.addressFiles.length === 0) e.addressFiles = "Upload a utility bill or bank statement from the last 3 months.";
  }
  if (step === 2) {
    if (!d.employment) e.employment = "Choose your employment status.";
    if ((d.employment === "Employed" || d.employment === "Self-employed") && !d.occupation.trim())
      e.occupation = "Enter your occupation.";
    if (d.employment === "Employed" && !d.employer.trim()) e.employer = "Enter your employer's name.";
    if (!d.income) e.income = "Choose an income range.";
    if (!d.expenses.trim()) e.expenses = "Enter your typical monthly expenses.";
    if (!d.sourceOfFunds) e.sourceOfFunds = "Choose your main source of funds.";
    if (!d.bankName) e.bankName = "Choose your bank.";
    if (!/^\d{10}$/.test(d.bankAccount)) e.bankAccount = "NUBAN account numbers are 10 digits.";
    if (!d.obligations.trim()) e.obligations = "Enter ₦0 if you have none.";
  }
  if (step === 3) {
    if (CONSENTS.some((c) => c.required && !d.consents[c.key]))
      e.consents = "Please accept each required consent to continue.";
  }
  return e;
}

export default function VerificationView() {
  const { user, profile } = useCustomer();
  if (!user || !profile) return null;
  if (profile.kind === "business") return <BusinessStatus />;
  return <IndividualKyc key={user.id} />;
}

/* ───────── Individual KYC ───────── */

function IndividualKyc() {
  const { user } = useCustomer();
  const status = user!.kycStatus;
  const [editing, setEditing] = useState(false);

  const showWizard =
    status === "Not started" || status === "In progress" || editing;

  return (
    <div>
      <PageHeader
        eyebrow="Identity verification"
        title="Verify your identity"
        description="We need to confirm who you are before you can use credit, insurance or your dedicated virtual account. Your progress is saved after each step."
        actions={<StatusBadge status={status} />}
      />
      {showWizard ? (
        <Wizard onSubmitted={() => setEditing(false)} />
      ) : (
        <StatusScreen onResubmit={() => setEditing(true)} />
      )}
    </div>
  );
}

function Wizard({ onSubmitted }: { onSubmitted: () => void }) {
  const { user } = useCustomer();
  const u = user!;
  const { toast, toastNode } = useToast();
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(Math.min(u.kycStep, 4));
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Read the saved draft once on the client (localStorage isn't available on the server)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDraft(loadDraft(u.id));
    setLoaded(true);
  }, [u.id]);

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function next() {
    const e = validate(step, draft, u.dob);
    setErrors(e);
    if (Object.keys(e).length) return;
    saveDraft(u.id, draft);
    const saved = Math.max(u.kycStep, step + 1);
    updateCurrentUser({ kycStep: saved, kycStatus: "In progress" });
    toast("Progress saved");
    setStep((s) => Math.min(s + 1, 4));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submit() {
    for (let s = 0; s < 4; s++) {
      const e = validate(s, draft, u.dob);
      if (Object.keys(e).length) {
        setStep(s);
        setErrors(e);
        return;
      }
    }
    setSubmitting(true);
    saveDraft(u.id, draft);
    setTimeout(() => {
      updateCurrentUser({ kycStep: 5, kycStatus: "Submitted", kycRejectionReason: undefined });
      setSubmitting(false);
      onSubmitted();
    }, 700);
  }

  if (!loaded) return <div className="skeleton h-96 rounded-3xl" />;

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      {toastNode}
      <Card className="h-fit p-3 sm:p-3">
        <Stepper steps={STEPS} current={step} onSelect={setStep} />
      </Card>

      <Card>
        {step === 0 && (
          <div className="space-y-5">
            <CardHeader title="Identity" description="Your BVN and NIN are encrypted and only ever shown masked. Only authorised compliance staff can see them in full, and every view is logged." className="mb-0" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="NIN" inputMode="numeric" maxLength={11} value={draft.nin} onChange={(e) => set("nin", e.target.value.replace(/\D/g, ""))} error={errors.nin} hint="National Identification Number, 11 digits" />
              <Input label="BVN" inputMode="numeric" maxLength={11} value={draft.bvn} onChange={(e) => set("bvn", e.target.value.replace(/\D/g, ""))} error={errors.bvn} hint="Dial *565*0# from your bank-registered phone" />
              <Select label="Government ID type" value={draft.idType} onChange={(e) => set("idType", e.target.value)} options={["National ID card", "International passport", "Driver's licence", "Voter's card"]} error={errors.idType} />
              <Input label="ID number" value={draft.idNumber} onChange={(e) => set("idNumber", e.target.value)} error={errors.idNumber} />
              <Input label="Date of birth on your ID" type="date" value={draft.idDob} onChange={(e) => set("idDob", e.target.value)} error={errors.idDob} hint="We cross-check this against your profile" wrapperClassName="sm:col-span-2" />
            </div>
            <div>
              <FileUpload label="Upload your ID" files={draft.idFiles} onChange={(f) => set("idFiles", f)} required multiple={false} />
              {errors.idFiles && <p className="mt-1.5 text-[12px] font-semibold text-red-600">{errors.idFiles}</p>}
            </div>
            <Notice tone="info">
              If this BVN or NIN is already linked to another profile, our compliance team reviews it before anything is approved.
            </Notice>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <CardHeader title="Address" description="Where you live now." className="mb-0" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Country" value={draft.country} onChange={(e) => set("country", e.target.value)} options={["Nigeria"]} error={errors.country} />
              <Select label="State" value={draft.state} onChange={(e) => set("state", e.target.value)} options={NIGERIAN_STATES} error={errors.state} />
              <Input label="City or town" value={draft.city} onChange={(e) => set("city", e.target.value)} error={errors.city} />
              <Input label="Postal code" optional value={draft.postal} onChange={(e) => set("postal", e.target.value)} />
              <Input label="Residential address" value={draft.address} onChange={(e) => set("address", e.target.value)} error={errors.address} wrapperClassName="sm:col-span-2" />
            </div>
            <div>
              <FileUpload label="Proof of address" hint="Utility bill or bank statement, last 3 months" files={draft.addressFiles} onChange={(f) => set("addressFiles", f)} required multiple={false} />
              {errors.addressFiles && <p className="mt-1.5 text-[12px] font-semibold text-red-600">{errors.addressFiles}</p>}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <CardHeader title="Employment and finances" description="This helps lenders and insurers understand your situation. It isn't shared without your consent." className="mb-0" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Employment status" value={draft.employment} onChange={(e) => set("employment", e.target.value)} options={["Employed", "Self-employed", "Unemployed", "Student", "Retired"]} error={errors.employment} />
              <Input label="Occupation" value={draft.occupation} onChange={(e) => set("occupation", e.target.value)} error={errors.occupation} optional={!(draft.employment === "Employed" || draft.employment === "Self-employed")} />
              <Input label="Employer" value={draft.employer} onChange={(e) => set("employer", e.target.value)} error={errors.employer} optional={draft.employment !== "Employed"} wrapperClassName="sm:col-span-2" />
              <Select label="Monthly income" value={draft.income} onChange={(e) => set("income", e.target.value)} options={["Below ₦100,000", "₦100,000 – ₦250,000", "₦250,000 – ₦500,000", "₦500,000 – ₦1,000,000", "Above ₦1,000,000"]} error={errors.income} />
              <Input label="Monthly expenses" prefix="₦" inputMode="numeric" value={draft.expenses} onChange={(e) => set("expenses", e.target.value.replace(/[^\d,]/g, ""))} error={errors.expenses} />
              <Select label="Source of funds" value={draft.sourceOfFunds} onChange={(e) => set("sourceOfFunds", e.target.value)} options={["Salary", "Business income", "Investments", "Pension", "Family support", "Other"]} error={errors.sourceOfFunds} />
              <Input label="Existing monthly credit repayments" prefix="₦" inputMode="numeric" value={draft.obligations} onChange={(e) => set("obligations", e.target.value.replace(/[^\d,]/g, ""))} error={errors.obligations} hint="Loans, cards or BNPL. Enter 0 if none." />
              <Select label="Bank" value={draft.bankName} onChange={(e) => set("bankName", e.target.value)} options={["Access Bank", "First Bank", "GTBank", "UBA", "Zenith Bank", "Fidelity Bank", "Stanbic IBTC", "Union Bank", "Wema Bank", "Other"]} error={errors.bankName} />
              <Input label="Account number" inputMode="numeric" maxLength={10} value={draft.bankAccount} onChange={(e) => set("bankAccount", e.target.value.replace(/\D/g, ""))} error={errors.bankAccount} hint="Lenders pay loans into this account" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <CardHeader title="Consents" description={`Each consent is stored with its wording version (${CONSENT_VERSION}), the time you gave it and this profile.`} className="mb-0" />
            {errors.consents && <Notice tone="danger">{errors.consents}</Notice>}
            {CONSENTS.map((c) => (
              <Checkbox
                key={c.key}
                required
                label={c.label}
                description={
                  <>
                    {c.desc} <span className="font-semibold">Wording {CONSENT_VERSION}</span>
                    {draft.consents[c.key] && <> · given {dateTime(draft.consents[c.key]!)}</>}
                  </>
                }
                checked={!!draft.consents[c.key]}
                onChange={(v) => {
                  setDraft((d) => ({ ...d, consents: { ...d.consents, [c.key]: v ? new Date().toISOString() : null } }));
                  setErrors((e) => ({ ...e, consents: undefined }));
                }}
              />
            ))}
            <div className="pt-2">
              <p className="mb-2 text-[11.5px] font-bold tracking-wide text-muted uppercase">Optional</p>
              <Checkbox
                label="Marketing"
                description="Tell me about new products and offers. You can change this any time in Settings."
                checked={draft.marketing}
                onChange={(v) => set("marketing", v)}
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <CardHeader title="Review and submit" description="Check your details. You can go back to any step to change them." className="mb-0" />
            <ReviewBlock title="Identity" onEdit={() => setStep(0)} items={[
              { label: "NIN", value: mask(draft.nin) },
              { label: "BVN", value: mask(draft.bvn) },
              { label: "ID", value: `${draft.idType} · ${draft.idNumber}` },
              { label: "Date of birth", value: draft.idDob ? date(draft.idDob) : "—" },
              { label: "ID upload", value: draft.idFiles[0]?.name ?? "—" },
            ]} />
            <ReviewBlock title="Address" onEdit={() => setStep(1)} items={[
              { label: "Address", value: `${draft.address}, ${draft.city}` },
              { label: "State, country", value: `${draft.state}, ${draft.country}` },
              { label: "Proof of address", value: draft.addressFiles[0]?.name ?? "—" },
            ]} />
            <ReviewBlock title="Employment and finances" onEdit={() => setStep(2)} items={[
              { label: "Employment", value: [draft.employment, draft.occupation, draft.employer].filter(Boolean).join(" · ") },
              { label: "Monthly income", value: draft.income },
              { label: "Monthly expenses", value: `₦${draft.expenses}` },
              { label: "Source of funds", value: draft.sourceOfFunds },
              { label: "Bank account", value: `${draft.bankName} · ${mask(draft.bankAccount)}` },
              { label: "Existing repayments", value: `₦${draft.obligations}` },
            ]} />
            <ReviewBlock title="Consents" onEdit={() => setStep(3)} items={[
              { label: "Required consents", value: `${CONSENTS.filter((c) => draft.consents[c.key]).length} of ${CONSENTS.length} given (${CONSENT_VERSION})` },
              { label: "Marketing", value: draft.marketing ? "Yes" : "No" },
            ]} />
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            <ArrowLeft size={15} /> Back
          </Button>
          <div className="flex gap-2">
            <Link href="/dashboard" className={buttonClass({ variant: "outline" })}>
              Save and leave
            </Link>
            {step < 4 ? (
              <Button onClick={next}>
                Save and continue <ArrowRight size={15} />
              </Button>
            ) : (
              <Button onClick={submit} loading={submitting}>
                Submit for review
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

function ReviewBlock({ title, items, onEdit }: { title: string; items: { label: string; value: React.ReactNode }[]; onEdit: () => void }) {
  return (
    <div className="rounded-2xl bg-canvas p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[13px] font-extrabold text-ink">{title}</p>
        <button type="button" onClick={onEdit} className="text-[12px] font-bold text-ink underline-offset-4 hover:underline">
          Edit
        </button>
      </div>
      <KeyValue items={items} />
    </div>
  );
}

/* ───────── Status after submission ───────── */

function StatusScreen({ onResubmit }: { onResubmit: () => void }) {
  const { user, account } = useCustomer();
  const u = user!;
  const status = u.kycStatus;

  const events: TimelineEvent[] = [];
  const base = new Date(u.createdAt).toISOString();
  events.push({ title: "Verification submitted", at: base, by: "You" });
  if (status !== "Submitted") events.unshift({ title: "Under review by compliance", at: base, by: "Insuro compliance" });
  if (status === "Approved") events.unshift({ title: "Approved · virtual account created", at: base, by: "Insuro compliance" });
  if (status === "More information needed") events.unshift({ title: "More information needed", at: base, by: "Insuro compliance", note: u.kycRejectionReason });
  if (status === "Rejected") events.unshift({ title: "Not approved", at: base, by: "Insuro compliance", note: u.kycRejectionReason });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {(status === "Submitted" || status === "Under review") && (
          <Card className="bg-night text-white">
            <ShieldCheck size={28} className="text-brand" />
            <p className="display mt-5 text-[28px]">We&apos;re reviewing your details</p>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-white/70">
              A compliance officer is checking your identity, address and documents. Most reviews finish within one working day. We&apos;ll email you and notify you here when it&apos;s done.
            </p>
            <p className="mt-5 text-[12px] text-white/60">Meanwhile you can explore your dashboard. Credit, insurance and your virtual account unlock on approval.</p>
          </Card>
        )}
        {status === "More information needed" && (
          <Notice
            tone="warning"
            title="We need a little more information"
            action={<Button size="sm" variant="dark" onClick={onResubmit}>Update details</Button>}
          >
            {u.kycRejectionReason ?? "Please check your details and documents, then resubmit."}
          </Notice>
        )}
        {status === "Rejected" && (
          <Notice
            tone="danger"
            title="Your verification wasn't approved"
            action={<Button size="sm" variant="dark" onClick={onResubmit}>Correct and resubmit</Button>}
          >
            <p>Reason: {u.kycRejectionReason ?? "Your details could not be verified."}</p>
            <p className="mt-1">Next steps: check that your names and date of birth match your ID exactly, upload clear documents, then resubmit.</p>
          </Notice>
        )}
        {status === "Approved" && (
          <Card className="bg-brand text-white">
            <Check size={28} />
            <p className="display mt-5 text-[28px]">You&apos;re verified</p>
            <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-white/85">
              Credit, insurance and your dedicated virtual account are now open.
              {account && <> Your account number is <strong>{account.accountNumber}</strong> at {account.bankName}.</>}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/dashboard/account" className={buttonClass({ variant: "light" })}>View my account</Link>
              <Link href="/dashboard" className={buttonClass({ variant: "dark" })}>Go to dashboard</Link>
            </div>
          </Card>
        )}
        <Card>
          <CardHeader title="Activity" />
          <Timeline events={events} formatDate={(iso) => date(iso)} />
        </Card>
      </div>
      <DemoDecision />
    </div>
  );
}

/** Demo-only panel standing in for the staff KYC review (F-04) */
function DemoDecision({ businessId }: { businessId?: string }) {
  const { user } = useCustomer();
  const { toast, toastNode } = useToast();
  if (!user) return null;

  function decide(status: KycStatus, reason?: string) {
    if (businessId) {
      updateCurrentUser({
        businesses: user!.businesses.map((b) => (b.id === businessId ? { ...b, status } : b)),
      });
    } else {
      updateCurrentUser({ kycStatus: status, kycRejectionReason: reason });
    }
    toast(`Demo: status set to ${status}`);
  }

  return (
    <aside className="h-fit rounded-3xl border-2 border-dashed border-amber-300 bg-amber-50 p-5 text-amber-700">
      {toastNode}
      <p className="flex items-center gap-2 text-[12px] font-extrabold tracking-wide uppercase">
        <FlaskConical size={15} /> Demo only
      </p>
      <p className="mt-2 text-[13px] font-bold">Simulate a staff decision</p>
      <p className="mt-1 text-[12px] leading-relaxed opacity-90">
        In the real product a compliance officer decides in the staff portal. Use these to try each state.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <Button size="sm" variant="outline" onClick={() => decide("Under review")}>Move to under review</Button>
        <Button size="sm" variant="dark" onClick={() => decide("Approved")}>Approve</Button>
        <Button size="sm" variant="outline" onClick={() => decide("More information needed", "Your proof of address is older than 3 months. Please upload a recent utility bill or bank statement.")}>
          Request more information
        </Button>
        <Button size="sm" variant="outline" onClick={() => decide("Rejected", "The name on your ID does not match the name on your BVN record.")}>
          Reject
        </Button>
      </div>
    </aside>
  );
}

/* ───────── Business profile status ───────── */

function BusinessStatus() {
  const { profile, user } = useCustomer();
  if (!profile || profile.kind !== "business" || !user) return null;
  const biz = profile.business;
  const approved = biz.status === "Approved";
  return (
    <div>
      <PageHeader
        eyebrow="Business verification"
        title={biz.name}
        description="Business profiles are reviewed by our compliance team, including the directors and beneficial owners you listed. Restricted services stay locked until the review is approved."
        actions={<StatusBadge status={biz.status} />}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
                <Building2 size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <KeyValue
                  items={[
                    { label: "Registered name", value: biz.name },
                    { label: "CAC number", value: biz.cac },
                    { label: "Business customer ID", value: biz.customerId },
                    { label: "Authorised representative", value: `${user.firstName} ${user.lastName}` },
                    { label: "Verification status", value: <StatusBadge status={biz.status} /> },
                  ]}
                />
              </div>
            </div>
          </Card>
          {approved ? (
            <Notice tone="success" title="This business is verified">
              Its dedicated virtual account, credit and insurance are open. The account belongs to the business, not to you personally.
            </Notice>
          ) : (
            <Notice tone="info" title="Review in progress">
              We&apos;ll notify you when the review is complete. You can keep using your individual profile meanwhile.
            </Notice>
          )}
          <Link href="/dashboard/business/new" className={buttonClass({ variant: "outline" })}>
            Add another business profile
          </Link>
        </div>
        {!approved && <DemoDecision businessId={biz.id} />}
      </div>
    </div>
  );
}
