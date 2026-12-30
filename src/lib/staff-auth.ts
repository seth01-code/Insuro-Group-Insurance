// MOCK staff auth: password + authenticator-app code (MFA for all staff).
// The demo lets you pick which role to sign in as so every permission set
// can be tried. A real backend issues the role; staff never choose it.

import type { StaffRole } from "./roles";

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
}

const KEY = "insuro-staff-session";
const EVENT = "staff-auth-change";

export const STAFF_DEMO_PASSWORD = "Staff#2026";

export const STAFF_DIRECTORY: StaffUser[] = [
  { id: "stf-01", name: "Tunde Bakare", email: "tunde@insuro.africa", role: "Super Administrator" },
  { id: "stf-02", name: "Ngozi Eze", email: "ngozi@insuro.africa", role: "Compliance Officer" },
  { id: "stf-03", name: "Ibrahim Musa", email: "ibrahim@insuro.africa", role: "Credit Operations Officer" },
  { id: "stf-04", name: "Funmi Adeyemi", email: "funmi@insuro.africa", role: "Credit Risk Manager" },
  { id: "stf-05", name: "Chidi Nwosu", email: "chidi@insuro.africa", role: "Insurance Operations Officer" },
  { id: "stf-06", name: "Halima Bello", email: "halima@insuro.africa", role: "Insurance Claims Officer" },
  { id: "stf-07", name: "Segun Afolabi", email: "segun@insuro.africa", role: "Finance Officer" },
  { id: "stf-08", name: "Kemi Ojo", email: "kemi@insuro.africa", role: "Finance Officer" },
  { id: "stf-09", name: "Emeka Obi", email: "emeka@insuro.africa", role: "Customer Support Officer" },
  { id: "stf-10", name: "Grace Akpan", email: "grace@insuro.africa", role: "Auditor" },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function getStaffSnapshot(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function parseStaff(raw: string | null): StaffUser | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StaffUser;
  } catch {
    return null;
  }
}

export function subscribeStaff(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function save(u: StaffUser | null) {
  try {
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Step 1: email + password. Returns the staff record, still needing MFA. */
export async function checkStaffPassword(
  email: string,
  password: string,
): Promise<{ ok: true; user: StaffUser } | { ok: false; error: string }> {
  await sleep(500);
  const user = STAFF_DIRECTORY.find(
    (s) => s.email === email.trim().toLowerCase(),
  );
  if (!user || password !== STAFF_DEMO_PASSWORD)
    return { ok: false, error: "Email or password is incorrect." };
  return { ok: true, user };
}

/** Step 2: authenticator code. Any 6 digits pass except 000000. */
export async function completeStaffLogin(user: StaffUser, code: string) {
  await sleep(500);
  if (!/^\d{6}$/.test(code) || code === "000000") return false;
  save(user);
  return true;
}

export function staffLogout() {
  save(null);
}
