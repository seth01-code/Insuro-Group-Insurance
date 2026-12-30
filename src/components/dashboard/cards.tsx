"use client";

import clsx from "clsx";
import Link from "next/link";
import { ArrowUpRight, Car, Loader2, Share2 } from "lucide-react";
import { CopyButton } from "@/components/ui/Interactive";
import { StatusBadge } from "@/components/ui/Badge";
import { Table, Td } from "@/components/ui/Layout";
import { date, money } from "@/lib/format";
import { insurerById, productById } from "@/lib/mock/catalogue";
import type { Policy, ScheduleItem, VirtualAccount } from "@/lib/mock/customer";

/** Text a customer can send to someone paying into their account */
export function paymentInstructions(a: VirtualAccount, reference?: string) {
  return [
    "Pay into my Insuro account:",
    `Bank: ${a.bankName}`,
    `Account number: ${a.accountNumber.replace(/\s/g, "")}`,
    `Account name: ${a.accountName}`,
    reference ? `Payment reference / narration: ${reference}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

export async function sharePaymentInstructions(a: VirtualAccount, reference?: string) {
  const text = paymentInstructions(a, reference);
  try {
    if (navigator.share) {
      await navigator.share({ title: "Payment instructions", text });
      return "shared";
    }
  } catch {
    /* share cancelled: fall through to copy */
  }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    /* clipboard blocked */
  }
  return "copied";
}

/** Black virtual-account card, after the bank cards in the design */
export function AccountCard({
  account,
  onShared,
  compact,
  className,
}: {
  account: VirtualAccount;
  onShared?: (how: string) => void;
  compact?: boolean;
  className?: string;
}) {
  const pending = account.status === "Pending";
  return (
    <div
      className={clsx(
        "relative overflow-hidden rounded-3xl bg-night p-6 text-white",
        compact ? "min-h-52" : "min-h-60",
        className,
      )}
    >
      <div aria-hidden className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-brand" />
      <div aria-hidden className="absolute -top-8 right-16 h-24 w-24 rounded-full border-[14px] border-white/10" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-white/60">{account.accountType} collection account</p>
          <p className="mt-1 text-[13px] font-bold">{account.bankName}</p>
        </div>
        <StatusBadge status={account.status} />
      </div>

      {pending ? (
        <div className="relative mt-10 flex items-center gap-3 text-[13px] text-white/80">
          <Loader2 size={18} className="animate-spin text-brand" />
          We&apos;re creating your account with our payment provider. This usually takes a few minutes.
        </div>
      ) : (
        <>
          <p className="relative mt-8 font-display text-[30px] leading-none font-extrabold tracking-wider sm:text-[34px]">
            {account.accountNumber}
          </p>
          <p className="relative mt-2 truncate text-[12px] font-semibold text-white/70">{account.accountName}</p>
          <div className="relative mt-6 flex flex-wrap gap-2">
            <CopyButton value={account.accountNumber.replace(/\s/g, "")} label="Copy number" variant="onDark" />
            <button
              type="button"
              onClick={async () => onShared?.(await sharePaymentInstructions(account))}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-[12px] font-bold text-white transition hover:bg-brand-dark"
            >
              <Share2 size={14} /> Share payment instructions
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function ScheduleTable({ schedule }: { schedule: ScheduleItem[] }) {
  return (
    <Table head={["#", "Due date", "Amount", "Status", "Paid on"]}>
      {schedule.map((s, i) => (
        <tr key={s.dueDate}>
          <Td className="font-bold text-muted">{String(i + 1).padStart(2, "0")}</Td>
          <Td className="font-semibold">{date(s.dueDate)}</Td>
          <Td className="font-bold">{money(s.amount)}</Td>
          <Td>
            <StatusBadge status={s.status === "Due" ? "Pending" : s.status === "Upcoming" ? "Draft" : s.status} />
          </Td>
          <Td className="text-muted">{s.paidAt ? date(s.paidAt) : "—"}</Td>
        </tr>
      ))}
    </Table>
  );
}

export function PolicyRow({ policy }: { policy: Policy }) {
  const product = productById(policy.productId);
  const insurer = insurerById(policy.insurerId);
  return (
    <Link
      href={`/dashboard/insurance/policies/${policy.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-ink"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-canvas text-ink">
        <Car size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-extrabold text-ink">{policy.vehicle}</span>
        <span className="block truncate text-[12px] text-muted">
          {product?.name} · {insurer?.short} · {policy.policyNumber ?? "Policy number pending"}
        </span>
      </span>
      <span className="hidden text-right sm:block">
        <StatusBadge status={policy.status} />
        <span className="mt-1 block text-[11px] text-muted">Ends {date(policy.endDate)}</span>
      </span>
      <ArrowUpRight size={16} className="shrink-0 text-muted transition group-hover:text-brand" />
    </Link>
  );
}
