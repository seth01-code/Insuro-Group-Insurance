"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Layout";
import { useAuth } from "@/components/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { DEMO_CUSTOMERS, DEMO_PASSWORD, loginUser } from "@/lib/auth";
import { AuthHeading, PasswordInput } from "./AuthBits";

/** Only same-site dashboard paths are allowed as a redirect target */
function safeNext(raw: string | null) {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/dashboard") || raw.startsWith("//") || raw.includes("\\")) return "/dashboard";
  return raw;
}

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, ready } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  if (ready && user && !busy) {
    return (
      <div>
        <AuthHeading eyebrow="Welcome back" title="You're signed in">
          Signed in as {user.firstName} {user.lastName}.
        </AuthHeading>
        <Link href={next} className={buttonClass({ size: "lg", className: "w-full" })}>
          Go to dashboard <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!identifier.trim()) er.identifier = "Enter your email or phone number.";
    if (!password) er.password = "Enter your password.";
    setErrors(er);
    setFormError(null);
    if (Object.keys(er).length) return;
    setBusy(true);
    const res = await loginUser(identifier, password);
    if (!res.ok) {
      setBusy(false);
      if (res.field) setErrors({ [res.field]: res.error });
      else setFormError(res.error);
      return;
    }
    router.push(next);
  }

  return (
    <form onSubmit={submit} noValidate>
      <AuthHeading eyebrow="Welcome back" title="Sign in">
        Use the email or phone number you registered with.
      </AuthHeading>
      {formError && <Notice tone="danger" className="mb-4">{formError}</Notice>}
      <div className="space-y-4">
        <Input
          label="Email or phone"
          value={identifier}
          onChange={(e) => {
            setIdentifier(e.target.value);
            setErrors((x) => ({ ...x, identifier: "" }));
          }}
          error={errors.identifier}
          autoComplete="username"
        />
        <div>
          <PasswordInput
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, password: "" }));
            }}
            error={errors.password}
            autoComplete="current-password"
          />
          <div className="mt-2 text-right">
            <Link href="/forgot-password" className="text-[12.5px] font-bold text-ink hover:text-brand">
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
      <Button type="submit" size="lg" loading={busy} className="mt-6 w-full">
        Sign in
      </Button>
      <div className="mt-6 rounded-3xl border border-line">
        <button
          type="button"
          aria-expanded={showDemo}
          onClick={() => setShowDemo((v) => !v)}
          className="flex w-full items-center justify-between gap-3 p-4 text-left"
        >
          <span>
            <span className="block text-[13px] font-bold text-ink">Demo customer accounts</span>
            <span className="block text-[11.5px] text-muted">
              Password for all: <code className="font-mono font-bold text-ink">{DEMO_PASSWORD}</code>
            </span>
          </span>
          <ChevronDown size={16} className={clsx("shrink-0 text-muted transition", showDemo && "rotate-180")} />
        </button>
        {showDemo && (
          <>
            <ul className="max-h-80 divide-y divide-line overflow-y-auto border-t border-line">
              {DEMO_CUSTOMERS.map((d) => (
                <li key={d.email} className="flex items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="mb-1 flex flex-wrap items-center gap-1.5">
                      <Badge tone={d.accountType === "business" ? "info" : "neutral"}>{d.label}</Badge>
                    </span>
                    <span className="block truncate text-[12px] font-semibold text-ink">
                      {d.name} · <span className="font-normal text-muted">{d.email}</span>
                    </span>
                    <span className="block text-[11.5px] leading-snug text-muted">{d.shows}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier(d.email);
                      setPassword(DEMO_PASSWORD);
                      setErrors({});
                      setFormError(null);
                    }}
                    className="shrink-0 rounded-full bg-canvas px-3 py-1.5 text-[11.5px] font-bold text-ink hover:bg-night hover:text-white"
                  >
                    Use
                  </button>
                </li>
              ))}
            </ul>
            <p className="border-t border-line px-4 py-3 text-[11.5px] text-muted">
              Staff dashboards have their own demo accounts, one per role, on{" "}
              <Link href="/staff/login" className="font-bold text-ink hover:text-brand">staff sign-in</Link>.
            </p>
          </>
        )}
      </div>
      <p className="mt-6 text-center text-[13px] text-muted">
        New to Insuro?{" "}
        <Link href="/register" className="font-bold text-ink hover:text-brand">
          Create account
        </Link>
      </p>
      <p className="mt-2 text-center text-[12px] text-muted">
        <Link href="/staff/login" className="font-semibold hover:text-ink">
          Staff sign-in
        </Link>
      </p>
    </form>
  );
}
