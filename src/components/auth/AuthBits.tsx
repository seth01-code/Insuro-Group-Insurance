"use client";

import clsx from "clsx";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/Field";

export function AuthHeading({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="eyebrow text-muted">{eyebrow}</p>}
      <h1 className="display mt-2 text-[34px] text-ink sm:text-[42px]">{title}</h1>
      {children && <p className="mt-3 text-[13.5px] leading-relaxed text-muted">{children}</p>}
    </div>
  );
}

export function PasswordInput(
  props: Omit<React.ComponentProps<typeof Input>, "type" | "prefix">,
) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className={clsx("pr-12", props.className)} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute top-[30px] right-2 flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-canvas hover:text-ink"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

/** Four-bar strength meter driven by simple heuristics */
export function StrengthMeter({ password }: { password: string }) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  if (!password) return null;
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={clsx(
              "h-1 flex-1 rounded-full",
              i < score ? (score >= 3 ? "bg-emerald-500" : score === 2 ? "bg-amber-500" : "bg-red-500") : "bg-line",
            )}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] font-semibold text-muted">Strength: {labels[score]}</p>
    </div>
  );
}

export function DemoHint({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[11.5px] leading-relaxed text-muted">
      <span className="font-bold text-ink">Demo:</span> {children}
    </p>
  );
}

/** Small numbered step indicator: 01 — 02 — 03 */
export function StepDots({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2" aria-current={i === current ? "step" : undefined}>
          <span
            className={clsx(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold",
              i < current && "bg-emerald-500 text-white",
              i === current && "bg-brand text-white",
              i > current && "bg-canvas text-muted",
            )}
          >
            {i < current ? "✓" : i + 1}
          </span>
          <span className={clsx("hidden text-[11.5px] font-bold sm:inline", i <= current ? "text-ink" : "text-muted")}>{s}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 bg-line" />}
        </li>
      ))}
    </ol>
  );
}
