// MOCK customer records for the demo account (individual + business profile).
// New sign-ups start empty. Replace every export with API calls; the shapes
// follow the fields listed in the spec (F-05 to F-15).

import type {
  AccountStatus,
  ClaimStatus,
  CreditStatus,
  FacilityStatus,
  PolicyStatus,
  TxnStatus,
} from "../statuses";
import type { TimelineEvent } from "@/components/ui/Layout";

export type ProfileKind = "individual" | "business";

/* ───────── F-05 Virtual account ───────── */

export interface VirtualAccount {
  bankName: string;
  accountNumber: string;
  accountName: string;
  accountType: "Individual" | "Business";
  providerRef: string;
  createdAt: string;
  status: AccountStatus;
}

/* ───────── F-09 / F-11 Credit ───────── */

export interface RequiredDoc {
  name: string;
  required: boolean;
  uploaded: boolean;
  /** Requested later by staff, with their message */
  requestedNote?: string;
}

export interface LenderSubmission {
  lenderId: string;
  sentAt: string;
  status: "Submitted to partner" | "Partner review" | "Offer available" | "Declined" | "More information needed";
  sharedItems: string[];
}

export interface Offer {
  id: string;
  lenderId: string;
  amount: number;
  interestRate: string;
  fees: number;
  tenorMonths: number;
  monthlyRepayment: number;
  conditions: string[];
  validUntil: string;
  acceptedAt?: string;
}

export interface CreditApplication {
  id: string;
  reference: string;
  profile: ProfileKind;
  product: "Personal loan" | "Business loan";
  amountRequested: number;
  purpose: string;
  tenorMonths: number;
  status: CreditStatus;
  createdAt: string;
  submittedAt?: string;
  documents: RequiredDoc[];
  submissions: LenderSubmission[];
  offer?: Offer;
  facilityId?: string;
  timeline: TimelineEvent[];
}

export interface ScheduleItem {
  dueDate: string;
  amount: number;
  status: "Paid" | "Due" | "Overdue" | "Upcoming";
  paidAt?: string;
}

export interface Facility {
  id: string;
  reference: string;
  profile: ProfileKind;
  applicationId: string;
  lenderId: string;
  /** Requested, offered, approved, accepted and disbursed stay separate (F-11) */
  amounts: {
    requested: number;
    offered: number;
    approved: number;
    accepted: number;
    disbursed: number;
  };
  outstanding: number;
  interestRate: string;
  disbursedAt: string;
  status: FacilityStatus;
  schedule: ScheduleItem[];
}

/* ───────── F-12 / F-13 / F-14 Insurance ───────── */

export interface Quote {
  id: string;
  insurerId: string;
  productId: string;
  premium: number;
  cover: string;
  excess: string;
  validUntil: string;
}

export interface QuoteRequest {
  id: string;
  reference: string;
  profile: ProfileKind;
  productId: string;
  status: "Quotation requested" | "Quotation available" | "Awaiting payment" | "Payment processing" | "Expired";
  createdAt: string;
  vehicle: {
    make: string;
    model: string;
    year: number;
    registration: string;
    value: number;
    use: "Private" | "Commercial";
  };
  coverType: string;
  quotes: Quote[];
  selectedQuoteId?: string;
  /** Payment reference shown at checkout, used to allocate the premium */
  paymentRef?: string;
  renewalOfPolicyId?: string;
}

export interface Policy {
  id: string;
  policyNumber: string | null;
  profile: ProfileKind;
  insurerId: string;
  productId: string;
  premiumPaid: number;
  startDate: string;
  endDate: string;
  status: PolicyStatus;
  vehicle: string;
  coverage: string[];
  documents: { name: string; uploadedAt: string }[];
  payments: { date: string; amount: number; ref: string }[];
  claimIds: string[];
  timeline: TimelineEvent[];
}

/* ───────── F-15 Claims ───────── */

export interface Claim {
  id: string;
  reference: string;
  profile: ProfileKind;
  policyId: string;
  category: string;
  incidentDate: string;
  location: string;
  description: string;
  amount: number;
  status: ClaimStatus;
  createdAt: string;
  contact: string;
  outstandingDocs: string[];
  documents: string[];
  decision?: {
    outcome: "Approved" | "Partially approved" | "Declined";
    insurerRef: string;
    settlementAmount?: number;
    settlementDate?: string;
  };
  timeline: TimelineEvent[];
}

