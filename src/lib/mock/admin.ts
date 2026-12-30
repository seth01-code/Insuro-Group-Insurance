// MOCK staff-side records for the admin portal (F-04, F-10 to F-17).
// Customer-facing demo records come from ./customer and are reused here so
// both sides tell the same story. Replace with API calls.

import type { TimelineEvent } from "@/components/ui/Layout";
import type { KycStatus } from "../auth";
import type { StaffRole } from "../roles";
import type { ClaimStatus, CreditStatus, PolicyStatus, TxnStatus } from "../statuses";
import { CLAIMS, POLICIES, QUOTE_REQUESTS, type Quote, type Claim, type Policy } from "./customer";

/* ════════════════════ Customers and KYC ════════════════════ */

export interface Director {
  name: string;
  position: string;
  shareholding: string;
  bvn: string;
  nin: string;
  dob: string;
  phone: string;
  address: string;
}

export interface Duplicate {
  field: "BVN" | "NIN" | "Phone" | "Email";
  otherId: string;
}

export interface AdminCustomer {
  id: string;
  customerId: string;
  type: "Individual" | "Business";
  name: string;
  email: string;
  phone: string;
  kycStatus: KycStatus;
  /** Full values: only shown to roles allowed by canSeeFullIdentity */
  bvn: string;
  nin: string;
  dob?: string;
  registeredAt: string;
  address: string;
  /** Individual fields */
  employment?: {
    status: string;
    employer: string;
    occupation: string;
    income: string;
    expenses: string;
    sourceOfFunds: string;
    bank: string;
    obligations: string;
  };
  /** Business fields */
  business?: {
    cac: string;
    businessType: string;
    industry: string;
    incorporated: string;
    tin: string;
    nature: string;
    turnover: string;
    directors: Director[];
    representativeId: string;
  };
  duplicates: Duplicate[];
  virtualAccount?: {
    bankName: string;
    accountNumber: string;
    status: "Pending" | "Active" | "Suspended" | "Closed";
  };
  consents: { purpose: string; version: string; at: string; given: boolean }[];
  notes: { by: string; at: string; text: string }[];
  timeline: TimelineEvent[];
}

const consentSet = (at: string, partner = true, marketing = false) => [
  { purpose: "Privacy policy", version: "v3.1", at, given: true },
  { purpose: "Terms of use", version: "v2.4", at, given: true },
  { purpose: "Identity verification", version: "v1.2", at, given: true },
  { purpose: "Credit assessment", version: "v1.1", at, given: true },
  { purpose: "Data processing", version: "v1.3", at, given: true },
  { purpose: "Partner data sharing", version: "v1.0", at, given: partner },
  { purpose: "Marketing", version: "v1.0", at, given: marketing },
];

