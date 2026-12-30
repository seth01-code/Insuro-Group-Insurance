// Status vocabularies from the spec (section 10 and each feature), with the
// colour tone each one is shown in and a plain-language meaning for customers.

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "brand" | "dark";

export const KYC_STATUSES = [
  "Not started",
  "In progress",
  "Submitted",
  "Under review",
  "More information needed",
  "Approved",
  "Rejected",
] as const;

export const CREDIT_STATUSES = [
  "Draft",
  "Submitted",
  "KYC pending",
  "Under review",
  "Documents requested",
  "Submitted to partner",
  "Partner review",
  "Offer available",
  "Awaiting acceptance",
  "Awaiting conditions",
  "Ready for disbursement",
  "Disbursed",
  "Declined",
  "Withdrawn",
  "Closed",
] as const;
export type CreditStatus = (typeof CREDIT_STATUSES)[number];

export const CREDIT_MEANING: Record<CreditStatus, string> = {
  Draft: "Started, not submitted yet",
  Submitted: "We've received your application",
  "KYC pending": "Your identity verification is still outstanding",
  "Under review": "Our credit team is reviewing your application",
  "Documents requested": "We need more documents from you",
  "Submitted to partner": "Sent to one or more lending partners",
  "Partner review": "A lender is assessing your application",
  "Offer available": "A lender has made you an offer",
  "Awaiting acceptance": "Review and accept the offer to continue",
  "Awaiting conditions": "Some conditions must be cleared before funds are released",
  "Ready for disbursement": "All requirements met; final approval pending",
  Disbursed: "The lender has released the funds",
  Declined: "The application was declined",
  Withdrawn: "You cancelled this application",
  Closed: "Completed or ended",
};

export const POLICY_STATUSES = [
  "Quotation requested",
  "Quotation available",
  "Awaiting payment",
  "Payment processing",
  "Awaiting insurer confirmation",
  "Active",
  "Renewal due",
  "Expired",
  "Cancelled",
  "Suspended",
  "Claim in progress",
] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

export const CLAIM_STATUSES = [
  "Draft",
  "Submitted",
  "Under Insuro review",
  "More information needed",
  "Submitted to insurer",
  "Insurer assessing",
  "Decision received",
  "Settlement processing",
  "Closed",
] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

/** Customer-facing wording. Never says "approved" before the insurer decides. */
export const CLAIM_MEANING: Record<ClaimStatus, string> = {
  Draft: "Saved, not submitted yet",
  Submitted: "We've received your claim",
  "Under Insuro review": "We're checking your claim is complete",
  "More information needed": "We need more information or documents from you",
  "Submitted to insurer": "Sent to your insurer",
  "Insurer assessing": "Under review by the insurer",
  "Decision received": "Your insurer has made a decision",
  "Settlement processing": "The insurer is processing settlement",
  Closed: "This claim is closed",
};

export const TXN_STATUSES = [
  "Received",
  "Matched",
  "Unmatched",
  "Reconciled",
  "Exception",
  "Reversed",
] as const;
export type TxnStatus = (typeof TXN_STATUSES)[number];

export const FACILITY_STATUSES = ["Active", "Overdue", "Settled", "Closed"] as const;
export type FacilityStatus = (typeof FACILITY_STATUSES)[number];

export const ACCOUNT_STATUSES = ["Pending", "Active", "Suspended", "Closed"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

const TONES: Record<string, Tone> = {
  // positive
  Approved: "success",
  Active: "success",
  Disbursed: "success",
  Reconciled: "success",
  Matched: "success",
  Settled: "success",
  Success: "success",
  Delivered: "success",
  Paid: "success",
  Cleared: "success",
  Sent: "success",
  Accepted: "success",
  "Decision received": "success",
  // waiting on the customer or attention needed
  "More information needed": "warning",
  "Documents requested": "warning",
  "Awaiting acceptance": "warning",
  "Awaiting payment": "warning",
  "Awaiting conditions": "warning",
  "Renewal due": "warning",
  Overdue: "danger",
  Unmatched: "warning",
  Exception: "danger",
  Pending: "warning",
  "Pending approval": "warning",
  Failed: "danger",
  // in progress
  Submitted: "info",
  "Under review": "info",
  "Under Insuro review": "info",
  "In progress": "info",
  "KYC pending": "info",
  "Submitted to partner": "info",
  "Partner review": "info",
  "Submitted to insurer": "info",
  "Insurer assessing": "info",
  "Payment processing": "info",
  "Awaiting insurer confirmation": "info",
  "Quotation requested": "info",
  "Settlement processing": "info",
  "Claim in progress": "info",
  Received: "info",
  Retrying: "info",
  // highlight
  "Offer available": "brand",
  "Quotation available": "brand",
  "Ready for disbursement": "brand",
  // negative / ended
  Rejected: "danger",
  Declined: "danger",
  Suspended: "danger",
  Reversed: "neutral",
  Expired: "neutral",
  Cancelled: "neutral",
  Withdrawn: "neutral",
  Closed: "neutral",
  Draft: "neutral",
  "Not started": "neutral",
  Inactive: "neutral",
  Unavailable: "neutral",
};

export function toneFor(status: string): Tone {
  return TONES[status] ?? "neutral";
}
