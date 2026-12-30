"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { OtpInput, ResendButton } from "@/components/ui/Interactive";
import { checkPassword, resetPassword, verifyOtp } from "@/lib/auth";
import { AuthHeading, DemoHint, PasswordInput, StepDots, StrengthMeter } from "./AuthBits";

const STEPS = ["Find account", "Enter code", "New password"];

export default function ForgotPasswordForm() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  if (done)
    return (
      <div className="pop-in">
        <CheckCircle2 size={40} className="text-brand" />
        <AuthHeading title="Password updated">
          Your password has been changed and other devices have been signed out. Sign in with your new password.
        </AuthHeading>
        <Link href="/login" className={buttonClass({ size: "lg", className: "w-full" })}>
          Back to sign in
        </Link>
      </div>
    );

  async function next(e: React.FormEvent) {
    e.preventDefault();
    setError({});
    if (step === 0) {
      if (!identifier.trim()) return setError({ identifier: "Enter your email or phone number." });
      setBusy(true);
      await new Promise((r) => setTimeout(r, 500));
      setBusy(false);
      // Don't reveal whether the account exists until the final step
      setStep(1);
    } else if (step === 1) {
      if (code.length !== 6) return setError({ code: "Enter the 6-digit code." });
      setBusy(true);
      const ok = await verifyOtp(code);
      setBusy(false);
      if (!ok) return setError({ code: "That code is wrong or has expired." });
      setStep(2);
    } else {
      const pw = checkPassword(password);
      if (pw) return setError({ password: pw });
      if (password !== confirm) return setError({ confirm: "Passwords don't match." });
      setBusy(true);
      const res = await resetPassword(identifier, password);
      setBusy(false);
      if (!res.ok) {
        setStep(0);
        return setError({ identifier: res.error });
      }
      setDone(true);
    }
  }

  return (
    <form onSubmit={next} noValidate>
      <Link href="/login" className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-muted hover:text-ink">
        <ArrowLeft size={14} /> Back to sign in
      </Link>
      <StepDots steps={STEPS} current={step} />

      {step === 0 && (
        <>
          <AuthHeading title="Reset password">Enter the email or phone number on your account and we&apos;ll send you a code.</AuthHeading>
          <Input label="Email or phone" value={identifier} onChange={(e) => setIdentifier(e.target.value)} error={error.identifier} autoComplete="username" />
        </>
      )}

      {step === 1 && (
        <>
          <AuthHeading title="Enter your code">If an account matches {identifier}, we&apos;ve sent it a 6-digit code.</AuthHeading>
          <OtpInput value={code} onChange={setCode} invalid={!!error.code} autoFocus />
          {error.code && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-600">{error.code}</p>}
          <div className="mt-4">
            <ResendButton onResend={() => setCode("")} />
          </div>
          <DemoHint>any 6 digits work, except 000000.</DemoHint>
        </>
      )}

      {step === 2 && (
        <>
          <AuthHeading title="Choose a new password">Use something you don&apos;t use anywhere else.</AuthHeading>
          <div className="space-y-4">
            <div>
              <PasswordInput label="New password" value={password} onChange={(e) => setPassword(e.target.value)} error={error.password} autoComplete="new-password" />
              <StrengthMeter password={password} />
            </div>
            <PasswordInput label="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={error.confirm} autoComplete="new-password" />
          </div>
        </>
      )}

      <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
        {step === 0 ? "Send code" : step === 1 ? "Verify code" : "Update password"}
      </Button>
    </form>
  );
}