export const CUSTOMERS: AdminCustomer[] = [
  {
    id: "cus-001",
    customerId: "INS-204817",
    type: "Individual",
    name: "Adaeze Okafor",
    email: "demo@insuro.africa",
    phone: "+234 803 555 0142",
    kycStatus: "Approved",
    bvn: "22187340561",
    nin: "70341928815",
    dob: "1991-04-18",
    registeredAt: "2026-09-02T10:15:00.000Z",
    address: "14 Admiralty Way, Lekki Phase 1, Lagos",
    employment: {
      status: "Employed",
      employer: "Brightwave Media Ltd",
      occupation: "Product manager",
      income: "₦500,000 – ₦1,000,000 / month",
      expenses: "₦280,000 / month",
      sourceOfFunds: "Salary",
      bank: "Ardent MFB · 0123456789",
      obligations: "None declared",
    },
    duplicates: [],
    virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: "8024 117 365", status: "Active" },
    consents: consentSet("2026-09-02T10:50:00.000Z", true, true),
    notes: [{ by: "Emeka Obi", at: "2026-12-22T15:00:00.000Z", text: "Called about the Ironwood offer; customer will accept this week." }],
    timeline: [
      { title: "Loan offer recorded on CR-2026-1187", at: "2026-12-22T13:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Claim CLM-2026-0207 submitted", at: "2026-12-08T09:00:00.000Z", by: "Customer" },
      { title: "Business profile Okafor Logistics Ltd linked", at: "2026-10-08T09:00:00.000Z", by: "Customer" },
      { title: "Virtual account created", at: "2026-09-04T12:02:00.000Z", by: "System" },
      { title: "KYC approved", at: "2026-09-04T12:00:00.000Z", by: "Ngozi Eze" },
      { title: "KYC submitted", at: "2026-09-02T10:50:00.000Z", by: "Customer" },
      { title: "Registered (individual)", at: "2026-09-02T10:15:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-002",
    customerId: "INB-771203",
    type: "Business",
    name: "Okafor Logistics Ltd",
    email: "accounts@okaforlogistics.example",
    phone: "+234 1 555 0190",
    kycStatus: "Approved",
    bvn: "—",
    nin: "—",
    registeredAt: "2026-10-08T09:00:00.000Z",
    address: "Plot 7, Apapa–Oshodi Expressway, Lagos",
    business: {
      cac: "RC 1849302",
      businessType: "Limited company",
      industry: "Transport and logistics",
      incorporated: "2019-03-11",
      tin: "21948337-0001",
      nature: "Last-mile haulage for FMCG distributors",
      turnover: "₦96,000,000 / year",
      directors: [
        { name: "Adaeze Okafor", position: "Managing director", shareholding: "60%", bvn: "22187340561", nin: "70341928815", dob: "1991-04-18", phone: "+234 803 555 0142", address: "14 Admiralty Way, Lekki" },
        { name: "Chukwuma Okafor", position: "Director", shareholding: "40%", bvn: "22190012874", nin: "70388120044", dob: "1987-11-02", phone: "+234 802 555 0177", address: "3 Bourdillon Rd, Ikoyi" },
      ],
      representativeId: "cus-001",
    },
    duplicates: [],
    virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: "8024 903 118", status: "Active" },
    consents: consentSet("2026-10-08T09:30:00.000Z"),
    notes: [],
    timeline: [
      { title: "Documents requested on CR-2026-1201", at: "2026-12-21T10:15:00.000Z", by: "Ibrahim Musa" },
      { title: "Repayment overdue on FAC-LAG-0702", at: "2026-12-03T08:00:00.000Z", by: "System" },
      { title: "Virtual account created (business)", at: "2026-10-11T09:40:00.000Z", by: "System" },
      { title: "Business KYC approved", at: "2026-10-11T09:38:00.000Z", by: "Ngozi Eze" },
      { title: "Business onboarding submitted", at: "2026-10-08T09:30:00.000Z", by: "Adaeze Okafor" },
    ],
  },
  {
    id: "cus-003",
    customerId: "INS-318842",
    type: "Individual",
    name: "Babatunde Lawal",
    email: "tunde.lawal@mail.example",
    phone: "+234 806 555 0123",
    kycStatus: "Under review",
    bvn: "22231887450",
    nin: "70412233019",
    dob: "1988-02-09",
    registeredAt: "2026-12-20T11:00:00.000Z",
    address: "22 Allen Avenue, Ikeja, Lagos",
    employment: {
      status: "Self-employed",
      employer: "Lawal Prints",
      occupation: "Printer",
      income: "₦250,000 – ₦500,000 / month",
      expenses: "₦190,000 / month",
      sourceOfFunds: "Business income",
      bank: "Northgate Bank · 2210098765",
      obligations: "Equipment lease ₦40,000 / month",
    },
    duplicates: [{ field: "BVN", otherId: "cus-009" }, { field: "Phone", otherId: "cus-009" }],
    consents: consentSet("2026-12-21T09:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "Assigned to Ngozi Eze", at: "2026-12-21T10:00:00.000Z", by: "System" },
      { title: "Duplicate BVN and phone flagged", at: "2026-12-21T09:01:00.000Z", by: "System" },
      { title: "KYC submitted", at: "2026-12-21T09:00:00.000Z", by: "Customer" },
      { title: "Registered (individual)", at: "2026-12-20T11:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-004",
    customerId: "INS-320115",
    type: "Individual",
    name: "Chiamaka Obi",
    email: "chiamaka.obi@mail.example",
    phone: "+234 809 555 0161",
    kycStatus: "Submitted",
    bvn: "22255410982",
    nin: "70455012871",
    dob: "1995-07-23",
    registeredAt: "2026-12-26T14:00:00.000Z",
    address: "5 Aba Road, Port Harcourt, Rivers",
    employment: {
      status: "Employed",
      employer: "Delta Energy Services",
      occupation: "Process engineer",
      income: "₦1,000,000+ / month",
      expenses: "₦420,000 / month",
      sourceOfFunds: "Salary",
      bank: "Ardent MFB · 0099887766",
      obligations: "Car loan ₦120,000 / month",
    },
    duplicates: [],
    consents: consentSet("2026-12-27T08:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "KYC submitted", at: "2026-12-27T08:00:00.000Z", by: "Customer" },
      { title: "Registered (individual)", at: "2026-12-26T14:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-005",
    customerId: "INB-772940",
    type: "Business",
    name: "Greenfield Agro Ventures Ltd",
    email: "hello@greenfieldagro.example",
    phone: "+234 9 555 0133",
    kycStatus: "Under review",
    bvn: "—",
    nin: "—",
    registeredAt: "2026-12-15T10:00:00.000Z",
    address: "Km 12 Kubwa Expressway, Abuja",
    business: {
      cac: "RC 2011847",
      businessType: "Limited company",
      industry: "Agriculture",
      incorporated: "2021-06-01",
      tin: "23300981-0001",
      nature: "Poultry and feed processing",
      turnover: "₦210,000,000 / year",
      directors: [
        { name: "Ifeoma Chukwu", position: "Chief executive", shareholding: "50%", bvn: "22300918844", nin: "70501928374", dob: "1984-01-15", phone: "+234 803 555 0199", address: "Maitama, Abuja" },
        { name: "Sani Garba", position: "Director", shareholding: "30%", bvn: "22301877263", nin: "70509911234", dob: "1979-09-30", phone: "+234 805 555 0118", address: "Wuse 2, Abuja" },
        { name: "Grace Udo", position: "Director", shareholding: "20%", bvn: "22309917725", nin: "70512298831", dob: "1990-05-05", phone: "+234 807 555 0150", address: "Gwarinpa, Abuja" },
      ],
      representativeId: "cus-011",
    },
    duplicates: [],
    consents: consentSet("2026-12-16T09:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "Assigned to Ngozi Eze", at: "2026-12-16T10:00:00.000Z", by: "System" },
      { title: "Business onboarding submitted", at: "2026-12-16T09:00:00.000Z", by: "Ifeoma Chukwu" },
    ],
  },
  {
    id: "cus-006",
    customerId: "INS-301776",
    type: "Individual",
    name: "Musa Abdullahi",
    email: "musa.abdullahi@mail.example",
    phone: "+234 703 555 0102",
    kycStatus: "More information needed",
    bvn: "22277012943",
    nin: "70423319982",
    dob: "1990-12-01",
    registeredAt: "2026-11-30T09:00:00.000Z",
    address: "18 Zoo Road, Kano",
    employment: {
      status: "Employed",
      employer: "Kano State Ministry of Health",
      occupation: "Pharmacist",
      income: "₦250,000 – ₦500,000 / month",
      expenses: "₦150,000 / month",
      sourceOfFunds: "Salary",
      bank: "Northgate Bank · 4410023311",
      obligations: "None declared",
    },
    duplicates: [],
    consents: consentSet("2026-12-01T09:00:00.000Z", false),
    notes: [],
    timeline: [
      { title: "More information requested: clearer ID photo", at: "2026-12-03T11:00:00.000Z", by: "Ngozi Eze", note: "The ID photo is blurred. Please upload a clear photo of the front of your NIN slip." },
      { title: "KYC submitted", at: "2026-12-01T09:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-007",
    customerId: "INS-298003",
    type: "Individual",
    name: "Yetunde Adebayo",
    email: "yetunde.a@mail.example",
    phone: "+234 816 555 0174",
    kycStatus: "Rejected",
    bvn: "22219920018",
    nin: "70398811273",
    dob: "1999-03-14",
    registeredAt: "2026-11-10T09:00:00.000Z",
    address: "7 Ring Road, Ibadan, Oyo",
    employment: {
      status: "Student",
      employer: "—",
      occupation: "Student",
      income: "Below ₦100,000 / month",
      expenses: "₦60,000 / month",
      sourceOfFunds: "Family support",
      bank: "Ardent MFB · 0011223344",
      obligations: "None",
    },
    duplicates: [],
    consents: consentSet("2026-11-10T10:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "KYC rejected", at: "2026-11-12T10:00:00.000Z", by: "Ngozi Eze", note: "Date of birth on the ID does not match the BVN record." },
      { title: "KYC submitted", at: "2026-11-10T10:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-008",
    customerId: "INS-322090",
    type: "Individual",
    name: "Daniel Etim",
    email: "daniel.etim@mail.example",
    phone: "+234 802 555 0138",
    kycStatus: "Approved",
    bvn: "22266120934",
    nin: "70466629910",
    dob: "1986-08-19",
    registeredAt: "2026-12-22T09:00:00.000Z",
    address: "9 Calabar Road, Uyo, Akwa Ibom",
    employment: {
      status: "Employed",
      employer: "Coastal Shipping Co.",
      occupation: "Logistics officer",
      income: "₦250,000 – ₦500,000 / month",
      expenses: "₦170,000 / month",
      sourceOfFunds: "Salary",
      bank: "Ardent MFB · 0456789123",
      obligations: "None",
    },
    duplicates: [],
    virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: "—", status: "Pending" },
    consents: consentSet("2026-12-23T09:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "Virtual account creation failed (retrying)", at: "2026-12-28T09:05:00.000Z", by: "System" },
      { title: "KYC approved", at: "2026-12-28T09:00:00.000Z", by: "Ngozi Eze" },
      { title: "KYC submitted", at: "2026-12-23T09:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-009",
    customerId: "INS-322311",
    type: "Individual",
    name: "Bola Lawal",
    email: "bola.lawal@mail.example",
    phone: "+234 806 555 0123",
    kycStatus: "Submitted",
    bvn: "22231887450",
    nin: "70499102284",
    dob: "1988-02-09",
    registeredAt: "2026-12-27T19:00:00.000Z",
    address: "22 Allen Avenue, Ikeja, Lagos",
    employment: {
      status: "Self-employed",
      employer: "Lawal Prints",
      occupation: "Printer",
      income: "₦250,000 – ₦500,000 / month",
      expenses: "₦190,000 / month",
      sourceOfFunds: "Business income",
      bank: "Northgate Bank · 2210098765",
      obligations: "None declared",
    },
    duplicates: [{ field: "BVN", otherId: "cus-003" }, { field: "Phone", otherId: "cus-003" }],
    consents: consentSet("2026-12-28T08:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "Duplicate BVN and phone flagged", at: "2026-12-28T08:01:00.000Z", by: "System" },
      { title: "KYC submitted", at: "2026-12-28T08:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "cus-010",
    customerId: "INB-773118",
    type: "Business",
    name: "Kano Fresh Foods Ltd",
    email: "finance@kanofresh.example",
    phone: "+234 64 555 0101",
    kycStatus: "Approved",
    bvn: "—",
    nin: "—",
    registeredAt: "2026-12-10T09:00:00.000Z",
    address: "Sharada Industrial Estate, Kano",
    business: {
      cac: "RC 1702288",
      businessType: "Limited company",
      industry: "Food processing",
      incorporated: "2018-02-20",
      tin: "20019282-0001",
      nature: "Packaged fruit juice",
      turnover: "₦340,000,000 / year",
      directors: [
        { name: "Aminu Sule", position: "Managing director", shareholding: "100%", bvn: "22288812345", nin: "70477712345", dob: "1975-04-04", phone: "+234 803 555 0111", address: "Nassarawa GRA, Kano" },
      ],
      representativeId: "cus-012",
    },
    duplicates: [],
    virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: "—", status: "Pending" },
    consents: consentSet("2026-12-11T09:00:00.000Z"),
    notes: [],
    timeline: [
      { title: "Virtual account creation failed 3 times", at: "2026-12-27T09:00:00.000Z", by: "System" },
      { title: "Business KYC approved", at: "2026-12-26T15:00:00.000Z", by: "Ngozi Eze" },
    ],
  },
  {
    id: "cus-011",
    customerId: "INS-290551",
    type: "Individual",
    name: "Ifeoma Chukwu",
    email: "ifeoma@greenfieldagro.example",
    phone: "+234 803 555 0199",
    kycStatus: "Approved",
    bvn: "22300918844",
    nin: "70501928374",
    dob: "1984-01-15",
    registeredAt: "2026-10-30T09:00:00.000Z",
    address: "Maitama, Abuja",
    employment: {
      status: "Business owner",
      employer: "Greenfield Agro Ventures",
      occupation: "Chief executive",
      income: "₦1,000,000+ / month",
      expenses: "₦600,000 / month",
      sourceOfFunds: "Business income",
      bank: "Northgate Bank · 8812300912",
      obligations: "None declared",
    },
    duplicates: [],
    virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: "8024 290 551", status: "Active" },
    consents: consentSet("2026-10-30T10:00:00.000Z"),
    notes: [],
    timeline: [{ title: "KYC approved", at: "2026-11-01T10:00:00.000Z", by: "Ngozi Eze" }],
  },
  {
    id: "cus-012",
    customerId: "INS-323001",
    type: "Individual",
    name: "Aminu Sule",
    email: "aminu.sule@mail.example",
    phone: "+234 803 555 0111",
    kycStatus: "In progress",
    bvn: "22288812345",
    nin: "70477712345",
    dob: "1975-04-04",
    registeredAt: "2026-12-09T09:00:00.000Z",
    address: "Nassarawa GRA, Kano",
    duplicates: [],
    consents: [],
    notes: [],
    timeline: [{ title: "Registered (individual)", at: "2026-12-09T09:00:00.000Z", by: "Customer" }],
  },
];

export interface KycSubmission {
  id: string;
  customerRef: string;
  submittedAt: string;
  status: KycStatus;
  assignedTo: string | null;
  idType: string;
  idNumber: string;
  providerResult: null | {
    provider: string;
    checkedAt: string;
    bvn: "Match" | "No match";
    nin: "Match" | "No match";
    name: "Match" | "Partial" | "No match";
    dob: "Match" | "No match";
  };
  documents: { name: string; kind: string }[];
}

export const KYC_SUBMISSIONS: KycSubmission[] = [
  {
    id: "kyc-003",
    customerRef: "cus-003",
    submittedAt: "2026-12-21T09:00:00.000Z",
    status: "Under review",
    assignedTo: "Ngozi Eze",
    idType: "Driver's licence",
    idNumber: "LAG-88231-AA19",
    providerResult: { provider: "VerifyNG (sandbox)", checkedAt: "2026-12-21T09:01:00.000Z", bvn: "Match", nin: "Match", name: "Partial", dob: "Match" },
    documents: [
      { name: "Driver's licence (front).jpg", kind: "Government ID" },
      { name: "Driver's licence (back).jpg", kind: "Government ID" },
      { name: "Electricity bill Nov 2026.pdf", kind: "Proof of address" },
    ],
  },
  {
    id: "kyc-004",
    customerRef: "cus-004",
    submittedAt: "2026-12-27T08:00:00.000Z",
    status: "Submitted",
    assignedTo: null,
    idType: "International passport",
    idNumber: "A09918273",
    providerResult: null,
    documents: [
      { name: "Passport data page.jpg", kind: "Government ID" },
      { name: "Tenancy agreement.pdf", kind: "Proof of address" },
    ],
  },
  {
    id: "kyc-005",
    customerRef: "cus-005",
    submittedAt: "2026-12-16T09:00:00.000Z",
    status: "Under review",
    assignedTo: "Ngozi Eze",
    idType: "CAC registration",
    idNumber: "RC 2011847",
    providerResult: null,
    documents: [
      { name: "CAC certificate.pdf", kind: "CAC certificate" },
      { name: "CAC status report.pdf", kind: "CAC status report" },
      { name: "Office lease.pdf", kind: "Proof of address" },
      { name: "Directors' IDs.zip", kind: "Director IDs" },
    ],
  },
  {
    id: "kyc-006",
    customerRef: "cus-006",
    submittedAt: "2026-12-01T09:00:00.000Z",
    status: "More information needed",
    assignedTo: "Ngozi Eze",
    idType: "NIN slip",
    idNumber: "70423319982",
    providerResult: null,
    documents: [{ name: "NIN slip (blurred).jpg", kind: "Government ID" }],
  },
  {
    id: "kyc-009",
    customerRef: "cus-009",
    submittedAt: "2026-12-28T08:00:00.000Z",
    status: "Submitted",
    assignedTo: null,
    idType: "Voter's card",
    idNumber: "90F5B7718829",
    providerResult: { provider: "VerifyNG (sandbox)", checkedAt: "2026-12-28T08:01:00.000Z", bvn: "Match", nin: "No match", name: "Partial", dob: "Match" },
    documents: [
      { name: "Voter's card.jpg", kind: "Government ID" },
      { name: "Bank letter.pdf", kind: "Proof of address" },
    ],
  },
  {
    id: "kyc-007",
    customerRef: "cus-007",
    submittedAt: "2026-11-10T10:00:00.000Z",
    status: "Rejected",
    assignedTo: "Ngozi Eze",
    idType: "NIN slip",
    idNumber: "70398811273",
    providerResult: { provider: "VerifyNG (sandbox)", checkedAt: "2026-11-10T10:01:00.000Z", bvn: "Match", nin: "Match", name: "Match", dob: "No match" },
    documents: [{ name: "NIN slip.jpg", kind: "Government ID" }],
  },
  {
    id: "kyc-008",
    customerRef: "cus-008",
    submittedAt: "2026-12-23T09:00:00.000Z",
    status: "Approved",
    assignedTo: "Ngozi Eze",
    idType: "Driver's licence",
    idNumber: "AKW-20019-BB02",
    providerResult: { provider: "VerifyNG (sandbox)", checkedAt: "2026-12-23T09:01:00.000Z", bvn: "Match", nin: "Match", name: "Match", dob: "Match" },
    documents: [{ name: "Driver's licence.jpg", kind: "Government ID" }, { name: "Water bill.pdf", kind: "Proof of address" }],
  },
];

/* ════════════════════ Credit ════════════════════ */

export interface AdminLenderSubmission {
  lenderId: string;
  sentAt: string;
  sentBy: string;
  sharedItems: string[];
  status: "Submitted to partner" | "Partner review" | "Offer available" | "Declined" | "More information needed";
  feedback?: string;
}

export interface AdminOffer {
  lenderId: string;
  amount: number;
  interestRate: string;
  fees: number;
  tenorMonths: number;
  schedule: string;
  conditions: string[];
  validUntil: string;
  recordedBy: string;
  acceptedAt?: string;
}

export interface AdminApplication {
  id: string;
  reference: string;
  customerRef: string;
  customerName: string;
  customerType: "Individual" | "Business";
  product: "Personal loan" | "Business loan";
  amount: number;
  purpose: string;
  tenorMonths: number;
  status: CreditStatus;
  submittedAt: string;
  assignedTo: string | null;
  partnerConsent: boolean;
  formData: { label: string; value: string }[];
  documents: { name: string; status: "Received" | "Requested" | "Missing"; note?: string }[];
  internalNotes: { by: string; at: string; text: string }[];
  recommendation?: { value: "Approve for routing" | "More information" | "Decline"; by: string; at: string; confirmedBy?: string };
  submissions: AdminLenderSubmission[];
  offer?: AdminOffer;
  conditions: { name: string; cleared: boolean }[];
  disbursement?: { amount: number; recordedBy: string; recordedAt: string; approvedBy?: string; approvedAt?: string };
  timeline: TimelineEvent[];
}

export const ADMIN_APPLICATIONS: AdminApplication[] = [
  {
    id: "app-1201",
    reference: "CR-2026-1201",
    customerRef: "cus-002",
    customerName: "Okafor Logistics Ltd",
    customerType: "Business",
    product: "Business loan",
    amount: 6500000,
    purpose: "Purchase of two delivery vans",
    tenorMonths: 18,
    status: "Documents requested",
    submittedAt: "2026-12-18T16:40:00.000Z",
    assignedTo: "Ibrahim Musa",
    partnerConsent: true,
    formData: [
      { label: "Turnover", value: "₦96,000,000 / year" },
      { label: "Monthly revenue", value: "₦8,000,000" },
      { label: "Monthly expenses", value: "₦5,900,000" },
      { label: "Existing liabilities", value: "FAC-LAG-0702 · ₦1,290,000 outstanding (overdue)" },
      { label: "Collateral", value: "The two vans (hire purchase)" },
      { label: "Repayment source", value: "Haulage contract receivables" },
    ],
    documents: [
      { name: "12 months business bank statement", status: "Received" },
      { name: "Management accounts (2026)", status: "Received" },
      { name: "Proforma invoice for vans", status: "Received" },
      { name: "Signed contract with main client", status: "Requested", note: "Requested 21 Dec 2026" },
      { name: "Tax clearance certificate", status: "Missing" },
    ],
    internalNotes: [
      { by: "Ibrahim Musa", at: "2026-12-19T11:00:00.000Z", text: "Strong revenue but existing Lagoon facility is overdue by 27 days. Need contract to evidence repayment source." },
    ],
    submissions: [],
    conditions: [],
    timeline: [
      { title: "Documents requested: signed client contract", at: "2026-12-21T10:15:00.000Z", by: "Ibrahim Musa" },
      { title: "Assigned to Ibrahim Musa", at: "2026-12-19T09:00:00.000Z", by: "Funmi Adeyemi" },
      { title: "Application submitted", at: "2026-12-18T16:40:00.000Z", by: "Adaeze Okafor (for Okafor Logistics Ltd)" },
    ],
  },
  {
    id: "app-1187",
    reference: "CR-2026-1187",
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    customerType: "Individual",
    product: "Personal loan",
    amount: 450000,
    purpose: "Equipment for side business",
    tenorMonths: 4,
    status: "Awaiting acceptance",
    submittedAt: "2026-12-12T09:12:00.000Z",
    assignedTo: "Ibrahim Musa",
    partnerConsent: true,
    formData: [
      { label: "Monthly income", value: "₦650,000" },
      { label: "Employment status", value: "Employed" },
      { label: "Employer", value: "Brightwave Media Ltd" },
      { label: "Existing monthly debts", value: "₦151,250 (FAC-MER-0881)" },
    ],
    documents: [
      { name: "6 months bank statement", status: "Received" },
      { name: "Payslip (last 3 months)", status: "Received" },
    ],
    internalNotes: [{ by: "Ibrahim Musa", at: "2026-12-14T10:00:00.000Z", text: "Debt-to-income 44% after new loan. Within Ironwood's appetite." }],
    recommendation: { value: "Approve for routing", by: "Ibrahim Musa", at: "2026-12-14T10:05:00.000Z" },
    submissions: [
      { lenderId: "lnd-ironwood", sentAt: "2026-12-16T10:00:00.000Z", sentBy: "Ibrahim Musa", sharedItems: ["Application form", "Bank statement", "KYC summary"], status: "Offer available", feedback: "Approved at 4% monthly." },
    ],
    offer: {
      lenderId: "lnd-ironwood",
      amount: 450000,
      interestRate: "4.0% monthly",
      fees: 9000,
      tenorMonths: 4,
      schedule: "4 monthly payments of ₦132,750",
      conditions: [],
      validUntil: "2027-01-05T23:59:00.000Z",
      recordedBy: "Ibrahim Musa",
    },
    conditions: [],
    timeline: [
      { title: "Offer recorded: ₦450,000 over 4 months", at: "2026-12-22T13:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Submitted to Ironwood Credit", at: "2026-12-16T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Recommendation: approve for routing", at: "2026-12-14T10:05:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-12-12T09:12:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "app-1176",
    reference: "CR-2026-1176",
    customerRef: "cus-011",
    customerName: "Ifeoma Chukwu",
    customerType: "Individual",
    product: "Personal loan",
    amount: 1200000,
    purpose: "Home renovation",
    tenorMonths: 9,
    status: "Ready for disbursement",
    submittedAt: "2026-12-02T09:00:00.000Z",
    assignedTo: "Ibrahim Musa",
    partnerConsent: true,
    formData: [
      { label: "Monthly income", value: "₦1,400,000" },
      { label: "Employment status", value: "Business owner" },
      { label: "Existing monthly debts", value: "None" },
    ],
    documents: [
      { name: "6 months bank statement", status: "Received" },
      { name: "Proof of income", status: "Received" },
    ],
    internalNotes: [],
    recommendation: { value: "Approve for routing", by: "Ibrahim Musa", at: "2026-12-03T10:00:00.000Z" },
    submissions: [
      { lenderId: "lnd-meridian", sentAt: "2026-12-04T10:00:00.000Z", sentBy: "Ibrahim Musa", sharedItems: ["Application form", "Bank statement", "Proof of income", "KYC summary"], status: "Offer available" },
    ],
    offer: {
      lenderId: "lnd-meridian",
      amount: 1200000,
      interestRate: "3.2% monthly",
      fees: 24000,
      tenorMonths: 9,
      schedule: "9 monthly payments of ₦171,733",
      conditions: ["Post-dated direct debit mandate"],
      validUntil: "2026-12-31T23:59:00.000Z",
      recordedBy: "Ibrahim Musa",
      acceptedAt: "2026-12-20T09:00:00.000Z",
    },
    conditions: [{ name: "Post-dated direct debit mandate", cleared: true }],
    disbursement: { amount: 1200000, recordedBy: "Ibrahim Musa", recordedAt: "2026-12-27T10:00:00.000Z" },
    timeline: [
      { title: "Disbursement recorded · awaiting approval", at: "2026-12-27T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Lender confirmed funds ready", at: "2026-12-26T15:00:00.000Z", by: "Meridian Microfinance Bank" },
      { title: "Condition cleared: direct debit mandate", at: "2026-12-23T12:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Offer accepted with OTP", at: "2026-12-20T09:00:00.000Z", by: "Customer" },
      { title: "Offer recorded", at: "2026-12-18T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Submitted to Meridian Microfinance Bank", at: "2026-12-04T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-12-02T09:00:00.000Z", by: "Customer" },
    ],
  },
  {
    id: "app-1220",
    reference: "CR-2026-1220",
    customerRef: "cus-010",
    customerName: "Kano Fresh Foods Ltd",
    customerType: "Business",
    product: "Business loan",
    amount: 12000000,
    purpose: "Working capital for harvest season",
    tenorMonths: 12,
    status: "Under review",
    submittedAt: "2026-12-27T11:00:00.000Z",
    assignedTo: "Ibrahim Musa",
    partnerConsent: true,
    formData: [
      { label: "Turnover", value: "₦340,000,000 / year" },
      { label: "Monthly revenue", value: "₦28,000,000" },
      { label: "Monthly expenses", value: "₦22,500,000" },
      { label: "Existing liabilities", value: "None" },
      { label: "Collateral", value: "Domiciliation of distributor receivables" },
      { label: "Repayment source", value: "Distributor payments" },
    ],
    documents: [
      { name: "12 months business bank statement", status: "Received" },
      { name: "Audited financials (2025)", status: "Received" },
      { name: "Purchase orders", status: "Received" },
      { name: "Tax documents", status: "Received" },
    ],
    internalNotes: [],
    submissions: [],
    conditions: [],
    timeline: [
      { title: "Assigned to Ibrahim Musa", at: "2026-12-28T09:00:00.000Z", by: "Funmi Adeyemi" },
      { title: "Application submitted", at: "2026-12-27T11:00:00.000Z", by: "Aminu Sule (for Kano Fresh Foods Ltd)" },
    ],
  },
  {
    id: "app-1190",
    reference: "CR-2026-1190",
    customerRef: "cus-006",
    customerName: "Musa Abdullahi",
    customerType: "Individual",
    product: "Personal loan",
    amount: 300000,
    purpose: "Medical expenses",
    tenorMonths: 3,
    status: "KYC pending",
    submittedAt: "2026-12-14T09:00:00.000Z",
    assignedTo: null,
    partnerConsent: false,
    formData: [
      { label: "Monthly income", value: "₦380,000" },
      { label: "Employment status", value: "Employed" },
      { label: "Existing monthly debts", value: "None" },
    ],
    documents: [{ name: "3 months bank statement", status: "Received" }],
    internalNotes: [],
    submissions: [],
    conditions: [],
    timeline: [{ title: "Application submitted (KYC still pending)", at: "2026-12-14T09:00:00.000Z", by: "Customer" }],
  },
  {
    id: "app-1231",
    reference: "CR-2026-1231",
    customerRef: "cus-008",
    customerName: "Daniel Etim",
    customerType: "Individual",
    product: "Personal loan",
    amount: 600000,
    purpose: "Vehicle repairs",
    tenorMonths: 6,
    status: "Submitted",
    submittedAt: "2026-12-29T07:30:00.000Z",
    assignedTo: null,
    partnerConsent: true,
    formData: [
      { label: "Monthly income", value: "₦420,000" },
      { label: "Employment status", value: "Employed" },
      { label: "Employer", value: "Coastal Shipping Co." },
      { label: "Existing monthly debts", value: "None" },
    ],
    documents: [
      { name: "6 months bank statement", status: "Received" },
      { name: "Payslip (last 3 months)", status: "Received" },
    ],
    internalNotes: [],
    submissions: [],
    conditions: [],
    timeline: [{ title: "Application submitted", at: "2026-12-29T07:30:00.000Z", by: "Customer" }],
  },
  {
    id: "app-1042",
    reference: "CR-2026-1042",
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    customerType: "Individual",
    product: "Personal loan",
    amount: 800000,
    purpose: "Rent renewal",
    tenorMonths: 6,
    status: "Disbursed",
    submittedAt: "2026-09-10T08:30:00.000Z",
    assignedTo: "Ibrahim Musa",
    partnerConsent: true,
    formData: [
      { label: "Monthly income", value: "₦650,000" },
      { label: "Employment status", value: "Employed" },
    ],
    documents: [
      { name: "6 months bank statement", status: "Received" },
      { name: "Payslip (last 3 months)", status: "Received" },
      { name: "Tenancy agreement", status: "Received" },
    ],
    internalNotes: [],
    recommendation: { value: "Approve for routing", by: "Ibrahim Musa", at: "2026-09-11T12:00:00.000Z" },
    submissions: [
      { lenderId: "lnd-meridian", sentAt: "2026-09-12T10:00:00.000Z", sentBy: "Ibrahim Musa", sharedItems: ["Application form", "Bank statement", "Payslips", "KYC summary"], status: "Offer available" },
      { lenderId: "lnd-ironwood", sentAt: "2026-09-12T10:05:00.000Z", sentBy: "Ibrahim Musa", sharedItems: ["Application form", "Bank statement", "KYC summary"], status: "Declined", feedback: "Amount above our limit for this income band." },
    ],
    offer: {
      lenderId: "lnd-meridian",
      amount: 750000,
      interestRate: "3.5% monthly",
      fees: 15000,
      tenorMonths: 6,
      schedule: "6 monthly payments of ₦151,250",
      conditions: ["Salary domiciliation letter from employer"],
      validUntil: "2026-09-25T23:59:00.000Z",
      recordedBy: "Ibrahim Musa",
      acceptedAt: "2026-09-16T14:22:00.000Z",
    },
    conditions: [{ name: "Salary domiciliation letter from employer", cleared: true }],
    disbursement: { amount: 750000, recordedBy: "Ibrahim Musa", recordedAt: "2026-09-19T10:00:00.000Z", approvedBy: "Funmi Adeyemi", approvedAt: "2026-09-19T11:00:00.000Z" },
    timeline: [
      { title: "Disbursement approved", at: "2026-09-19T11:00:00.000Z", by: "Funmi Adeyemi" },
      { title: "Disbursement recorded", at: "2026-09-19T10:00:00.000Z", by: "Ibrahim Musa" },
      { title: "Offer accepted with OTP", at: "2026-09-16T14:22:00.000Z", by: "Customer" },
      { title: "Submitted to 2 lenders", at: "2026-09-12T10:05:00.000Z", by: "Ibrahim Musa" },
      { title: "Application submitted", at: "2026-09-10T08:30:00.000Z", by: "Customer" },
    ],
  },
];

/* ════════════════════ Insurance ════════════════════ */

export interface AdminQuoteRequest {
  id: string;
  reference: string;
  customerRef: string;
  customerName: string;
  productId: string;
  coverType: string;
  status: "Quotation requested" | "Quotation available" | "Awaiting payment" | "Payment processing" | "Expired";
  createdAt: string;
  vehicle: { make: string; model: string; year: number; registration: string; value: number; use: string };
  owner: string;
  documents: string[];
  sentTo: { insurerId: string; route: "Email" | "Portal"; sentAt: string; sentBy: string }[];
  quotes: Quote[];
}

const qr = (id: string) => QUOTE_REQUESTS.find((q) => q.id === id)!;

export const ADMIN_QUOTE_REQUESTS: AdminQuoteRequest[] = [
  {
    ...qr("qr-560"),
    customerRef: "cus-002",
    customerName: "Okafor Logistics Ltd",
    owner: "Okafor Logistics Ltd",
    documents: ["Vehicle licence.pdf", "Proof of ownership.pdf", "Photos of van (4).zip"],
    sentTo: [],
  },
  {
    ...qr("qr-551"),
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    owner: "Adaeze Okafor",
    documents: ["Vehicle licence.pdf", "Photos of car.zip"],
    sentTo: [
      { insurerId: "ins-harbour", route: "Portal", sentAt: "2026-12-20T12:00:00.000Z", sentBy: "Chidi Nwosu" },
      { insurerId: "ins-sahel", route: "Email", sentAt: "2026-12-20T12:10:00.000Z", sentBy: "Chidi Nwosu" },
    ],
  },
  {
    id: "qr-563",
    reference: "QT-2026-0563",
    customerRef: "cus-011",
    customerName: "Ifeoma Chukwu",
    productId: "motor-tpft-sahel",
    coverType: "Third party, fire & theft",
    status: "Quotation requested",
    createdAt: "2026-12-28T10:00:00.000Z",
    vehicle: { make: "Lexus", model: "RX 350", year: 2020, registration: "ABJ 772 MT", value: 32000000, use: "Private" },
    owner: "Ifeoma Chukwu",
    documents: ["Vehicle licence.pdf"],
    sentTo: [{ insurerId: "ins-sahel", route: "Email", sentAt: "2026-12-28T14:00:00.000Z", sentBy: "Chidi Nwosu" }],
    quotes: [],
  },
];

export interface AdminPolicy extends Policy {
  customerRef: string;
  customerName: string;
  remittance?: { amount: number; date: string; reference: string; by: string };
  insurerConfirmation?: { at: string; reference: string; by: string };
  /** Reminder intervals: date sent, or null if not yet due/sent */
  reminders: { days: number; sentAt: string | null }[];
}

const pol = (id: string) => POLICIES.find((p) => p.id === id)!;

export const ADMIN_POLICIES: AdminPolicy[] = [
  {
    ...pol("pol-3412"),
    customerRef: "cus-002",
    customerName: "Okafor Logistics Ltd",
    remittance: { amount: 980000, date: "2026-12-28T10:00:00.000Z", reference: "RMT-HBL-2212", by: "Segun Afolabi" },
    reminders: [],
  },
  {
    ...pol("pol-3301"),
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    remittance: { amount: 410000, date: "2026-01-19T10:00:00.000Z", reference: "RMT-HBL-0119", by: "Segun Afolabi" },
    insurerConfirmation: { at: "2026-01-20T16:00:00.000Z", reference: "HBL-CNF-33010", by: "Chidi Nwosu" },
    reminders: [
      { days: 30, sentAt: "2026-12-20T06:00:00.000Z" },
      { days: 14, sentAt: null },
      { days: 7, sentAt: null },
    ],
  },
  {
    ...pol("pol-3388"),
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    remittance: { amount: 15000, date: "2026-06-01T15:00:00.000Z", reference: "RMT-SGI-0601", by: "Segun Afolabi" },
    insurerConfirmation: { at: "2026-06-02T12:00:00.000Z", reference: "SGI-CNF-11882", by: "Chidi Nwosu" },
    reminders: [],
  },
  {
    ...pol("pol-2950"),
    customerRef: "cus-002",
    customerName: "Okafor Logistics Ltd",
    remittance: { amount: 180000, date: "2025-11-14T15:00:00.000Z", reference: "RMT-SGI-1114", by: "Segun Afolabi" },
    insurerConfirmation: { at: "2025-11-15T12:00:00.000Z", reference: "SGI-CNF-09910", by: "Chidi Nwosu" },
    reminders: [
      { days: 30, sentAt: "2026-10-15T06:00:00.000Z" },
      { days: 14, sentAt: "2026-10-31T06:00:00.000Z" },
      { days: 7, sentAt: "2026-11-07T06:00:00.000Z" },
    ],
  },
  {
    id: "pol-3290",
    policyNumber: "HBL/MTR/2026/003290",
    profile: "individual",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    premiumPaid: 620000,
    startDate: "2026-01-08T00:00:00.000Z",
    endDate: "2027-01-07T23:59:00.000Z",
    status: "Renewal due",
    vehicle: "Toyota Camry 2020 · ABJ 118 KL",
    coverage: ["Own damage from accidents, fire and theft", "Third-party liability"],
    documents: [{ name: "Policy schedule.pdf", uploadedAt: "2026-01-09T10:00:00.000Z" }],
    payments: [{ date: "2026-01-06T09:00:00.000Z", amount: 620000, ref: "TXN-76550" }],
    claimIds: [],
    timeline: [{ title: "Renewal due in 9 days", at: "2026-12-29T06:00:00.000Z", by: "System" }],
    customerRef: "cus-011",
    customerName: "Ifeoma Chukwu",
    remittance: { amount: 620000, date: "2026-01-07T10:00:00.000Z", reference: "RMT-HBL-0107", by: "Segun Afolabi" },
    insurerConfirmation: { at: "2026-01-08T11:00:00.000Z", reference: "HBL-CNF-32900", by: "Chidi Nwosu" },
    reminders: [
      { days: 30, sentAt: "2026-12-08T06:00:00.000Z" },
      { days: 14, sentAt: "2026-12-24T06:00:00.000Z" },
      { days: 7, sentAt: null },
    ],
  },
];

export interface AdminClaim extends Claim {
  customerRef: string;
  customerName: string;
  insurerId: string;
  productId: string;
  assignedTo: string;
  stageSince: string;
  lastInsurerUpdate: string | null;
  sentToInsurer?: { route: "Email" | "Portal"; at: string; by: string };
}

const clm = (id: string) => CLAIMS.find((c) => c.id === id)!;

export const ADMIN_CLAIMS: AdminClaim[] = [
  {
    ...clm("clm-207"),
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    insurerId: "ins-sahel",
    productId: "motor-third-party-sahel",
    assignedTo: "Halima Bello",
    stageSince: "2026-12-15T10:00:00.000Z",
    lastInsurerUpdate: "2026-12-15T10:00:00.000Z",
    sentToInsurer: { route: "Email", at: "2026-12-11T12:00:00.000Z", by: "Halima Bello" },
  },
  {
    ...clm("clm-171"),
    customerRef: "cus-001",
    customerName: "Adaeze Okafor",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    assignedTo: "Halima Bello",
    stageSince: "2026-09-22T10:00:00.000Z",
    lastInsurerUpdate: "2026-09-12T10:00:00.000Z",
    sentToInsurer: { route: "Portal", at: "2026-08-18T10:00:00.000Z", by: "Halima Bello" },
  },
  {
    id: "clm-219",
    reference: "CLM-2026-0219",
    profile: "individual",
    policyId: "pol-3290",
    category: "Theft of vehicle parts",
    incidentDate: "2026-12-24T02:00:00.000Z",
    location: "Wuse 2, Abuja",
    description: "Side mirrors and headlamps stolen overnight from parked car.",
    amount: 410000,
    status: "Under Insuro review",
    createdAt: "2026-12-26T09:00:00.000Z",
    contact: "Halima Bello · Claims officer",
    outstandingDocs: ["Police report"],
    documents: ["Claim form.pdf", "Photos.zip", "Repair estimate.pdf"],
    timeline: [{ title: "Claim submitted", at: "2026-12-26T09:00:00.000Z", by: "Customer" }],
    customerRef: "cus-011",
    customerName: "Ifeoma Chukwu",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    assignedTo: "Halima Bello",
    stageSince: "2026-12-26T09:00:00.000Z",
    lastInsurerUpdate: null,
  },
  {
    id: "clm-188",
    reference: "CLM-2026-0188",
    profile: "business",
    policyId: "pol-3412",
    category: "Own damage (accident)",
    incidentDate: "2026-11-20T15:00:00.000Z",
    location: "Lagos–Ibadan Expressway",
    description: "Van collided with a road divider during a delivery run; front bumper and radiator damaged.",
    amount: 1850000,
    status: "Submitted to insurer",
    createdAt: "2026-11-21T09:00:00.000Z",
    contact: "Halima Bello · Claims officer",
    outstandingDocs: [],
    documents: ["Claim form.pdf", "Photos.zip", "Repair estimate.pdf", "Police report.pdf", "Driver's licence.jpg"],
    timeline: [
      { title: "Submitted to insurer via portal", at: "2026-11-25T10:00:00.000Z", by: "Halima Bello" },
      { title: "Claim submitted", at: "2026-11-21T09:00:00.000Z", by: "Adaeze Okafor (for Okafor Logistics Ltd)" },
    ],
    customerRef: "cus-002",
    customerName: "Okafor Logistics Ltd",
    insurerId: "ins-harbour",
    productId: "motor-comprehensive-harbour",
    assignedTo: "Halima Bello",
    stageSince: "2026-11-25T10:00:00.000Z",
    lastInsurerUpdate: null,
    sentToInsurer: { route: "Portal", at: "2026-11-25T10:00:00.000Z", by: "Halima Bello" },
  },
];

/* ════════════════════ Virtual accounts ════════════════════ */

export interface AdminVirtualAccount {
  id: string;
  customerRef: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  type: "Individual" | "Business";
  providerRef: string;
  createdAt: string;
  status: "Pending" | "Active" | "Suspended" | "Closed";
}

export const VIRTUAL_ACCOUNTS: AdminVirtualAccount[] = [
  { id: "va-1", customerRef: "cus-001", bankName: "Ardent Microfinance Bank", accountNumber: "8024 117 365", accountName: "Insuro / Adaeze Okafor", type: "Individual", providerRef: "PR-VA-55120931", createdAt: "2026-09-04T12:02:00.000Z", status: "Active" },
  { id: "va-2", customerRef: "cus-002", bankName: "Ardent Microfinance Bank", accountNumber: "8024 903 118", accountName: "Insuro / Okafor Logistics Ltd", type: "Business", providerRef: "PR-VA-55188420", createdAt: "2026-10-11T09:40:00.000Z", status: "Active" },
  { id: "va-3", customerRef: "cus-011", bankName: "Ardent Microfinance Bank", accountNumber: "8024 290 551", accountName: "Insuro / Ifeoma Chukwu", type: "Individual", providerRef: "PR-VA-55002211", createdAt: "2026-11-01T10:02:00.000Z", status: "Active" },
  { id: "va-4", customerRef: "cus-007", bankName: "Ardent Microfinance Bank", accountNumber: "8024 298 003", accountName: "Insuro / Yetunde Adebayo", type: "Individual", providerRef: "PR-VA-54910087", createdAt: "2026-08-02T10:00:00.000Z", status: "Closed" },
];

export interface FailedAccountCreation {
  id: string;
  customerRef: string;
  requestedAt: string;
  retries: number;
  lastError: string;
  lastTriedAt: string;
}

export const FAILED_ACCOUNTS: FailedAccountCreation[] = [
  { id: "fva-1", customerRef: "cus-008", requestedAt: "2026-12-28T09:00:00.000Z", retries: 1, lastError: "Provider timeout (504) after 30s", lastTriedAt: "2026-12-28T09:05:00.000Z" },
  { id: "fva-2", customerRef: "cus-010", requestedAt: "2026-12-26T15:00:00.000Z", retries: 3, lastError: "Name mismatch: CAC name differs from provider's business registry", lastTriedAt: "2026-12-27T09:00:00.000Z" },
];

/* ════════════════════ Finance ════════════════════ */

export interface AdminPayment {
  id: string;
  reference: string;
  customerRef: string | null;
  customerName: string;
  type: "Loan repayment" | "Premium" | "Other";
  amount: number;
  date: string;
  sender: string;
  providerRef: string;
  status: TxnStatus;
  allocatedTo?: string;
  exceptionReason?: string;
}

export const PAYMENTS: AdminPayment[] = [
  { id: "p-01", reference: "TXN-91240", customerRef: "cus-008", customerName: "Daniel Etim", type: "Other", amount: 600000, date: "2026-12-29T07:10:00.000Z", sender: "DANIEL ETIM · Northgate Bank", providerRef: "PR-TRF-9921901", status: "Unmatched" },
  { id: "p-02", reference: "TXN-91231", customerRef: "cus-002", customerName: "Okafor Logistics Ltd", type: "Other", amount: 215000, date: "2026-12-28T16:20:00.000Z", sender: "OKAFOR LOGISTICS LTD · Ardent MFB", providerRef: "PR-TRF-9921422", status: "Unmatched" },
  { id: "p-03", reference: "TXN-91207", customerRef: "cus-002", customerName: "Okafor Logistics Ltd", type: "Premium", amount: 980000, date: "2026-12-27T14:05:00.000Z", sender: "OKAFOR LOGISTICS LTD · Ardent MFB", providerRef: "PR-TRF-9920713", status: "Reconciled", allocatedTo: "Policy pol-3412" },
  { id: "p-04", reference: "TXN-91188", customerRef: "cus-011", customerName: "Ifeoma Chukwu", type: "Premium", amount: 620000, date: "2026-12-26T11:00:00.000Z", sender: "IFEOMA CHUKWU · Northgate Bank", providerRef: "PR-TRF-9919980", status: "Exception", allocatedTo: "QT-2026-0563", exceptionReason: "Amount doesn't match any quote (no quote issued yet)" },
  { id: "p-05", reference: "TXN-91150", customerRef: "cus-001", customerName: "Adaeze Okafor", type: "Loan repayment", amount: 151250, date: "2026-12-20T12:31:00.000Z", sender: "ADAEZE OKAFOR · Ardent MFB", providerRef: "PR-TRF-9918840", status: "Reconciled", allocatedTo: "FAC-MER-0881" },
  { id: "p-06", reference: "TXN-91122", customerRef: "cus-011", customerName: "Ifeoma Chukwu", type: "Loan repayment", amount: 171733, date: "2026-12-18T10:00:00.000Z", sender: "IFEOMA CHUKWU · Northgate Bank", providerRef: "PR-TRF-9917001", status: "Matched", allocatedTo: "FAC-MER-0911" },
  { id: "p-07", reference: "TXN-91098", customerRef: "cus-001", customerName: "Adaeze Okafor", type: "Other", amount: 20000, date: "2026-12-14T09:10:00.000Z", sender: "ADAEZE OKAFOR · Ardent MFB", providerRef: "PR-TRF-9915002", status: "Unmatched" },
  { id: "p-08", reference: "TXN-91060", customerRef: "cus-002", customerName: "Okafor Logistics Ltd", type: "Loan repayment", amount: 430000, date: "2026-12-12T10:00:00.000Z", sender: "OKAFOR LOGISTICS LTD · Ardent MFB", providerRef: "PR-TRF-9913340", status: "Exception", allocatedTo: "FAC-LAG-0702", exceptionReason: "Provider settlement report missing this reference" },
  { id: "p-09", reference: "TXN-91010", customerRef: "cus-011", customerName: "Ifeoma Chukwu", type: "Premium", amount: 45000, date: "2026-12-10T10:00:00.000Z", sender: "IFEOMA CHUKWU · Northgate Bank", providerRef: "PR-TRF-9911102", status: "Reconciled", allocatedTo: "Policy pol-3290 (endorsement)" },
  { id: "p-10", reference: "TXN-90870", customerRef: "cus-002", customerName: "Okafor Logistics Ltd", type: "Loan repayment", amount: 430000, date: "2026-11-02T10:00:00.000Z", sender: "OKAFOR LOGISTICS LTD · Ardent MFB", providerRef: "PR-TRF-9890111", status: "Reconciled", allocatedTo: "FAC-LAG-0702" },
  { id: "p-11", reference: "TXN-90411", customerRef: null, customerName: "Unknown sender", type: "Other", amount: 75000, date: "2026-12-22T13:40:00.000Z", sender: "J. ADEYINKA · Northgate Bank", providerRef: "PR-TRF-9919120", status: "Unmatched" },
];

export interface RefundRequest {
  id: string;
  paymentRef: string;
  customerName: string;
  amount: number;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: "Pending approval" | "Approved" | "Rejected";
  approvedBy?: string;
  reversalRef?: string;
}

export const REFUND_REQUESTS: RefundRequest[] = [
  { id: "rf-1", paymentRef: "TXN-90411", customerName: "Unknown sender", amount: 75000, reason: "Sender is not an Insuro customer; return to source account.", requestedBy: "stf-07", requestedAt: "2026-12-23T10:00:00.000Z", status: "Pending approval" },
  { id: "rf-2", paymentRef: "TXN-90398", customerName: "Adaeze Okafor", amount: 5000, reason: "Overpayment on repayment 1 of FAC-MER-0881", requestedBy: "stf-07", requestedAt: "2026-10-21T10:00:00.000Z", status: "Approved", approvedBy: "stf-08", reversalRef: "TXN-90412" },
];

export interface DisbursementApproval {
  id: string;
  applicationId: string;
  reference: string;
  customerName: string;
  lenderId: string;
  amount: number;
  requestedBy: string;
  requestedAt: string;
  status: "Pending approval" | "Approved" | "Rejected";
  approvedBy?: string;
}

export const DISBURSEMENT_APPROVALS: DisbursementApproval[] = [
  { id: "dsb-1", applicationId: "app-1176", reference: "CR-2026-1176", customerName: "Ifeoma Chukwu", lenderId: "lnd-meridian", amount: 1200000, requestedBy: "stf-03", requestedAt: "2026-12-27T10:00:00.000Z", status: "Pending approval" },
  { id: "dsb-0", applicationId: "app-1042", reference: "CR-2026-1042", customerName: "Adaeze Okafor", lenderId: "lnd-meridian", amount: 750000, requestedBy: "stf-03", requestedAt: "2026-09-19T10:00:00.000Z", status: "Approved", approvedBy: "stf-04" },
];

export interface PendingAllocation {
  id: string;
  paymentRef: string;
  amount: number;
  target: string;
  requestedBy: string;
  requestedAt: string;
  status: "Pending approval" | "Approved";
}

export const PENDING_ALLOCATIONS: PendingAllocation[] = [
  { id: "al-1", paymentRef: "TXN-91240", amount: 600000, target: "CR-2026-1231 (no facility yet) → hold", requestedBy: "stf-08", requestedAt: "2026-12-29T08:00:00.000Z", status: "Pending approval" },
];

export interface Remittance {
  id: string;
  insurerId: string;
  amount: number;
  date: string;
  reference: string;
  policies: string[];
  by: string;
}

export const REMITTANCES: Remittance[] = [
  { id: "rm-1", insurerId: "ins-harbour", amount: 980000, date: "2026-12-28T10:00:00.000Z", reference: "RMT-HBL-2212", policies: ["pol-3412"], by: "Segun Afolabi" },
  { id: "rm-2", insurerId: "ins-sahel", amount: 15000, date: "2026-06-01T15:00:00.000Z", reference: "RMT-SGI-0601", policies: ["pol-3388"], by: "Segun Afolabi" },
  { id: "rm-3", insurerId: "ins-harbour", amount: 1030000, date: "2026-01-19T10:00:00.000Z", reference: "RMT-HBL-0119", policies: ["pol-3301", "pol-3290"], by: "Segun Afolabi" },
  { id: "rm-4", insurerId: "ins-sahel", amount: 180000, date: "2025-11-14T15:00:00.000Z", reference: "RMT-SGI-1114", policies: ["pol-2950"], by: "Segun Afolabi" },
];

/* ════════════════════ Staff and roles ════════════════════ */

export interface RoleChangeRequest {
  id: string;
  staffId: string;
  /** null when the request creates a new staff user */
  fromRole: StaffRole | null;
  toRole: StaffRole;
  requestedBy: string;
  requestedAt: string;
  reason: string;
  status: "Pending approval" | "Approved" | "Rejected";
  approvedBy?: string;
}

export const ROLE_CHANGE_REQUESTS: RoleChangeRequest[] = [
  { id: "rc-1", staffId: "stf-09", fromRole: "Customer Support Officer", toRole: "Compliance Officer", requestedBy: "stf-01", requestedAt: "2026-12-27T09:00:00.000Z", reason: "Moving to the compliance team in January.", status: "Pending approval" },
];

/** Deactivated staff are kept for the audit trail */
export const STAFF_STATUS: Record<string, "Active" | "Deactivated"> = {};

/* ════════════════════ Audit log ════════════════════ */

export interface AuditEntry {
  id: string;
  at: string;
  user: string;
  role: string;
  action: string;
  record: string;
  before?: string;
  after?: string;
  ip: string;
}

export const AUDIT_SEED: AuditEntry[] = [
  { id: "a-20", at: "2026-12-29T08:00:00.000Z", user: "Kemi Ojo", role: "Finance Officer", action: "Requested manual allocation", record: "TXN-91240", after: "Hold for CR-2026-1231 (₦600,000)", ip: "102.89.4.17" },
  { id: "a-19", at: "2026-12-28T10:00:00.000Z", user: "Segun Afolabi", role: "Finance Officer", action: "Recorded premium remittance", record: "pol-3412", after: "RMT-HBL-2212 · ₦980,000", ip: "102.89.4.12" },
  { id: "a-18", at: "2026-12-28T09:00:00.000Z", user: "Ngozi Eze", role: "Compliance Officer", action: "Approved KYC", record: "INS-322090 Daniel Etim", before: "Under review", after: "Approved", ip: "102.89.4.9" },
  { id: "a-17", at: "2026-12-28T08:40:00.000Z", user: "Ngozi Eze", role: "Compliance Officer", action: "Viewed full BVN", record: "INS-322090 Daniel Etim", ip: "102.89.4.9" },
  { id: "a-16", at: "2026-12-27T10:00:00.000Z", user: "Ibrahim Musa", role: "Credit Operations Officer", action: "Recorded disbursement", record: "CR-2026-1176", after: "₦1,200,000 · awaiting approval", ip: "102.89.4.21" },
  { id: "a-15", at: "2026-12-27T09:00:00.000Z", user: "Tunde Bakare", role: "Super Administrator", action: "Requested role change", record: "Emeka Obi", before: "Customer Support Officer", after: "Compliance Officer", ip: "102.89.4.2" },
  { id: "a-14", at: "2026-12-23T10:00:00.000Z", user: "Segun Afolabi", role: "Finance Officer", action: "Requested refund", record: "TXN-90411", after: "₦75,000 to source", ip: "102.89.4.12" },
  { id: "a-13", at: "2026-12-22T13:00:00.000Z", user: "Ibrahim Musa", role: "Credit Operations Officer", action: "Recorded offer", record: "CR-2026-1187", after: "Ironwood · ₦450,000 · 4 months", ip: "102.89.4.21" },
  { id: "a-12", at: "2026-12-21T10:15:00.000Z", user: "Ibrahim Musa", role: "Credit Operations Officer", action: "Requested documents", record: "CR-2026-1201", after: "Signed contract with main client", ip: "102.89.4.21" },
  { id: "a-11", at: "2026-12-19T09:00:00.000Z", user: "Funmi Adeyemi", role: "Credit Risk Manager", action: "Assigned application", record: "CR-2026-1201", before: "Unassigned", after: "Ibrahim Musa", ip: "102.89.4.30" },
  { id: "a-10", at: "2026-12-16T10:00:00.000Z", user: "Ibrahim Musa", role: "Credit Operations Officer", action: "Routed to lender", record: "CR-2026-1187", after: "Ironwood Credit · form, bank statement, KYC summary", ip: "102.89.4.21" },
  { id: "a-09", at: "2026-12-15T11:00:00.000Z", user: "Tunde Bakare", role: "Super Administrator", action: "Changed setting", record: "Manual allocation threshold", before: "₦250,000", after: "₦500,000", ip: "102.89.4.2" },
  { id: "a-08", at: "2026-12-03T11:00:00.000Z", user: "Ngozi Eze", role: "Compliance Officer", action: "Requested more information", record: "INS-301776 Musa Abdullahi", before: "Under review", after: "More information needed", ip: "102.89.4.9" },
  { id: "a-07", at: "2026-11-12T10:00:00.000Z", user: "Ngozi Eze", role: "Compliance Officer", action: "Rejected KYC", record: "INS-298003 Yetunde Adebayo", before: "Under review", after: "Rejected · DOB mismatch", ip: "102.89.4.9" },
];

/* ════════════════════ Settings ════════════════════ */

export const REQUIRED_DOCS: { product: string; docs: string[] }[] = [
  { product: "Personal loan", docs: ["6 months bank statement", "Payslip (last 3 months)", "Valid government ID"] },
  { product: "Business loan", docs: ["12 months business bank statement", "CAC documents", "Management accounts or audited financials", "Contracts, purchase orders or invoices"] },
  { product: "Motor insurance quote", docs: ["Vehicle licence", "Proof of ownership", "Photos of the vehicle"] },
  { product: "Motor claim", docs: ["Completed claim form", "Photographs of the damage", "Repair estimate", "Police report (theft or injury)", "Driver's licence"] },
];

export interface NotificationTemplate {
  id: string;
  event: string;
  channel: string;
  subject: string;
  body: string;
}

export const TEMPLATES: NotificationTemplate[] = [
  { id: "tpl-kyc-approved", event: "KYC approved", channel: "Email, in-app", subject: "You're verified, {{first_name}}", body: "Your identity has been verified. Your dedicated account {{account_number}} at {{bank_name}} is ready for loan repayments and premiums." },
  { id: "tpl-kyc-rejected", event: "KYC rejected", channel: "Email, in-app", subject: "We couldn't verify your details", body: "Reason: {{reason}}. You can fix this and resubmit from your dashboard." },
  { id: "tpl-offer", event: "Offer available", channel: "Email, in-app", subject: "You have a loan offer from {{lender}}", body: "{{lender}} offered {{amount}} over {{tenor}}. Review and accept by {{valid_until}}." },
  { id: "tpl-repayment-due", event: "Repayment due soon", channel: "Email, in-app, SMS", subject: "Repayment of {{amount}} due {{due_date}}", body: "Pay {{amount}} into {{account_number}} with reference {{reference}} by {{due_date}}." },
  { id: "tpl-renewal", event: "Policy renewal due", channel: "Email, in-app, SMS", subject: "Your policy {{policy_number}} expires {{end_date}}", body: "Renew now to stay covered. We'll start a new quote pre-filled from your current policy." },
  { id: "tpl-claim-update", event: "Claim status change", channel: "Email, in-app", subject: "Update on claim {{claim_ref}}", body: "Your claim is now: {{status}}. {{note}}" },
];

export const THRESHOLDS = {
  manualAllocation: 500000,
  highValueCredit: 5000000,
  claimNoUpdateDays: 7,
};

export const REMINDER_INTERVALS = [30, 14, 7];

export interface ConsentVersion {
  purpose: string;
  version: string;
  publishedAt: string;
  text: string;
}

export const CONSENT_VERSIONS: ConsentVersion[] = [
  { purpose: "Privacy policy", version: "v3.1", publishedAt: "2026-08-01T00:00:00.000Z", text: "How Insuro collects, uses and protects your personal data under the Nigeria Data Protection Act 2023." },
  { purpose: "Partner data sharing", version: "v1.0", publishedAt: "2026-08-01T00:00:00.000Z", text: "I agree that Insuro may share the documents and data a lending or insurance partner needs to assess my application." },
  { purpose: "Credit assessment", version: "v1.1", publishedAt: "2026-09-15T00:00:00.000Z", text: "I agree that Insuro and its lending partners may assess my creditworthiness, including credit bureau checks." },
  { purpose: "Marketing", version: "v1.0", publishedAt: "2026-08-01T00:00:00.000Z", text: "I'd like to receive offers and product news. I can switch this off at any time." },
];

export interface SettlementInstruction {
  id: string;
  party: string;
  current: string;
  proposed?: string;
  requestedBy?: string;
  requestedAt?: string;
}

export const SETTLEMENT_INSTRUCTIONS: SettlementInstruction[] = [
  { id: "si-1", party: "Harbourline Assurance Plc", current: "Northgate Bank · 1029384756 · Harbourline Premium Collections", proposed: "Ardent MFB · 5566778899 · Harbourline Assurance Plc", requestedBy: "stf-07", requestedAt: "2026-12-24T10:00:00.000Z" },
  { id: "si-2", party: "Sahel General Insurance Ltd", current: "Northgate Bank · 3344556677 · Sahel General Premiums" },
];

/* ════════════════════ Lookups ════════════════════ */

export const customerByRef = (id: string) => CUSTOMERS.find((c) => c.id === id);
export const kycById = (id: string) => KYC_SUBMISSIONS.find((k) => k.id === id);
export const adminAppById = (id: string) => ADMIN_APPLICATIONS.find((a) => a.id === id);
export const adminQuoteById = (id: string) => ADMIN_QUOTE_REQUESTS.find((q) => q.id === id);
export const adminPolicyById = (id: string) => ADMIN_POLICIES.find((p) => p.id === id);
export const adminClaimById = (id: string) => ADMIN_CLAIMS.find((c) => c.id === id);

export type { ClaimStatus, PolicyStatus };