/* ───────── F-06 Transactions ───────── */

export interface Transaction {
  id: string;
  reference: string;
  profile: ProfileKind;
  type: "Loan repayment" | "Premium" | "Disbursement" | "Refund" | "Reversal" | "Unallocated";
  direction: "Credit" | "Debit";
  amount: number;
  date: string;
  provider: string;
  providerRef: string;
  relatedTo?: string;
  settlement: "Settled" | "Pending";
  status: TxnStatus;
  description: string;
}

/* ───────── Documents and notifications ───────── */

export interface CustomerDocument {
  id: string;
  profile: ProfileKind;
  name: string;
  kind: "KYC" | "Credit" | "Policy" | "Claim" | "Business";
  uploadedAt: string;
  uploadedBy: "You" | "Insuro" | "Insurer";
  size: string;
}

export interface Notification {
  id: string;
  profile: ProfileKind | "all";
  title: string;
  body: string;
  at: string;
  read: boolean;
  href?: string;
  kind: "kyc" | "account" | "credit" | "payment" | "insurance" | "claim" | "security";
}

/* ════════════════════ Demo data ════════════════════ */

const PROVIDER = "PayRail";

export const ACCOUNTS: Record<ProfileKind, VirtualAccount> = {
  individual: {
    bankName: "Ardent Microfinance Bank",
    accountNumber: "8024 117 365",
    accountName: "Insuro / Adaeze Okafor",
    accountType: "Individual",
    providerRef: "PR-VA-55120931",
    createdAt: "2026-09-04T12:02:00.000Z",
    status: "Active",
  },
  business: {
    bankName: "Ardent Microfinance Bank",
    accountNumber: "8024 903 118",
    accountName: "Insuro / Okafor Logistics Ltd",
    accountType: "Business",
    providerRef: "PR-VA-55188420",
    createdAt: "2026-10-11T09:40:00.000Z",
    status: "Active",
  },
};

