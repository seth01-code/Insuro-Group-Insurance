"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, FileText, Paperclip, UploadCloud, X } from "lucide-react";

/* ───────── Tabs ───────── */

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={clsx(
        "flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]",
        className,
      )}
    >
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={clsx(
              "relative flex shrink-0 items-center gap-2 px-3 pt-1 pb-3 text-[13px] font-bold transition",
              active ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={clsx(
                  "rounded-full px-1.5 py-0.5 text-[10.5px]",
                  active ? "bg-brand text-white" : "bg-canvas text-muted",
                )}
              >
                {t.count}
              </span>
            )}
            {active && (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-ink" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ───────── OTP input ───────── */

export function OtpInput({
  value,
  onChange,
  length = 6,
  invalid,
  autoFocus,
  label = "Verification code",
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  invalid?: boolean;
  autoFocus?: boolean;
  label?: string;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  function setAt(i: number, digit: string) {
    const chars = value.padEnd(length, " ").split("");
    chars[i] = digit || " ";
    onChange(chars.join("").replace(/\s+$/, "").replace(/\s/g, ""));
  }

  return (
    <div role="group" aria-label={label} className="flex gap-2">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          maxLength={1}
          value={value[i] ?? ""}
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, "").slice(-1);
            setAt(i, d);
            if (d && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !value[i] && i > 0)
              refs.current[i - 1]?.focus();
          }}
          onPaste={(e) => {
            const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
            if (digits) {
              e.preventDefault();
              onChange(digits);
              refs.current[Math.min(digits.length, length - 1)]?.focus();
            }
          }}
          className={clsx(
            "h-13 w-11 rounded-2xl border bg-surface text-center font-display text-[20px] font-extrabold text-ink outline-none transition focus:border-ink focus:ring-4 focus:ring-ink/5 sm:w-12",
            invalid ? "border-red-400" : "border-line",
          )}
        />
      ))}
    </div>
  );
}

/** "Resend code" link with a cooldown, so resends are rate limited */
export function ResendButton({
  onResend,
  seconds = 30,
}: {
  onResend: () => void;
  seconds?: number;
}) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <button
      type="button"
      disabled={left > 0}
      onClick={() => {
        onResend();
        setLeft(seconds);
      }}
      className="text-[12.5px] font-bold text-ink underline-offset-4 hover:underline disabled:text-muted disabled:no-underline"
    >
      {left > 0 ? `Resend code in ${left}s` : "Resend code"}
    </button>
  );
}

/* ───────── Copy ───────── */

export function CopyButton({
  value,
  label = "Copy",
  className,
  variant = "pill",
}: {
  value: string;
  label?: string;
  className?: string;
  variant?: "pill" | "icon" | "onDark";
}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard blocked: nothing else to do in a mock */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  const Icon = copied ? Check : Copy;
  if (variant === "icon")
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : label}
        className={clsx(
          "flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-canvas hover:text-ink",
          className,
        )}
      >
        <Icon size={15} />
      </button>
    );
  return (
    <button
      type="button"
      onClick={copy}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold transition",
        variant === "onDark"
          ? "bg-white/10 text-white hover:bg-white/20"
          : "bg-canvas text-ink hover:bg-line",
        className,
      )}
    >
      <Icon size={14} />
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}

/* ───────── File upload (mock: keeps file names only) ───────── */

export interface UploadedFile {
  name: string;
  size: number;
}

export function FileUpload({
  label,
  hint = "PDF, JPG or PNG, up to 10 MB",
  files,
  onChange,
  multiple = true,
  required,
  compact,
}: {
  label: string;
  hint?: string;
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  multiple?: boolean;
  required?: boolean;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  function add(list: FileList | null) {
    if (!list) return;
    const next = Array.from(list).map((f) => ({ name: f.name, size: f.size }));
    onChange(multiple ? [...files, ...next] : next.slice(0, 1));
  }

  const done = files.length > 0;

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={clsx(
          "flex items-center gap-4 rounded-2xl border border-dashed transition",
          compact ? "p-3" : "p-4",
          drag ? "border-brand bg-brand-soft" : done ? "border-emerald-300 bg-emerald-50/40" : "border-line",
        )}
      >
        <span
          className={clsx(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            done ? "bg-emerald-500 text-white" : "bg-canvas text-ink",
          )}
        >
          {done ? <Check size={18} /> : <UploadCloud size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-ink">
            {label}
            {required && <span className="ml-1 text-brand">*</span>}
          </p>
          <p className="text-[11.5px] text-muted">{done ? `${files.length} file${files.length > 1 ? "s" : ""} attached` : hint}</p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-night px-3.5 py-2 text-[12px] font-bold text-white transition hover:bg-night-soft dark:bg-ink dark:text-page"
        >
          <Paperclip size={13} /> {done && multiple ? "Add" : done ? "Replace" : "Upload"}
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept=".pdf,.jpg,.jpeg,.png"
          capture={undefined}
          className="sr-only"
          aria-label={label}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-[12px]"
            >
              <FileText size={14} className="shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate font-semibold text-ink">{f.name}</span>
              <span className="shrink-0 text-muted">{Math.max(1, Math.round(f.size / 1024))} KB</span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="shrink-0 rounded-full p-1 text-muted hover:bg-line hover:text-ink"
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────── Small confirmation dialog ─────────
   Only for short confirmations (reject with reason, approve, OTP confirm).
   Anything that is a flow of its own gets a page instead. */

export function Dialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  onClose: () => void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="pop-in p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[17px] font-extrabold tracking-tight">{title}</h2>
              {description && (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
            >
              <X size={16} />
            </button>
          </div>
          {children && <div className="mt-5">{children}</div>}
          {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

/** Lightweight toast that fades out, for "Saved" style feedback */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 2600);
    return () => clearTimeout(t);
  }, [msg]);
  const node = msg ? (
    <div
      role="status"
      className="pop-in fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-night px-5 py-3 text-[13px] font-bold text-white shadow-2xl"
    >
      <Check size={15} className="text-brand" /> {msg}
    </div>
  ) : null;
  return { toast: setMsg, toastNode: node };
}
