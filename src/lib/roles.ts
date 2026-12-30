// Staff roles and the admin modules each one can open (spec section 2).
// Least privilege: a role only sees the modules listed for it.

export type StaffRole =
  | "Super Administrator"
  | "Compliance Officer"
  | "Credit Operations Officer"
  | "Credit Risk Manager"
  | "Insurance Operations Officer"
  | "Insurance Claims Officer"
  | "Finance Officer"
  | "Customer Support Officer"
  | "Auditor";

export const STAFF_ROLES: StaffRole[] = [
  "Super Administrator",
  "Compliance Officer",
  "Credit Operations Officer",
  "Credit Risk Manager",
  "Insurance Operations Officer",
  "Insurance Claims Officer",
  "Finance Officer",
  "Customer Support Officer",
  "Auditor",
];

export type AdminModule =
  | "overview"
  | "customers"
  | "kyc"
  | "credit"
  | "lenders"
  | "products"
  | "insurers"
  | "quotes"
  | "policies"
  | "claims"
  | "accounts"
  | "finance"
  | "staff"
  | "audit"
  | "settings";

const ALL: AdminModule[] = [
  "overview",
  "customers",
  "kyc",
  "credit",
  "lenders",
  "products",
  "insurers",
  "quotes",
  "policies",
  "claims",
  "accounts",
  "finance",
  "staff",
  "audit",
  "settings",
];

export const ROLE_ACCESS: Record<StaffRole, AdminModule[]> = {
  "Super Administrator": ALL,
  "Compliance Officer": ["overview", "customers", "kyc", "audit"],
  "Credit Operations Officer": ["overview", "customers", "credit", "lenders"],
  "Credit Risk Manager": [
    "overview",
    "customers",
    "credit",
    "lenders",
    "finance",
  ],
  "Insurance Operations Officer": [
    "overview",
    "customers",
    "products",
    "insurers",
    "quotes",
    "policies",
  ],
  "Insurance Claims Officer": ["overview", "customers", "policies", "claims"],
  "Finance Officer": ["overview", "customers", "accounts", "finance"],
  "Customer Support Officer": ["overview", "customers"],
  // Read-only everywhere; isReadOnly() hides every action button
  Auditor: ALL,
};

/** Short description for the role picker */
export const ROLE_SUMMARY: Record<StaffRole, string> = {
  "Super Administrator": "All modules, roles and system settings",
  "Compliance Officer": "KYC queue, customer profiles, audit log",
  "Credit Operations Officer": "Applications, documents, lenders, routing",
  "Credit Risk Manager": "Credit plus disbursement approvals",
  "Insurance Operations Officer": "Catalogue, insurers, quotes, policies",
  "Insurance Claims Officer": "Claims review and insurer follow-up",
  "Finance Officer": "Transactions, unmatched payments, refunds",
  "Customer Support Officer": "Read profiles and timelines, add notes",
  Auditor: "Read-only access to every module and the audit log",
};

export function canAccess(role: StaffRole, module: AdminModule) {
  return ROLE_ACCESS[role].includes(module);
}

/** Roles allowed to see a full BVN or NIN. Each view is logged (BR-018). */
export function canSeeFullIdentity(role: StaffRole) {
  return role === "Super Administrator" || role === "Compliance Officer";
}

/** Auditors and support officers cannot change records */
export function isReadOnly(role: StaffRole) {
  return role === "Auditor" || role === "Customer Support Officer";
}