export const APPLICATIONS: CreditApplication[] = [
  {
    id: "app-1042",
    reference: "CR-2026-1042",
    profile: "individual",
    product: "Personal loan",
    amountRequested: 800000,
    purpose: "Rent renewal",
    tenorMonths: 6,
    status: "Disbursed",
    createdAt: "2026-09-10T08:00:00.000Z",
    submittedAt: "2026-09-10T08:30:00.000Z",
    documents: [
      { name: "6 months bank statement", required: true, uploaded: true },
      { name: "Payslip (last 3 months)", required: true, uploaded: true },
      { name: "Tenancy agreement", required: false, uploaded: true },
    ],
    submissions: [
      {
        lenderId: "lnd-meridian",
        sentAt: "2026-09-12T10:00:00.000Z",
        status: "Offer available",
        sharedItems: ["Application form", "Bank statement", "Payslips", "KYC summary"],
      },
      {
        lenderId: "lnd-ironwood",
        sentAt: "2026-09-12T10:05:00.000Z",
        status: "Declined",
        sharedItems: ["Application form", "Bank statement", "KYC summary"],
      },
    ],
    offer: {
      id: "off-301",
      lenderId: "lnd-meridian",
      amount: 750000,
      interestRate: "3.5% monthly",
      fees: 15000,
      tenorMonths: 6,
      monthlyRepayment: 151250,
      conditions: ["Salary domiciliation letter from employer"],
      validUntil: "2026-09-25T23:59:00.000Z",
      acceptedAt: "2026-09-16T14:22:00.000Z",
    },
    facilityId: "fac-881",
    timeline: [
      { title: "Disbursed by Meridian Microfinance Bank", at: "2026-09-19T11:00:00.000Z", by: "Funmi Adeyemi (approved)" },
      { title: "Conditions cleared", at: "2026-09-18T15:10:00.000Z", by: "Ibrahim Musa" },
      { title: "Offer accepted with OTP", at: "2026-09-16T14:22:00.000Z", by: "You" },
      { title: "Offer recorded: ₦750,000 over 6 months", at: "2026-09-15T09:30:00.000Z", by: "Ibrahim Musa" },
      { title: "Submitted to 2 lending partners", at: "2026-09-12T10:05:00.000Z", by: "Ibrahim Musa" },
      { title: "Under review", at: "2026-09-11T09:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-09-10T08:30:00.000Z", by: "You" },
    ],
  },
  {
    id: "app-1187",
    reference: "CR-2026-1187",
    profile: "individual",
    product: "Personal loan",
    amountRequested: 450000,
    purpose: "Equipment for side business",
    tenorMonths: 4,
    status: "Awaiting acceptance",
    createdAt: "2026-12-12T08:00:00.000Z",
    submittedAt: "2026-12-12T09:12:00.000Z",
    documents: [
      { name: "6 months bank statement", required: true, uploaded: true },
      { name: "Payslip (last 3 months)", required: true, uploaded: true },
    ],
    submissions: [
      {
        lenderId: "lnd-ironwood",
        sentAt: "2026-12-16T10:00:00.000Z",
        status: "Offer available",
        sharedItems: ["Application form", "Bank statement", "KYC summary"],
      },
    ],
    offer: {
      id: "off-412",
      lenderId: "lnd-ironwood",
      amount: 450000,
      interestRate: "4.0% monthly",
      fees: 9000,
      tenorMonths: 4,
      monthlyRepayment: 132750,
      conditions: [],
      validUntil: "2027-01-05T23:59:00.000Z",
    },
    timeline: [
      { title: "Offer available from Ironwood Credit", at: "2026-12-22T13:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Submitted to Ironwood Credit", at: "2026-12-16T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Under review", at: "2026-12-13T09:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-12-12T09:12:00.000Z", by: "You" },
    ],
  },
  {
    id: "app-1201",
    reference: "CR-2026-1201",
    profile: "business",
    product: "Business loan",
    amountRequested: 6500000,
    purpose: "Purchase of two delivery vans",
    tenorMonths: 18,
    status: "Documents requested",
    createdAt: "2026-12-18T08:00:00.000Z",
    submittedAt: "2026-12-18T16:40:00.000Z",
    documents: [
      { name: "12 months business bank statement", required: true, uploaded: true },
      { name: "Management accounts (2026)", required: true, uploaded: true },
      { name: "Proforma invoice for vans", required: true, uploaded: true },
      {
        name: "Signed contract with main client",
        required: true,
        uploaded: false,
        requestedNote:
          "Please upload the signed haulage contract with your main client so we can show the lender your repayment source.",
      },
      { name: "Tax clearance certificate", required: false, uploaded: false },
    ],
    submissions: [],
    timeline: [
      { title: "Documents requested: signed client contract", at: "2026-12-21T10:15:00.000Z", by: "Ibrahim Musa" },
      { title: "Under review", at: "2026-12-19T09:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-12-18T16:40:00.000Z", by: "Adaeze Okafor (for Okafor Logistics Ltd)" },
    ],
  },
  {
    id: "app-1214",
    reference: "—",
    profile: "individual",
    product: "Personal loan",
    amountRequested: 200000,
    purpose: "School fees",
    tenorMonths: 3,
    status: "Draft",
    createdAt: "2026-12-27T19:00:00.000Z",
    documents: [
      { name: "6 months bank statement", required: true, uploaded: false },
      { name: "Payslip (last 3 months)", required: true, uploaded: false },
    ],
    submissions: [],
    timeline: [{ title: "Draft saved", at: "2026-12-27T19:00:00.000Z", by: "You" }],
  },
];

