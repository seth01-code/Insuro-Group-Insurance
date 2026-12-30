"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState, LockedPanel } from "@/components/ui/Layout";
import type { KycStatus } from "@/lib/auth";
import { useCustomer } from "./useCustomer";

/** Client-side file download for receipts, statements and mock documents */
export function downloadText(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function csvRow(values: (string | number)[]) {
  return values
    .map((v) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    })
    .join(",");
}

/** Short reference generated in an event handler, e.g. CR-2027-4821 */
export function newReference(prefix: string) {
  return `${prefix}-2027-${Math.floor(1000 + Math.random() * 9000)}`;
}

/** Why a restricted service is locked, by verification status */
export function lockReason(status: KycStatus, business: boolean, reason?: string) {
  const who = business ? "this business" : "you";
  switch (status) {
    case "Not started":
      return business
        ? "This business profile hasn't been submitted for verification yet."
        : "Verify your identity to unlock credit, insurance and your dedicated virtual account. It takes about 10 minutes.";
    case "In progress":
      return "You've started verification. Finish the remaining steps and submit to unlock this service.";
    case "Submitted":
    case "Under review":
      return `Our compliance team is reviewing ${who}. This service unlocks as soon as the review is approved; we'll notify you by email and in the app.`;
    case "More information needed":
      return `We need a little more information to verify ${who}. ${reason ?? "Open verification to see what's missing."}`;
    case "Rejected":
      return `Verification wasn't approved. ${reason ?? ""} You can correct your details and resubmit.`;
    default:
      return "";
  }
}

export function lockCta(status: KycStatus) {
  switch (status) {
    case "Not started":
      return "Start verification";
    case "In progress":
      return "Continue verification";
    case "More information needed":
      return "Provide information";
    case "Rejected":
      return "Review and resubmit";
    default:
      return "View verification status";
  }
}

/** Full-page lock for credit, insurance and account pages */
export function ServiceLock({ service }: { service: string }) {
  const { profile, user } = useCustomer();
  if (!profile || !user) return null;
  const business = profile.kind === "business";
  return (
    <LockedPanel
      title={`${service} is locked`}
      reason={lockReason(profile.status, business, business ? undefined : user.kycRejectionReason)}
      action={
        <Link href="/dashboard/verification" className={buttonClass({ variant: "primary" })}>
          {lockCta(profile.status)} <ArrowRight size={15} />
        </Link>
      }
    />
  );
}

/** Shown when a record id exists but doesn't belong to the active profile */
export function NotForProfile({ what, back }: { what: string; back: { href: string; label: string } }) {
  return (
    <EmptyState
      icon={<Search size={20} />}
      title={`${what} not found for this profile`}
      description="It may belong to another profile on your login. Switch profile from the top bar, or go back to the list."
      action={
        <Link href={back.href} className={buttonClass({ variant: "outline" })}>
          {back.label}
        </Link>
      }
    />
  );
}

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];
