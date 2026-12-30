// One source for the public site's menus, shared by the navbar and footer,
// so every MVP area (onboarding, account, credit, insurance, claims, business,
// security) is reachable from both.

import { INSURANCE_LINES, liveLines } from "@/lib/insurance-lines";

const live = liveLines();
/** e.g. "Motor available now, 10 more categories coming soon" */
const INSURANCE_SUMMARY = `${live.map((l) => l.short).join(", ") || "New categories"} available now, ${INSURANCE_LINES.length - live.length} more coming soon`;

export interface NavLink {
  href: string;
  label: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  /** Direct link when the group has no dropdown */
  href?: string;
  items?: NavLink[];
}

export const NAV: NavGroup[] = [
  {
    label: "Products",
    items: [
      { href: "/credit", label: "Personal loans", description: "Borrow from licensed lenders, repay through your account" },
      { href: "/credit#business", label: "Business loans", description: "Facilities in your business's name" },
      { href: "/insurance", label: "Insurance", description: INSURANCE_SUMMARY },
      { href: "/claims", label: "Claims", description: "File a claim and follow every update" },
      { href: "/virtual-account", label: "Virtual account", description: "Your dedicated account for repayments and premiums" },
    ],
  },
  { label: "Business", href: "/business" },
  { label: "How it works", href: "/how-it-works" },
  {
    label: "Company",
    items: [
      { href: "/about", label: "About Insuro", description: "Who we are and how we work with partners" },
      { href: "/security", label: "Security & privacy", description: "How we protect your identity and data" },
      { href: "/faq", label: "FAQ", description: "Answers about accounts, credit, cover and claims" },
      { href: "/contact", label: "Contact", description: "Talk to our support team" },
    ],
  },
];

export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: "Products",
    links: [
      { href: "/credit", label: "Personal loans" },
      { href: "/credit#business", label: "Business loans" },
      { href: "/insurance", label: "Insurance" },
      { href: "/claims", label: "Claims" },
      { href: "/virtual-account", label: "Virtual account" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/how-it-works", label: "How it works" },
      { href: "/business", label: "For business" },
      { href: "/register", label: "New account" },
      { href: "/login", label: "Login" },
      { href: "/staff/login", label: "Staff sign-in" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/security", label: "Security & privacy" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/privacy", label: "Privacy notice" },
      { href: "/legal/terms", label: "Terms of use" },
    ],
  },
];