export const FACILITIES: Facility[] = [
  {
    id: "fac-881",
    reference: "FAC-MER-0881",
    profile: "individual",
    applicationId: "app-1042",
    lenderId: "lnd-meridian",
    amounts: {
      requested: 800000,
      offered: 750000,
      approved: 750000,
      accepted: 750000,
      disbursed: 750000,
    },
    outstanding: 453750,
    interestRate: "3.5% monthly",
    disbursedAt: "2026-09-19T11:00:00.000Z",
    status: "Active",
    schedule: [
      { dueDate: "2026-10-19T00:00:00.000Z", amount: 151250, status: "Paid", paidAt: "2026-10-18T10:02:00.000Z" },
      { dueDate: "2026-11-19T00:00:00.000Z", amount: 151250, status: "Paid", paidAt: "2026-11-19T08:44:00.000Z" },
      { dueDate: "2026-12-19T00:00:00.000Z", amount: 151250, status: "Paid", paidAt: "2026-12-20T12:31:00.000Z" },
      { dueDate: "2027-01-19T00:00:00.000Z", amount: 151250, status: "Due" },
      { dueDate: "2027-02-19T00:00:00.000Z", amount: 151250, status: "Upcoming" },
      { dueDate: "2027-03-19T00:00:00.000Z", amount: 151250, status: "Upcoming" },
    ],
  },
  {
    id: "fac-702",
    reference: "FAC-LAG-0702",
    profile: "business",
    applicationId: "app-0950",
    lenderId: "lnd-lagoon",
    amounts: {
      requested: 3000000,
      offered: 2500000,
      approved: 2500000,
      accepted: 2500000,
      disbursed: 2500000,
    },
    outstanding: 1290000,
    interestRate: "3.0% monthly",
    disbursedAt: "2026-07-02T11:00:00.000Z",
    status: "Overdue",
    schedule: [
      { dueDate: "2026-08-02T00:00:00.000Z", amount: 430000, status: "Paid", paidAt: "2026-08-01T10:00:00.000Z" },
      { dueDate: "2026-09-02T00:00:00.000Z", amount: 430000, status: "Paid", paidAt: "2026-09-02T10:00:00.000Z" },
      { dueDate: "2026-10-02T00:00:00.000Z", amount: 430000, status: "Paid", paidAt: "2026-10-03T10:00:00.000Z" },
      { dueDate: "2026-11-02T00:00:00.000Z", amount: 430000, status: "Paid", paidAt: "2026-11-02T10:00:00.000Z" },
      { dueDate: "2026-12-02T00:00:00.000Z", amount: 430000, status: "Overdue" },
      { dueDate: "2027-01-02T00:00:00.000Z", amount: 430000, status: "Due" },
    ],
  },
];

export const QUOTE_REQUESTS: QuoteRequest[] = [
  {
    id: "qr-551",
    reference: "QT-2026-0551",
    profile: "individual",
    productId: "motor-comprehensive-harbour",
    status: "Quotation available",
    createdAt: "2026-12-20T10:00:00.000Z",
    vehicle: {
      make: "Toyota",
      model: "Corolla",
      year: 2019,
      registration: "LND 482 KJ",
      value: 9500000,
      use: "Private",
    },
    coverType: "Comprehensive",
    quotes: [
      {
        id: "q-1",
        insurerId: "ins-harbour",
        productId: "motor-comprehensive-harbour",
        premium: 475000,
        cover: "Comprehensive · own damage, fire, theft, third party",
        excess: "₦25,000 or 10% of claim",
        validUntil: "2027-01-10T23:59:00.000Z",
      },
      {
        id: "q-2",
        insurerId: "ins-sahel",
        productId: "motor-tpft-sahel",
        premium: 237500,
        cover: "Third party, fire & theft",
        excess: "₦15,000",
        validUntil: "2027-01-04T23:59:00.000Z",
      },
      {
        id: "q-3",
        insurerId: "ins-harbour",
        productId: "motor-comprehensive-harbour",
        premium: 430000,
        cover: "Comprehensive with ₦50,000 voluntary excess",
        excess: "₦50,000",
        validUntil: "2026-12-24T23:59:00.000Z",
      },
    ],
  },
  {
    id: "qr-560",
    reference: "QT-2026-0560",
    profile: "business",
    productId: "motor-comprehensive-harbour",
    status: "Quotation requested",
    createdAt: "2026-12-26T15:20:00.000Z",
    vehicle: {
      make: "Ford",
      model: "Transit",
      year: 2022,
      registration: "KJA 119 XT",
      value: 28000000,
      use: "Commercial",
    },
    coverType: "Comprehensive",
    quotes: [],
  },
];

