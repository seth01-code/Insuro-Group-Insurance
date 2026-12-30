"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, Mail, Smartphone, User } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { OtpInput, ResendButton } from "@/components/ui/Interactive";
import { Notice } from "@/components/ui/Layout";
import { useAuth } from "@/components/AuthProvider";
import {
  checkPassword,
  registerUser,
  updateCurrentUser,
  verifyOtp,
  type AccountType,
} from "@/lib/auth";
import { AuthHeading, DemoHint, PasswordInput, StepDots, StrengthMeter } from "./AuthBits";

const STEPS = ["Account type", "Your details", "Verify"];

type Details = {
  firstName: string;
  middleName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  dob: string;
  gender: string;
  terms: boolean;
};

const EMPTY: Details = {
  firstName: "",
  middleName: "",
  lastName: "",
  phone: "",
  email: "",
  password: "",
  dob: "",
  gender: "",
  terms: false,
};

function age(dob: string) {
  const d = new Date(dob);
  const now = new Date();
  let a = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a--;
  return a;
}

/** Accepts 0803…, 803…, +234803… and returns +234 803 555 0142 style */
function normalisePhone(raw: string): string | null {
  let d = raw.replace(/[^\d]/g, "");
  if (d.startsWith("234")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (!/^[789][01]\d{8}$/.test(d)) return null;
  return `+234 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
}

export default function RegisterForm() {
  const router = useRouter();
  const { user, ready } = useAuth();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<AccountType | null>(null);
  const [d, setD] = useState<Details>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Verification sub-steps
  const [verifying, setVerifying] = useState<"phone" | "email">("phone");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  // Already signed in and not mid-registration
  if (ready && user && step < 2) {
    return (
      <div>
        <AuthHeading eyebrow="Welcome back" title="You're signed in">
          You&apos;re signed in as {user.firstName} {user.lastName}. Head to your dashboard to continue.
        </AuthHeading>
        <Link href="/dashboard" className={buttonClass({ size: "lg", className: "w-full" })}>
          Go to dashboard <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const set =
    (k: keyof Details) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setD((x) => ({ ...x, [k]: e.target.value }));
      setErrors((x) => ({ ...x, [k]: "" }));
    };

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!d.firstName.trim()) er.firstName = "Enter your first name.";
    if (!d.lastName.trim()) er.lastName = "Enter your last name.";
    const phone = normalisePhone(d.phone);
    if (!phone) er.phone = "Enter a valid Nigerian mobile number, e.g. 0803 555 0142.";
    if (!/^\S+@\S+\.\S+$/.test(d.email)) er.email = "Enter a valid email address.";
    const pw = checkPassword(d.password);
    if (pw) er.password = pw;
    if (!d.dob) er.dob = "Enter your date of birth.";
    else if (age(d.dob) < 18) er.dob = "You must be 18 or older to open an account.";
    if (!d.terms) er.terms = "You need to accept the terms and privacy notice to continue.";
    setErrors(er);
    setFormError(null);
    if (Object.keys(er).length) return;

    setBusy(true);
    const res = await registerUser({
      accountType: type ?? "individual",
      firstName: d.firstName,
      middleName: d.middleName,
      lastName: d.lastName,
      email: d.email,
      phone: phone!,
      dob: d.dob,
      gender: d.gender,
      password: d.password,
    });
    setBusy(false);
    if (!res.ok) {
      if (res.field) setErrors({ [res.field]: res.error });
      else setFormError(res.error);
      return;
    }
    setStep(2);
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) {
      setCodeError("Enter the 6-digit code.");
      return;
    }
    setBusy(true);
    const ok = await verifyOtp(code);
    setBusy(false);
    if (!ok) {
      setCodeError("That code is wrong or has expired. Check it or request a new one.");
      return;
    }
    setCodeError(null);
    setCode("");
    setResent(false);
    if (verifying === "phone") {
      updateCurrentUser({ phoneVerified: true });
      setVerifying("email");
    } else {
      updateCurrentUser({ emailVerified: true });
      router.push("/dashboard");
    }
  }

  return (
    <div>
      <StepDots steps={STEPS} current={step} />

      {step === 0 && (
        <div>
          <AuthHeading eyebrow="Create account" title="How will you use Insuro?">
            This choice is permanent for this login. You can add a business later.
          </AuthHeading>
          <div role="radiogroup" aria-label="Account type" className="space-y-3">
            {[
              {
                v: "individual" as const,
                icon: User,
                title: "Individual",
                body: "Personal loans, insurance and your own dedicated account.",
              },
              {
                v: "business" as const,
                icon: Building2,
                title: "Business",
                body: "You'll register as the business's authorised representative and get verified first. Once you're approved, add the business — its CAC details, directors and documents — from your dashboard, under the same login.",
              },
            ].map(({ v, icon: Icon, title, body }) => {
              const on = type === v;
              return (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setType(v)}
                  className={clsx(
                    "flex w-full items-start gap-4 rounded-3xl border-2 p-5 text-left transition",
                    on ? "border-ink bg-canvas" : "border-line hover:border-muted",
                  )}
                >
                  <span
                    className={clsx(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                      on ? "bg-brand text-white" : "bg-canvas text-ink",
                    )}
                  >
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[18px] font-bold tracking-tight text-ink">{title}</span>
                    <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{body}</span>
                  </span>
                  <span
                    className={clsx(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                      on ? "border-brand bg-brand text-white" : "border-line",
                    )}
                  >
                    {on && <Check size={13} strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
          <Button size="lg" className="mt-6 w-full" disabled={!type} onClick={() => setStep(1)}>
            Continue <ArrowRight size={16} />
          </Button>
          <p className="mt-6 text-center text-[13px] text-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-ink hover:text-brand">
              Sign in
            </Link>
          </p>
        </div>
      )}

      {step === 1 && (
        <form onSubmit={submitDetails} noValidate>
          <button
            type="button"
            onClick={() => setStep(0)}
            className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-muted hover:text-ink"
          >
            <ArrowLeft size={14} /> {type === "business" ? "Business" : "Individual"} account
          </button>
          <AuthHeading title="Your details">
            {type === "business"
              ? "Start with the authorised representative's own details — that's you."
              : "Use your legal name as it appears on your ID."}
          </AuthHeading>
          {formError && <Notice tone="danger" className="mb-4">{formError}</Notice>}
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="First name" value={d.firstName} onChange={set("firstName")} error={errors.firstName} autoComplete="given-name" />
              <Input label="Last name" value={d.lastName} onChange={set("lastName")} error={errors.lastName} autoComplete="family-name" />
            </div>
            <Input label="Middle name" optional value={d.middleName} onChange={set("middleName")} autoComplete="additional-name" />
            <Input
              label="Phone number"
              type="tel"
              placeholder="0803 555 0142"
              value={d.phone}
              onChange={set("phone")}
              error={errors.phone}
              hint="We'll text you a code to verify it."
              autoComplete="tel-national"
            />
            <Input label="Email" type="email" value={d.email} onChange={set("email")} error={errors.email} autoComplete="email" />
            <div>
              <PasswordInput
                label="Password"
                value={d.password}
                onChange={set("password")}
                error={errors.password}
                hint="At least 8 characters with letters and numbers. Avoid common passwords."
                autoComplete="new-password"
              />
              <StrengthMeter password={d.password} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Date of birth" type="date" value={d.dob} onChange={set("dob")} error={errors.dob} autoComplete="bday" />
              <Select label="Gender" optional options={["Female", "Male", "Prefer not to say"]} value={d.gender} onChange={set("gender")} />
            </div>
            <div>
              <Checkbox
                checked={d.terms}
                onChange={(v) => {
                  setD((x) => ({ ...x, terms: v }));
                  setErrors((x) => ({ ...x, terms: "" }));
                }}
                required
                label={
                  <>
                    I accept the{" "}
                    <Link href="/legal/terms" target="_blank" className="underline underline-offset-2">
                      terms of use
                    </Link>{" "}
                    and{" "}
                    <Link href="/legal/privacy" target="_blank" className="underline underline-offset-2">
                      privacy notice
                    </Link>
                  </>
                }
                description="We'll ask for your other consents, like identity verification and partner data sharing, during verification."
              />
              {errors.terms && <p role="alert" className="mt-1.5 text-[12px] font-semibold text-red-600">{errors.terms}</p>}
            </div>
          </div>
          <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
            Create account
          </Button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submitCode} noValidate>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
            {verifying === "phone" ? <Smartphone size={20} /> : <Mail size={20} />}
          </span>
          <div className="mt-5">
            <AuthHeading
              eyebrow={verifying === "phone" ? "Step 1 of 2" : "Step 2 of 2"}
              title={verifying === "phone" ? "Verify your phone" : "Verify your email"}
            >
              {verifying === "phone" ? (
                <>We sent a 6-digit code by SMS to <strong className="text-ink">{normalisePhone(d.phone)}</strong>.</>
              ) : (
                <>We sent a 6-digit code to <strong className="text-ink">{d.email}</strong>.</>
              )}
            </AuthHeading>
          </div>
          {verifying === "email" && (
            <Notice tone="success" className="mb-5">Phone number verified.</Notice>
          )}
          <OtpInput
            key={verifying}
            value={code}
            onChange={(v) => {
              setCode(v);
              setCodeError(null);
            }}
            invalid={!!codeError}
            autoFocus
            label={verifying === "phone" ? "SMS code" : "Email code"}
          />
          {codeError && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-600">{codeError}</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <ResendButton key={verifying} onResend={() => setResent(true)} />
            {resent && <span className="text-[12px] font-semibold text-emerald-700">New code sent</span>}
          </div>
          <DemoHint>any 6 digits work, except 000000 which shows the error state.</DemoHint>
          <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
            {verifying === "phone" ? "Verify phone" : "Verify email and continue"}
          </Button>
        </form>
      )}
    </div>
  );
}
