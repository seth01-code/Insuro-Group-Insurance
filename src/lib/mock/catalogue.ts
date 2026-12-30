// MOCK partner catalogue: insurers, insurance products and lending partners.
// All company names are fictional. Staff maintain these records in the admin
// portal (F-10, F-12); replace with API data.

import type { InsuranceLineKey } from "@/lib/insurance-lines";

export interface Insurer {
  id: string;
  name: string;
  short: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  agreementRef: string;
  authorisation: string;
  route: "Email" | "Portal";
  active: boolean;
}

export const INSURERS: Insurer[] = [
  {
    id: "ins-harbour",
    name: "Harbourline Assurance Plc",
    short: "Harbourline",
    contactName: "Bisi Coker",
    contactEmail: "partners@harbourline.example",
    phone: "+234 1 555 0101",
    agreementRef: "AGR-INS-2026-014",
    authorisation: "NAICOM licence (general business) · confirmed Oct 2026",
    route: "Portal",
    active: true,
  },
  {
    id: "ins-sahel",
    name: "Sahel General Insurance Ltd",
    short: "Sahel General",
    contactName: "Usman Garba",
    contactEmail: "motor@sahelgeneral.example",
    phone: "+234 9 555 0177",
    agreementRef: "AGR-INS-2026-021",
    authorisation: "NAICOM licence (general business) · confirmed Nov 2026",
    route: "Email",
    active: true,
  },
  {
    id: "ins-crest",
    name: "Crestview Insurance Co.",
    short: "Crestview",
    contactName: "Tolu Martins",
    contactEmail: "brokers@crestview.example",
    phone: "+234 1 555 0144",
    agreementRef: "AGR-INS-2026-030",
    authorisation: "Renewal of distribution agreement pending",
    route: "Email",
    active: false,
  },
];

export interface InsuranceProduct {
  id: string;
  insurerId: string;
  name: string;
  category: "Motor";
  /** Insurance line this product belongs to; see src/lib/insurance-lines.ts */
  line: InsuranceLineKey;
  coverType: "Comprehensive" | "Third party" | "Third party, fire & theft";
  summary: string;
  coverage: string[];
  premiumBasis: string;
  /** Indicative starting premium in naira, for the catalogue card */
  fromPremium: number;
  duration: string;
  benefits: string[];
  exclusions: string[];
  claimRequirements: string[];
  renewalTerms: string;
  status: "Active" | "Unavailable";
}

const MOTOR_CLAIM_DOCS = [
  "Completed claim form",
  "Photographs of the damage",
  "Repair estimate from a garage",
  "Police report (theft or third-party injury)",
  "Proof of ownership (vehicle licence)",
  "Driver's licence of the driver at the time",
];

export const PRODUCTS: InsuranceProduct[] = [
  {
    id: "motor-comprehensive-harbour",
    insurerId: "ins-harbour",
    name: "DriveSure Comprehensive",
    category: "Motor",
    line: "motor",
    coverType: "Comprehensive",
    summary:
      "Covers your own vehicle against accident, fire and theft, plus your liability to other people.",
    coverage: [
      "Own damage from accidents, fire and theft",
      "Third-party bodily injury and death",
      "Third-party property damage up to ₦3,000,000",
      "Towing up to ₦50,000 per incident",
    ],
    premiumBasis: "5% of the vehicle's insured value per year",
    fromPremium: 150000,
    duration: "12 months",
    benefits: [
      "Free car tracker on vehicles above ₦15M",
      "Excess buy-back option",
      "Choice of approved garages",
    ],
    exclusions: [
      "Driving under the influence",
      "Unlicensed drivers",
      "Wear and tear and mechanical breakdown",
      "Use for hire unless declared",
    ],
    claimRequirements: MOTOR_CLAIM_DOCS,
    renewalTerms:
      "Renewable yearly. Premium is recalculated on the vehicle's current value.",
    status: "Active",
  },
  {
    id: "motor-tpft-sahel",
    insurerId: "ins-sahel",
    name: "Motor Third Party, Fire & Theft",
    category: "Motor",
    line: "motor",
    coverType: "Third party, fire & theft",
    summary:
      "Your legal third-party cover plus protection if your car is stolen or damaged by fire.",
    coverage: [
      "Third-party bodily injury and death",
      "Third-party property damage up to ₦1,000,000",
      "Loss or damage to your vehicle by fire or theft",
    ],
    premiumBasis: "2.5% of the vehicle's insured value per year",
    fromPremium: 60000,
    duration: "12 months",
    benefits: ["Lower premium than comprehensive", "Theft cover nationwide"],
    exclusions: [
      "Accidental damage to your own vehicle",
      "Driving under the influence",
      "Unlicensed drivers",
    ],
    claimRequirements: MOTOR_CLAIM_DOCS,
    renewalTerms: "Renewable yearly.",
    status: "Active",
  },
  {
    id: "motor-third-party-sahel",
    insurerId: "ins-sahel",
    name: "Motor Third Party",
    category: "Motor",
    line: "motor",
    coverType: "Third party",
    summary:
      "The minimum cover the law requires to drive in Nigeria. Covers harm you cause to others.",
    coverage: [
      "Third-party bodily injury and death",
      "Third-party property damage up to ₦1,000,000",
    ],
    premiumBasis: "Flat rate by vehicle use",
    fromPremium: 15000,
    duration: "12 months",
    benefits: ["Instant certificate once the insurer confirms"],
    exclusions: ["Any damage to your own vehicle", "Unlicensed drivers"],
    claimRequirements: [
      "Completed claim form",
      "Police report",
      "Photographs of the scene",
      "Driver's licence of the driver at the time",
    ],
    renewalTerms: "Renewable yearly at the flat rate in force.",
    status: "Active",
  },
  {
    id: "motor-comprehensive-crest",
    insurerId: "ins-crest",
    name: "AutoGuard Comprehensive",
    category: "Motor",
    line: "motor",
    coverType: "Comprehensive",
    summary: "Comprehensive motor cover with a courtesy car option.",
    coverage: [
      "Own damage from accidents, fire and theft",
      "Third-party bodily injury and property damage",
    ],
    premiumBasis: "4.5% of insured value per year",
    fromPremium: 135000,
    duration: "12 months",
    benefits: ["Courtesy car for up to 7 days"],
    exclusions: ["Racing and speed tests", "Unlicensed drivers"],
    claimRequirements: MOTOR_CLAIM_DOCS,
    renewalTerms: "Renewable yearly.",
    status: "Unavailable",
  },
];