export const POLICIES: Policy[] = [
  {
    id: "pol-3301",
    policyNumber: "HBL/MTR/2026/003301",
    profile: "individual",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    premiumPaid: 410000,
    startDate: "2026-01-20T00:00:00.000Z",
    endDate: "2027-01-19T23:59:00.000Z",
    status: "Renewal due",
    vehicle: "Honda Accord 2017 · LND 210 AB",
    coverage: [
      "Own damage from accidents, fire and theft",
      "Third-party bodily injury and death",
      "Third-party property damage up to ₦3,000,000",
    ],
    documents: [
      { name: "Policy schedule.pdf", uploadedAt: "2026-01-21T10:00:00.000Z" },
      { name: "Certificate of insurance.pdf", uploadedAt: "2026-01-21T10:00:00.000Z" },
    ],
    payments: [{ date: "2026-01-18T09:12:00.000Z", amount: 410000, ref: "TXN-77120" }],
    claimIds: [],
    timeline: [
      { title: "Renewal due in 21 days", at: "2026-12-29T06:00:00.000Z", by: "System" },
      { title: "Policy documents uploaded", at: "2026-01-21T10:00:00.000Z", by: "Chidi Nwosu" },
      { title: "Insurer confirmed issuance", at: "2026-01-20T16:00:00.000Z", by: "Chidi Nwosu" },
      { title: "Premium matched", at: "2026-01-18T09:15:00.000Z", by: "System" },
    ],
  },
  {
    id: "pol-3388",
    policyNumber: "SGI/TP/2026/118820",
    profile: "individual",
    insurerId: "ins-sahel",
    productId: "motor-third-party-sahel",
    premiumPaid: 15000,
    startDate: "2026-06-02T00:00:00.000Z",
    endDate: "2027-06-01T23:59:00.000Z",
    status: "Claim in progress",
    vehicle: "Kia Rio 2015 · ABJ 551 QE",
    coverage: ["Third-party bodily injury and death", "Third-party property damage up to ₦1,000,000"],
    documents: [{ name: "Certificate of insurance.pdf", uploadedAt: "2026-06-03T10:00:00.000Z" }],
    payments: [{ date: "2026-06-01T11:00:00.000Z", amount: 15000, ref: "TXN-80455" }],
    claimIds: ["clm-207"],
    timeline: [
      { title: "Claim CLM-2026-0207 opened", at: "2026-12-08T09:00:00.000Z", by: "You" },
      { title: "Insurer confirmed issuance", at: "2026-06-02T12:00:00.000Z", by: "Chidi Nwosu" },
    ],
  },
  {
    id: "pol-3412",
    policyNumber: null,
    profile: "business",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    premiumPaid: 980000,
    startDate: "2026-12-28T00:00:00.000Z",
    endDate: "2027-12-27T23:59:00.000Z",
    status: "Awaiting insurer confirmation",
    vehicle: "Toyota Hiace 2021 · KTU 402 YB",
    coverage: ["Own damage from accidents, fire and theft", "Third-party bodily injury and property damage"],
    documents: [],
    payments: [{ date: "2026-12-27T14:05:00.000Z", amount: 980000, ref: "TXN-91207" }],
    claimIds: [],
    timeline: [
      { title: "Premium remitted to Harbourline", at: "2026-12-28T10:00:00.000Z", by: "Segun Afolabi" },
      { title: "Premium matched · awaiting insurer confirmation", at: "2026-12-27T14:06:00.000Z", by: "System" },
    ],
  },
  {
    id: "pol-2950",
    policyNumber: "SGI/TPFT/2025/099104",
    profile: "business",
    insurerId: "ins-sahel",
    productId: "motor-tpft-sahel",
    premiumPaid: 180000,
    startDate: "2025-11-15T00:00:00.000Z",
    endDate: "2026-11-14T23:59:00.000Z",
    status: "Expired",
    vehicle: "Nissan Urvan 2016 · LSR 902 CC",
    coverage: ["Third-party liability", "Fire and theft of the vehicle"],
    documents: [{ name: "Certificate of insurance.pdf", uploadedAt: "2025-11-16T10:00:00.000Z" }],
    payments: [{ date: "2025-11-14T10:00:00.000Z", amount: 180000, ref: "TXN-60011" }],
    claimIds: [],
    timeline: [{ title: "Policy expired", at: "2026-11-15T00:00:00.000Z", by: "System" }],
  },
];

