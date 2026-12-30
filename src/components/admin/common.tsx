"use client";

import clsx from "clsx";
import { ChevronDown, Eye, EyeOff, Lock, Search, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { canSeeFullIdentity, type AdminModule, type StaffRole } from "@/lib/roles";
import { STAFF_DIRECTORY } from "@/lib/staff-auth";
import { daysBetween, mask, TODAY } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Interactive";
import { useStaff } from "./StaffProvider";

export const MODULE_LABEL: Record<AdminModule, string> = {
  overview: "Overview",
  customers: "Customers",
  kyc: "KYC review",
  credit: "Credit",
  lenders: "Lending partners",
  products: "Insurance products",
  insurers: "Insurers",
  quotes: "Quotes",
  policies: "Policies",
  claims: "Claims",
  accounts: "Virtual accounts",
  finance: "Finance",
  staff: "Staff & roles",
  audit: "Audit log",
  settings: "Settings",
};

export function staffName(id: string | undefined | null) {
  if (!id) return "—";
  return STAFF_DIRECTORY.find((s) => s.id === id)?.name ?? id;
}

/** Whole days from `iso` to the demo's fixed today */
export function ageDays(iso: string) {
  return Math.max(0, daysBetween(iso, TODAY));
}

export function NoAccess({ module, role }: { module: AdminModule; role: StaffRole }) {
  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-night p-8 text-white">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand">
        <Lock size={18} />
      </span>
      <h1 className="mt-5 font-display text-[24px] leading-tight font-bold tracking-tight">
        No access for {role}
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-white/70">
        {MODULE_LABEL[module]} isn&apos;t part of this role&apos;s permissions. Staff only see
        the modules their role needs. Ask a Super Administrator if you need access.
      </p>
    </div>
  );
}

/** Renders children only when the signed-in role can open the module */
export function ModuleGate({
  module,
  children,
}: {
  module: AdminModule;
  children: React.ReactNode;
}) {
  const { can, role } = useStaff();
  if (!can(module)) return <NoAccess module={module} role={role} />;
  return <>{children}</>;
}

export function ReadOnlyBadge() {
  const { readOnly } = useStaff();
  if (!readOnly) return null;
  return (
    <Badge tone="neutral" className="border border-line">
      <Eye size={12} /> Read-only
    </Badge>
  );
}

export function FilterBar({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("mb-4 flex flex-wrap items-center gap-2", className)}>{children}</div>
  );
}

export function SearchBox({
  value,
  onChange,
  placeholder = "Search",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="relative flex min-w-[220px] flex-1 items-center sm:max-w-xs">
      <span className="sr-only">{placeholder}</span>
      <Search size={15} className="pointer-events-none absolute left-3.5 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-line bg-surface pr-4 pl-9 text-[12.5px] text-ink outline-none placeholder:text-muted focus:border-ink"
      />
    </label>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel = "All",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  allLabel?: string;
}) {
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={clsx(
          "h-10 appearance-none rounded-full border bg-surface pr-9 pl-4 text-[12.5px] font-semibold outline-none focus:border-ink",
          value ? "border-ink text-ink" : "border-line text-muted",
        )}
      >
        <option value="">
          {label}: {allLabel}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {label}: {o}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-3.5 text-muted" />
    </label>
  );
}

/** Small inline select / input used inside forms on admin pages */
export const inputCls =
  "h-10 w-full rounded-xl border border-line bg-surface px-3 text-[13px] text-ink outline-none focus:border-ink disabled:bg-canvas disabled:text-muted";

export function MiniField({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={clsx("block min-w-0", className)}>
      <span className="mb-1 block text-[11.5px] font-bold text-muted">{label}</span>
      {children}
    </label>
  );
}

/**
 * Maker-checker controls. The approve button stays disabled for the person who
 * made the request (even a Super Administrator) and for roles not allowed to
 * approve this kind of request.
 */
export function MakerChecker({
  requestedBy,
  approverRoles,
  onApprove,
  onReject,
  approveLabel = "Approve",
  status,
}: {
  requestedBy: string;
  approverRoles: StaffRole[];
  onApprove: () => void;
  onReject?: () => void;
  approveLabel?: string;
  status: string;
}) {
  const { staff, role, readOnly } = useStaff();
  if (status !== "Pending approval")
    return <span className="text-[12px] font-semibold text-muted">{status}</span>;
  const own = staff?.id === requestedBy;
  const allowed = approverRoles.includes(role) && !readOnly;
  const reason = own
    ? "You can't approve your own request."
    : !allowed
      ? `Needs ${approverRoles.join(" or ")}.`
      : null;
  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={!!reason} onClick={onApprove}>
          {approveLabel}
        </Button>
        {onReject && (
          <Button size="sm" variant="outline" disabled={!!reason} onClick={onReject}>
            Reject
          </Button>
        )}
      </div>
      {reason && <span className="text-[11px] font-semibold text-muted">{reason}</span>}
    </div>
  );
}

/**
 * BVN / NIN shown masked. Roles allowed by canSeeFullIdentity can reveal it
 * after confirming that the view is logged (BR-018).
 */
export function IdentityValue({
  label,
  value,
  record,
}: {
  label: "BVN" | "NIN";
  value: string;
  record: string;
}) {
  const { role, audit } = useStaff();
  const [shown, setShown] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (value === "—") return <span>—</span>;
  const allowed = canSeeFullIdentity(role);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono tracking-wider">{shown ? value : mask(value)}</span>
      {allowed ? (
        <button
          type="button"
          onClick={() => (shown ? setShown(false) : setConfirm(true))}
          className="inline-flex items-center gap-1 rounded-full bg-canvas px-2 py-0.5 text-[11px] font-bold text-ink hover:bg-line"
        >
          {shown ? <EyeOff size={12} /> : <Eye size={12} />} {shown ? "Hide" : "Reveal"}
        </button>
      ) : (
        <span className="text-[11px] font-semibold text-muted" title="Your role can't see full identity numbers">
          Masked for your role
        </span>
      )}
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Reveal full ${label}?`}
        description="This view is logged in the audit log with your name, the record and the time."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                audit(`Viewed full ${label}`, record);
                setShown(true);
                setConfirm(false);
              }}
            >
              <ShieldAlert size={14} /> Reveal and log
            </Button>
          </>
        }
      />
    </span>
  );
}

/** Small section heading inside cards */
export function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 text-[12px] font-extrabold tracking-wide text-muted uppercase">{children}</h3>;
}