export interface Lender {
  id: string;
  name: string;
  type: "Microfinance bank" | "Finance company" | "Commercial bank";
  contactName: string;
  contactEmail: string;
  products: string[];
  minAmount: number;
  maxAmount: number;
  customerTypes: ("Individual" | "Business")[];
  interestRange: string;
  tenorRange: string;
  documents: string[];
  collateral: string;
  geography: string;
  turnaround: string;
  commission: string;
  agreementRef: string;
  active: boolean;
}

export const LENDERS: Lender[] = [
  {
    id: "lnd-meridian",
    name: "Meridian Microfinance Bank",
    type: "Microfinance bank",
    contactName: "Ada Nnaji",
    contactEmail: "credit@meridianmfb.example",
    products: ["Personal loan", "Business loan"],
    minAmount: 100000,
    maxAmount: 5000000,
    customerTypes: ["Individual", "Business"],
    interestRange: "3.0% – 4.5% monthly",
    tenorRange: "3 – 12 months",
    documents: ["6 months bank statement", "Valid ID", "Payslip or invoices"],
    collateral: "None below ₦2M; guarantor above",
    geography: "Lagos, Ogun, Oyo",
    turnaround: "3 – 5 working days",
    commission: "1.5% of disbursed amount",
    agreementRef: "AGR-LND-2026-003",
    active: true,
  },
  {
    id: "lnd-lagoon",
    name: "Lagoon Capital Finance",
    type: "Finance company",
    contactName: "Femi Alade",
    contactEmail: "deals@lagooncap.example",
    products: ["Business loan"],
    minAmount: 1000000,
    maxAmount: 50000000,
    customerTypes: ["Business"],
    interestRange: "2.5% – 3.5% monthly",
    tenorRange: "6 – 24 months",
    documents: [
      "12 months business bank statement",
      "CAC documents",
      "Audited financials or management accounts",
      "Contracts or purchase orders",
    ],
    collateral: "Asset or domiciliation of receivables",
    geography: "Nationwide",
    turnaround: "7 – 10 working days",
    commission: "2% of disbursed amount",
    agreementRef: "AGR-LND-2026-007",
    active: true,
  },
  {
    id: "lnd-ironwood",
    name: "Ironwood Credit",
    type: "Finance company",
    contactName: "Zainab Yusuf",
    contactEmail: "partners@ironwood.example",
    products: ["Personal loan"],
    minAmount: 50000,
    maxAmount: 1500000,
    customerTypes: ["Individual"],
    interestRange: "4.0% – 5.5% monthly",
    tenorRange: "1 – 6 months",
    documents: ["3 months bank statement", "Valid ID"],
    collateral: "None",
    geography: "Nationwide",
    turnaround: "1 – 2 working days",
    commission: "1% of disbursed amount",
    agreementRef: "AGR-LND-2026-011",
    active: true,
  },
  {
    id: "lnd-northgate",
    name: "Northgate Bank",
    type: "Commercial bank",
    contactName: "Musa Danladi",
    contactEmail: "sme@northgate.example",
    products: ["Business loan"],
    minAmount: 5000000,
    maxAmount: 200000000,
    customerTypes: ["Business"],
    interestRange: "24% – 30% per year",
    tenorRange: "12 – 36 months",
    documents: ["Audited financials (2 years)", "Tax clearance", "CAC documents"],
    collateral: "Required",
    geography: "Abuja, Kano, Kaduna",
    turnaround: "3 – 4 weeks",
    commission: "1% of disbursed amount",
    agreementRef: "AGR-LND-2025-019",
    active: false,
  },
];

export function insurerById(id: string) {
  return INSURERS.find((i) => i.id === id);
}

export function productById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function lenderById(id: string) {
  return LENDERS.find((l) => l.id === id);
}

/** Only products authorised for distribution are shown to customers (F-12) */
export function customerProducts() {
  return PRODUCTS.filter(
    (p) => p.status === "Active" && insurerById(p.insurerId)?.active,
  );
}