export const CLAIMS: Claim[] = [
  {
    id: "clm-207",
    reference: "CLM-2026-0207",
    profile: "individual",
    policyId: "pol-3388",
    category: "Third-party property damage",
    incidentDate: "2026-12-05T17:30:00.000Z",
    location: "Ahmadu Bello Way, Garki, Abuja",
    description:
      "While reversing out of a parking space I hit a parked car, damaging its rear bumper and tail light.",
    amount: 320000,
    status: "Insurer assessing",
    createdAt: "2026-12-08T09:00:00.000Z",
    contact: "Halima Bello · Claims officer",
    outstandingDocs: [],
    documents: ["Claim form.pdf", "Photos of damage (4).zip", "Repair estimate.pdf", "Driver's licence.jpg"],
    timeline: [
      { title: "Insurer assessing", at: "2026-12-15T10:00:00.000Z", by: "Sahel General Insurance" },
      { title: "Submitted to insurer by email", at: "2026-12-11T12:00:00.000Z", by: "Halima Bello" },
      { title: "Missing document received: repair estimate", at: "2026-12-10T18:20:00.000Z", by: "You" },
      { title: "More information needed: repair estimate", at: "2026-12-09T11:00:00.000Z", by: "Halima Bello", note: "Please upload a repair estimate from the third party's garage." },
      { title: "Claim submitted", at: "2026-12-08T09:00:00.000Z", by: "You" },
    ],
  },
  {
    id: "clm-171",
    reference: "CLM-2026-0171",
    profile: "individual",
    policyId: "pol-3301",
    category: "Own damage (accident)",
    incidentDate: "2026-08-14T08:10:00.000Z",
    location: "Third Mainland Bridge, Lagos",
    description: "Rear-ended in traffic; boot and rear bumper damaged.",
    amount: 540000,
    status: "Closed",
    createdAt: "2026-08-15T09:00:00.000Z",
    contact: "Halima Bello · Claims officer",
    outstandingDocs: [],
    documents: ["Claim form.pdf", "Photos.zip", "Repair estimate.pdf", "Police report.pdf"],
    decision: {
      outcome: "Partially approved",
      insurerRef: "HBL-CLM-88213",
      settlementAmount: 465000,
      settlementDate: "2026-09-20T00:00:00.000Z",
    },
    timeline: [
      { title: "Claim closed", at: "2026-09-22T10:00:00.000Z", by: "Halima Bello", note: "Settlement paid by the insurer directly to the garage." },
      { title: "Settlement processing", at: "2026-09-12T10:00:00.000Z", by: "Harbourline Assurance" },
      { title: "Decision received: partially approved (₦465,000)", at: "2026-09-10T10:00:00.000Z", by: "Harbourline Assurance", note: "Insurer reference HBL-CLM-88213. Excess of 10% applied." },
      { title: "Submitted to insurer", at: "2026-08-18T10:00:00.000Z", by: "Halima Bello" },
      { title: "Claim submitted", at: "2026-08-15T09:00:00.000Z", by: "You" },
    ],
  },
];

