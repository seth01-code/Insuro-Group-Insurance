import {
  Bandage,
  Briefcase,
  Car,
  HeartPulse,
  Home,
  Plane,
  ShieldAlert,
  ShieldCheck,
  Ship,
  Smartphone,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { customerProducts, insurerById, type InsuranceProduct } from "@/lib/mock/catalogue";

// Every insurance line Insuro plans to offer. A line is live when the catalogue
// has at least one product for it that customers can buy (an active product
// from an active insurer). Lines without one show "Coming soon" everywhere.
// Adding a configured product for a line switches it on; nothing else changes.

export type InsuranceLineKey =
  | "health"
  | "life"
  | "motor"
  | "devices"
  | "travel"
  | "property"
  | "business"
  | "marine"
  | "accident"
  | "agriculture"
  | "specialised";

export interface InsuranceLine {
  key: InsuranceLineKey;
  title: string;
  /** Short label for menus and chips */
  short: string;
  description: string;
  Icon: LucideIcon;
  /** Photo for the card; the gradient shows behind it, or alone when there's none */
  image?: string;
  gradient: string;
}

export const INSURANCE_LINES: InsuranceLine[] = [
  {
    key: "health",
    title: "Health Insurance",
    short: "Health",
    description: "HMO plans for you, your family or your staff. Compare by budget, cover and hospital network.",
    Icon: HeartPulse,
    image: "/images/cat-health.jpg",
    gradient: "linear-gradient(160deg, #dbeafe 0%, #60a5fa 100%)",
  },
  {
    key: "life",
    title: "Life Assurance",
    short: "Life",
    description: "Individual and group life plans that protect your family or your team.",
    Icon: ShieldCheck,
    image: "/images/cat-life.jpg",
    gradient: "linear-gradient(160deg, #e0f2fe 0%, #38bdf8 100%)",
  },
  {
    key: "motor",
    title: "Motor Insurance",
    short: "Motor",
    description: "Third-party, third-party fire and theft, and comprehensive cover for private and commercial vehicles.",
    Icon: Car,
    gradient: "linear-gradient(160deg, #c7d7fe 0%, #1a56db 100%)",
  },
  {
    key: "devices",
    title: "Electronic Device Insurance",
    short: "Devices",
    description: "Phones, laptops, TVs, smart watches, POS machines, cameras and projectors.",
    Icon: Smartphone,
    gradient: "linear-gradient(160deg, #cffafe 0%, #22d3ee 100%)",
  },
  {
    key: "travel",
    title: "Travel Insurance",
    short: "Travel",
    description: "International, Schengen, business and family travel cover.",
    Icon: Plane,
    gradient: "linear-gradient(160deg, #e0f2fe 0%, #7dd3fc 100%)",
  },
  {
    key: "property",
    title: "Home & Property Insurance",
    short: "Home & property",
    description: "Homeowners, household contents, fire and special perils, and commercial property cover.",
    Icon: Home,
    gradient: "linear-gradient(160deg, #ede9fe 0%, #a78bfa 100%)",
  },
  {
    key: "business",
    title: "Business & SME Insurance",
    short: "Business & SME",
    description: "Business packages, public and employers' liability, professional indemnity and equipment cover.",
    Icon: Briefcase,
    gradient: "linear-gradient(160deg, #dbeafe 0%, #93c5fd 100%)",
  },
  {
    key: "marine",
    title: "Marine & Goods-in-Transit",
    short: "Marine & transit",
    description: "Marine cargo, inland transit and import or export cargo cover.",
    Icon: Ship,
    gradient: "linear-gradient(160deg, #cffafe 0%, #38bdf8 100%)",
  },
  {
    key: "accident",
    title: "Personal Accident Insurance",
    short: "Personal accident",
    description: "Individual, family and group accident cover.",
    Icon: Bandage,
    gradient: "linear-gradient(160deg, #e0e7ff 0%, #6366f1 100%)",
  },
  {
    key: "agriculture",
    title: "Agricultural Insurance",
    short: "Agriculture",
    description: "Crop, livestock and farm equipment cover.",
    Icon: Sprout,
    gradient: "linear-gradient(160deg, #dcfce7 0%, #4ade80 100%)",
  },
  {
    key: "specialised",
    title: "Specialised Commercial",
    short: "Specialised",
    description: "Cyber, directors' and officers' liability, contractors' all risks and other specialist cover.",
    Icon: ShieldAlert,
    gradient: "linear-gradient(160deg, #e0e7ff 0%, #818cf8 100%)",
  },
];

/** Products customers can buy for a line */
export function productsForLine(key: InsuranceLineKey): InsuranceProduct[] {
  return customerProducts().filter((p) => p.line === key);
}

export function isLineLive(key: InsuranceLineKey): boolean {
  return productsForLine(key).length > 0;
}

export function liveLines(): InsuranceLine[] {
  return INSURANCE_LINES.filter((l) => isLineLive(l.key));
}

export function lineByKey(key: string): InsuranceLine | undefined {
  return INSURANCE_LINES.find((l) => l.key === key);
}

/** "3 products · 2 insurers", or "Coming soon" when the line isn't configured */
export function lineAvailability(key: InsuranceLineKey): string {
  const products = productsForLine(key);
  if (products.length === 0) return "Coming soon";
  const insurers = new Set(products.map((p) => p.insurerId).filter((id) => insurerById(id)?.active));
  return `${products.length} product${products.length === 1 ? "" : "s"} · ${insurers.size} insurer${insurers.size === 1 ? "" : "s"}`;
}
