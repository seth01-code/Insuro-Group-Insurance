"use client";

import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { useId } from "react";

const control =
  "w-full rounded-2xl border bg-surface px-4 text-[13.5px] text-ink placeholder:text-muted/70 outline-none transition focus:border-ink focus:ring-4 focus:ring-ink/5 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted";

interface FieldShellProps {
  label: string;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  className?: string;
  children: (props: {
    id: string;
    describedBy?: string;
    invalid: boolean;
  }) => React.ReactNode;
}

/** Label, control slot, hint and error, wired up with ids for screen readers */
export function FieldShell({
  label,
  hint,
  error,
  optional,
  className,
  children,
}: FieldShellProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const describedBy =
    [error ? errId : null, hint ? hintId : null].filter(Boolean).join(" ") ||
    undefined;
  return (
    <div className={clsx("min-w-0", className)}>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-baseline justify-between gap-2 text-[12.5px] font-bold text-ink"
      >
        {label}
        {optional && (
          <span className="text-[11px] font-medium text-muted">Optional</span>
        )}
      </label>
      {children({ id, describedBy, invalid: !!error })}
      {error ? (
        <p id={errId} role="alert" className="mt-1.5 text-[12px] font-semibold text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "prefix"> & {
  label: string;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  /** Text or icon shown inside the field on the left, e.g. "₦" */
  prefix?: React.ReactNode;
  wrapperClassName?: string;
};

export function Input({
  label,
  hint,
  error,
  optional,
  prefix,
  wrapperClassName,
  className,
  ...rest
}: InputProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      className={wrapperClassName}
    >
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          {prefix && (
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[13.5px] font-semibold text-muted">
              {prefix}
            </span>
          )}
          <input
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={clsx(
              control,
              "h-12",
              prefix && "pl-9",
              invalid ? "border-red-400" : "border-line",
              className,
            )}
            {...rest}
          />
        </div>
      )}
    </FieldShell>
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: (string | { value: string; label: string })[];
  placeholder?: string;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  wrapperClassName?: string;
};

export function Select({
  label,
  options,
  placeholder = "Select…",
  hint,
  error,
  optional,
  wrapperClassName,
  className,
  ...rest
}: SelectProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      className={wrapperClassName}
    >
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select
            id={id}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={clsx(
              control,
              "h-12 appearance-none pr-10",
              invalid ? "border-red-400" : "border-line",
              className,
            )}
            {...rest}
          >
            <option value="">{placeholder}</option>
            {options.map((o) => {
              const v = typeof o === "string" ? o : o.value;
              const l = typeof o === "string" ? o : o.label;
              return (
                <option key={v} value={v}>
                  {l}
                </option>
              );
            })}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted"
          />
        </div>
      )}
    </FieldShell>
  );
}

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: React.ReactNode;
  error?: string | null;
  optional?: boolean;
  wrapperClassName?: string;
};

export function Textarea({
  label,
  hint,
  error,
  optional,
  wrapperClassName,
  className,
  rows = 4,
  ...rest
}: TextareaProps) {
  return (
    <FieldShell
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      className={wrapperClassName}
    >
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          rows={rows}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={clsx(
            control,
            "resize-y py-3 leading-relaxed",
            invalid ? "border-red-400" : "border-line",
            className,
          )}
          {...rest}
        />
      )}
    </FieldShell>
  );
}

export function Checkbox({
  label,
  description,
  checked,
  onChange,
  disabled,
  required,
  className,
}: {
  label: React.ReactNode;
  description?: React.ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}) {
  return (
    <label
      className={clsx(
        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
        checked ? "border-ink bg-canvas" : "border-line hover:border-muted",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4.5 w-4.5 shrink-0 accent-brand"
      />
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-ink">
          {label}
          {required && <span className="ml-1 text-brand">*</span>}
        </span>
        {description && (
          <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

/** Pill-style radio group, e.g. Individual / Business */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label?: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  className?: string;
}) {
  return (
    <div className={className}>
      {label && <p className="mb-1.5 text-[12.5px] font-bold text-ink">{label}</p>}
      <div
        role="radiogroup"
        aria-label={label}
        className="inline-flex flex-wrap gap-1 rounded-full bg-canvas p-1"
      >
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={clsx(
              "rounded-full px-4 py-2 text-[12.5px] font-bold transition",
              value === o.value
                ? "bg-night text-white dark:bg-ink dark:text-page"
                : "text-muted hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