export const TRANSACTIONS: Transaction[] = [
  { id: "t-1", reference: "TXN-91207", profile: "business", type: "Premium", direction: "Credit", amount: 980000, date: "2026-12-27T14:05:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9920713", relatedTo: "Policy · Toyota Hiace (awaiting confirmation)", settlement: "Settled", status: "Reconciled", description: "Premium payment · QT-2026-0549" },
  { id: "t-2", reference: "TXN-91150", profile: "individual", type: "Loan repayment", direction: "Credit", amount: 151250, date: "2026-12-20T12:31:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9918840", relatedTo: "FAC-MER-0881", settlement: "Settled", status: "Reconciled", description: "Repayment 3 of 6" },
  { id: "t-3", reference: "TXN-91098", profile: "individual", type: "Unallocated", direction: "Credit", amount: 20000, date: "2026-12-14T09:10:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9915002", settlement: "Settled", status: "Unmatched", description: "Transfer without a payment reference · being allocated by our finance team" },
  { id: "t-4", reference: "TXN-90870", profile: "business", type: "Loan repayment", direction: "Credit", amount: 430000, date: "2026-11-02T10:00:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9890111", relatedTo: "FAC-LAG-0702", settlement: "Settled", status: "Reconciled", description: "Repayment 4 of 6" },
  { id: "t-5", reference: "TXN-90641", profile: "individual", type: "Loan repayment", direction: "Credit", amount: 151250, date: "2026-11-19T08:44:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9871200", relatedTo: "FAC-MER-0881", settlement: "Settled", status: "Reconciled", description: "Repayment 2 of 6" },
  { id: "t-6", reference: "TXN-90412", profile: "individual", type: "Refund", direction: "Debit", amount: 5000, date: "2026-10-22T15:00:00.000Z", provider: PROVIDER, providerRef: "PR-RFD-1200871", relatedTo: "TXN-90398", settlement: "Settled", status: "Reconciled", description: "Refund of overpayment on repayment 1" },
  { id: "t-7", reference: "TXN-90398", profile: "individual", type: "Loan repayment", direction: "Credit", amount: 156250, date: "2026-10-18T10:02:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9852210", relatedTo: "FAC-MER-0881", settlement: "Settled", status: "Reconciled", description: "Repayment 1 of 6 (₦5,000 overpaid, refunded)" },
  { id: "t-8", reference: "TXN-90100", profile: "individual", type: "Disbursement", direction: "Debit", amount: 750000, date: "2026-09-19T11:00:00.000Z", provider: "Meridian MFB", providerRef: "MER-DSB-22091", relatedTo: "FAC-MER-0881", settlement: "Settled", status: "Reconciled", description: "Loan disbursed by lender to your bank account" },
  { id: "t-9", reference: "TXN-80455", profile: "individual", type: "Premium", direction: "Credit", amount: 15000, date: "2026-06-01T11:00:00.000Z", provider: PROVIDER, providerRef: "PR-TRF-9420019", relatedTo: "SGI/TP/2026/118820", settlement: "Settled", status: "Reconciled", description: "Third party motor premium" },
];

export const DOCUMENTS: CustomerDocument[] = [
  { id: "d-1", profile: "individual", name: "National ID card.jpg", kind: "KYC", uploadedAt: "2026-09-02T10:40:00.000Z", uploadedBy: "You", size: "1.2 MB" },
  { id: "d-2", profile: "individual", name: "Utility bill (Aug 2026).pdf", kind: "KYC", uploadedAt: "2026-09-02T10:44:00.000Z", uploadedBy: "You", size: "320 KB" },
  { id: "d-3", profile: "individual", name: "Bank statement Mar–Aug.pdf", kind: "Credit", uploadedAt: "2026-09-10T08:20:00.000Z", uploadedBy: "You", size: "2.4 MB" },
  { id: "d-4", profile: "individual", name: "Policy schedule · HBL/MTR/2026/003301.pdf", kind: "Policy", uploadedAt: "2026-01-21T10:00:00.000Z", uploadedBy: "Insuro", size: "210 KB" },
  { id: "d-5", profile: "individual", name: "Certificate · SGI/TP/2026/118820.pdf", kind: "Policy", uploadedAt: "2026-06-03T10:00:00.000Z", uploadedBy: "Insuro", size: "180 KB" },
  { id: "d-6", profile: "individual", name: "Repair estimate (claim 0207).pdf", kind: "Claim", uploadedAt: "2026-12-10T18:20:00.000Z", uploadedBy: "You", size: "450 KB" },
  { id: "d-7", profile: "business", name: "CAC certificate.pdf", kind: "Business", uploadedAt: "2026-10-08T09:00:00.000Z", uploadedBy: "You", size: "640 KB" },
  { id: "d-8", profile: "business", name: "CAC status report.pdf", kind: "Business", uploadedAt: "2026-10-08T09:02:00.000Z", uploadedBy: "You", size: "390 KB" },
  { id: "d-9", profile: "business", name: "Management accounts 2026.pdf", kind: "Credit", uploadedAt: "2026-12-18T16:30:00.000Z", uploadedBy: "You", size: "1.1 MB" },
];

