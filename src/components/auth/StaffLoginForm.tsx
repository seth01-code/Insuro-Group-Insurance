"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ChevronDown, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { OtpInput } from "@/components/ui/Interactive";
import { Notice } from "@/components/ui/Layout";
import { Badge } from "@/components/ui/Badge";
import {
  STAFF_DEMO_PASSWORD,
  STAFF_DIRECTORY,
  checkStaffPassword,
  completeStaffLogin,
  type StaffUser,
} from "@/lib/staff-auth";
import { AuthHeading, DemoHint, PasswordInput } from "./AuthBits";

export default function StaffLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<StaffUser | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  async function submitPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) return setError("Enter your work email and password.");
    setBusy(true);
    const res = await checkStaffPassword(email, password);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setPending(res.user);
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (!pending) return;
    if (code.length !== 6) return setError("Enter the 6-digit code from your authenticator app.");
    setBusy(true);
    const ok = await completeStaffLogin(pending, code);
    if (!ok) {
      setBusy(false);
      return setError("That code isn't valid. Codes change every 30 seconds.");
    }
    router.push("/admin");
  }

  if (pending)
    return (
      <form onSubmit={submitCode} noValidate>
        <button
          type="button"
          onClick={() => {
            setPending(null);
            setCode("");
            setError(null);
          }}
          className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-muted hover:text-ink"
        >
          <ArrowLeft size={14} /> Use a different account
        </button>
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-night text-white dark:bg-ink dark:text-page">
          <KeyRound size={20} />
        </span>
        <div className="mt-5">
          <AuthHeading eyebrow="Multi-factor authentication" title="Enter your code">
            Open your authenticator app and enter the 6-digit code for Insuro Staff.
          </AuthHeading>
        </div>
        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-canvas p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[12px] font-extrabold text-white">
            {pending.name.split(" ").map((p) => p[0]).join("")}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-bold text-ink">{pending.name}</span>
            <span className="block text-[11.5px] text-muted">{pending.role}</span>
          </span>
        </div>
        <OtpInput value={code} onChange={(v) => { setCode(v); setError(null); }} invalid={!!error} autoFocus label="Authenticator code" />
        {error && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-600">{error}</p>}
        <DemoHint>any 6 digits work, except 000000.</DemoHint>
        <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
          Verify and continue
        </Button>
      </form>
    );

  return (
    <div>
      <form onSubmit={submitPassword} noValidate>
        <AuthHeading eyebrow="Staff portal" title="Staff sign-in">
          For Insuro employees only. Every staff account uses multi-factor authentication, and sessions expire after inactivity.
        </AuthHeading>
        {error && <Notice tone="danger" className="mb-4">{error}</Notice>}
        <div className="space-y-4">
          <Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </div>
        <Button type="submit" variant="dark" size="lg" loading={busy} className="mt-6 w-full">
          <ShieldCheck size={16} /> Continue
        </Button>
      </form>

      <div className="mt-6 rounded-3xl border border-line">
        <button
          type="button"
          aria-expanded={showDemo}
          onClick={() => setShowDemo((s) => !s)}
          className="flex w-full items-center justify-between gap-3 p-4 text-left"
        >
          <span>
            <span className="block text-[13px] font-bold text-ink">Demo staff accounts</span>
            <span className="block text-[11.5px] text-muted">
              Password for all: <code className="font-mono font-bold text-ink">{STAFF_DEMO_PASSWORD}</code>
            </span>
          </span>
          <ChevronDown size={16} className={clsx("shrink-0 text-muted transition", showDemo && "rotate-180")} />
        </button>
        {showDemo && (
          <ul className="max-h-72 divide-y divide-line overflow-y-auto border-t border-line">
            {STAFF_DIRECTORY.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <Badge tone="neutral" className="mb-1">{s.role}</Badge>
                  <span className="block truncate text-[12px] text-muted">{s.email}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(s.email);
                    setPassword(STAFF_DEMO_PASSWORD);
                    setError(null);
                  }}
                  className="shrink-0 rounded-full bg-canvas px-3 py-1.5 text-[11.5px] font-bold text-ink hover:bg-night hover:text-white"
                >
                  Use
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="mt-6 text-center text-[12.5px] text-muted">
        Not staff?{" "}
        <Link href="/login" className="font-bold text-ink hover:text-brand">
          Customer sign-in
        </Link>
      </p>
    </div>
  );
}