export const NOTIFICATIONS: Notification[] = [
  { id: "n-1", profile: "individual", kind: "credit", title: "You have a loan offer", body: "Ironwood Credit offered ₦450,000 over 4 months. Review and accept by 5 Jan 2027.", at: "2026-12-22T13:00:00.000Z", read: false, href: "/dashboard/credit/app-1187" },
  { id: "n-2", profile: "individual", kind: "insurance", title: "Your motor quotes are ready", body: "3 quotes for your Toyota Corolla. The cheapest expires on 4 Jan 2027.", at: "2026-12-21T16:00:00.000Z", read: false, href: "/dashboard/insurance/quotes/qr-551" },
  { id: "n-3", profile: "business", kind: "credit", title: "Document requested", body: "Please upload the signed contract with your main client for CR-2026-1201.", at: "2026-12-21T10:15:00.000Z", read: false, href: "/dashboard/credit/app-1201" },
  { id: "n-4", profile: "individual", kind: "insurance", title: "Policy renewal due", body: "Your Honda Accord policy expires on 19 Jan 2027. Renew now to stay covered.", at: "2026-12-29T06:00:00.000Z", read: false, href: "/dashboard/insurance/policies/pol-3301" },
  { id: "n-5", profile: "individual", kind: "payment", title: "Payment received", body: "₦151,250 received and applied to FAC-MER-0881. Receipt TXN-91150.", at: "2026-12-20T12:33:00.000Z", read: true, href: "/dashboard/transactions" },
  { id: "n-6", profile: "business", kind: "payment", title: "Repayment overdue", body: "₦430,000 for FAC-LAG-0702 was due on 2 Dec 2026. Pay into your business account to avoid further charges.", at: "2026-12-03T08:00:00.000Z", read: true, href: "/dashboard/credit" },
  { id: "n-7", profile: "individual", kind: "claim", title: "Claim update", body: "CLM-2026-0207 is now under review by the insurer.", at: "2026-12-15T10:02:00.000Z", read: true, href: "/dashboard/claims/clm-207" },
  { id: "n-8", profile: "all", kind: "security", title: "New sign-in", body: "Chrome on Windows · Lagos, NG. If this wasn't you, log out everywhere and change your password.", at: "2026-12-28T20:11:00.000Z", read: true, href: "/dashboard/settings" },
];

/* ───────── Helpers ───────── */

/**
 * Returns the demo records for a profile. New sign-ups (not the demo account)
 * see empty lists, plus a virtual account once their KYC is approved.
 */
export function customerData(profile: ProfileKind, isDemo: boolean) {
  const mine = <T extends { profile: ProfileKind }>(list: T[]) =>
    isDemo ? list.filter((x) => x.profile === profile) : [];
  return {
    account: isDemo ? ACCOUNTS[profile] : null,
    applications: mine(APPLICATIONS),
    facilities: mine(FACILITIES),
    quoteRequests: mine(QUOTE_REQUESTS),
    policies: mine(POLICIES),
    claims: mine(CLAIMS),
    transactions: mine(TRANSACTIONS),
    documents: mine(DOCUMENTS),
    notifications: isDemo
      ? NOTIFICATIONS.filter((n) => n.profile === profile || n.profile === "all")
      : [],
  };
}

/** Generated account for a newly approved customer (mock of the provider call) */
export function generatedAccount(
  name: string,
  customerId: string,
  type: "Individual" | "Business",
): VirtualAccount {
  const digits = customerId.replace(/\D/g, "").padStart(6, "0");
  return {
    bankName: "Ardent Microfinance Bank",
    accountNumber: `8024 ${digits.slice(0, 3)} ${digits.slice(3, 6)}`,
    accountName: `Insuro / ${name}`,
    accountType: type,
    providerRef: `PR-VA-${digits}`,
    createdAt: new Date().toISOString(),
    status: "Active",
  };
}

export const applicationById = (id: string) => APPLICATIONS.find((a) => a.id === id);
export const facilityById = (id: string) => FACILITIES.find((f) => f.id === id);
export const quoteRequestById = (id: string) => QUOTE_REQUESTS.find((q) => q.id === id);
export const policyById = (id: string) => POLICIES.find((p) => p.id === id);
export const claimById = (id: string) => CLAIMS.find((c) => c.id === id);
