// MOCK auth. Accounts live in localStorage so every flow works end to end
// without a backend. Replace the exported async functions with API calls.
// A real backend must hash passwords server-side (argon2 / bcrypt), keep the
// session in an httpOnly cookie, and send real OTPs by SMS and email.

export type AccountType = "individual" | "business";

export type KycStatus =
  | "Not started"
  | "In progress"
  | "Submitted"
  | "Under review"
  | "More information needed"
  | "Approved"
  | "Rejected";

export interface BusinessProfile {
  id: string;
  customerId: string;
  name: string;
  cac: string;
  status: KycStatus;
}

export interface AuthUser {
  id: string;
  /** Customer ID of the individual profile (BR-001) */
  customerId: string;
  /** Route chosen at registration (BR-002). Never editable afterwards. */
  accountType: AccountType;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender?: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  kycStatus: KycStatus;
  /** Which KYC step the customer has saved up to (0 = none) */
  kycStep: number;
  kycRejectionReason?: string;
  businesses: BusinessProfile[];
  createdAt: string;
}

interface StoredUser extends AuthUser {
  passwordHash: string;
  failedAttempts: number;
  lockedUntil?: number;
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; field?: string };

const USERS_KEY = "insuro-users-v2";
const SESSION_KEY = "insuro-session-v2";
const PROFILE_KEY = "insuro-active-profile";
const EVENT = "auth-change";

export const DEMO_EMAIL = "demo@insuro.africa";
export const DEMO_PASSWORD = "Demo#2026";
/** Any OTP works in the mock except this one, so the error state can be tried */
export const BAD_OTP = "000000";

const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function fullName(u: Pick<AuthUser, "firstName" | "lastName">) {
  return `${u.firstName} ${u.lastName}`.trim();
}

export function initialsFor(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function newCustomerId(prefix = "INS") {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
}

async function hashPassword(pw: string): Promise<string> {
  try {
    const buf = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(pw),
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // crypto.subtle needs a secure context (https or localhost)
    return Array.from(pw)
      .map((c) => c.charCodeAt(0).toString(16))
      .join("");
  }
}

const COMMON_PASSWORDS = [
  "password",
  "password1",
  "12345678",
  "123456789",
  "qwerty123",
  "iloveyou",
  "11111111",
  "abc12345",
];

/** Returns an error message, or null when the password is acceptable */
export function checkPassword(pw: string): string | null {
  if (pw.length < 8) return "Use at least 8 characters.";
  if (COMMON_PASSWORDS.includes(pw.toLowerCase()))
    return "That password is too common. Pick something harder to guess.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw))
    return "Mix letters and numbers.";
  return null;
}

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

function publicUser(u: StoredUser): AuthUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, failedAttempts, lockedUntil, ...rest } = u;
  return rest;
}

/* ───────── Demo customers ───────── */

type DemoSeed = Omit<AuthUser, "createdAt" | "phoneVerified" | "emailVerified"> & {
  /** Short label for the login page list */
  label: string;
  /** What this account shows off */
  shows: string;
};

const biz = (id: string, customerId: string, name: string, cac: string, status: KycStatus): BusinessProfile => ({
  id,
  customerId,
  name,
  cac,
  status,
});

/**
 * One demo customer per state the dashboard handles. All use DEMO_PASSWORD.
 * Only DEMO_EMAIL has loan, policy and payment history; the others start
 * empty, as a real customer at that stage would.
 */
const DEMO_SEEDS: DemoSeed[] = [
  {
    id: "usr-demo",
    customerId: "INS-204817",
    accountType: "individual",
    firstName: "Adaeze",
    lastName: "Okafor",
    email: DEMO_EMAIL,
    phone: "+234 803 555 0142",
    dob: "1991-04-18",
    gender: "Female",
    kycStatus: "Approved",
    kycStep: 5,
    businesses: [biz("biz-demo", "INB-771203", "Okafor Logistics Ltd", "RC 1849302", "Approved")],
    label: "Verified, with history",
    shows: "Loans, policies, claims and payments, plus a verified business profile",
  },
  {
    id: "usr-demo-new",
    customerId: "INS-310552",
    accountType: "individual",
    firstName: "Tobi",
    lastName: "Adewale",
    email: "new@insuro.africa",
    phone: "+234 805 555 0110",
    dob: "1998-11-02",
    kycStatus: "Not started",
    kycStep: 0,
    businesses: [],
    label: "Just registered",
    shows: "Verification not started; credit and insurance are locked",
  },
  {
    id: "usr-demo-progress",
    customerId: "INS-318804",
    accountType: "individual",
    firstName: "Musa",
    lastName: "Danjuma",
    email: "kyc@insuro.africa",
    phone: "+234 806 555 0121",
    dob: "1987-06-21",
    kycStatus: "In progress",
    kycStep: 2,
    businesses: [],
    label: "Verification in progress",
    shows: "Two of five verification steps saved",
  },
  {
    id: "usr-demo-review",
    customerId: "INS-322917",
    accountType: "individual",
    firstName: "Blessing",
    lastName: "Udo",
    email: "review@insuro.africa",
    phone: "+234 807 555 0132",
    dob: "1994-02-14",
    kycStatus: "Under review",
    kycStep: 5,
    businesses: [],
    label: "Under review",
    shows: "Verification submitted and waiting for compliance",
  },
  {
    id: "usr-demo-info",
    customerId: "INS-327430",
    accountType: "individual",
    firstName: "Kelechi",
    lastName: "Nnamdi",
    email: "moreinfo@insuro.africa",
    phone: "+234 808 555 0143",
    dob: "1990-09-09",
    kycStatus: "More information needed",
    kycStep: 5,
    kycRejectionReason: "Your proof of address is older than three months. Upload a utility bill or bank statement from the last three months.",
    businesses: [],
    label: "More information needed",
    shows: "Compliance asked for a newer proof of address",
  },
  {
    id: "usr-demo-rejected",
    customerId: "INS-331068",
    accountType: "individual",
    firstName: "Samuel",
    lastName: "Etim",
    email: "rejected@insuro.africa",
    phone: "+234 809 555 0154",
    dob: "1985-12-30",
    kycStatus: "Rejected",
    kycStep: 5,
    kycRejectionReason: "The name on your ID doesn't match the name on your BVN record.",
    businesses: [],
    label: "Verification rejected",
    shows: "Not approved, with the reason and next steps",
  },
  {
    id: "usr-demo-verified",
    customerId: "INS-335291",
    accountType: "individual",
    firstName: "Zainab",
    lastName: "Lawal",
    email: "verified@insuro.africa",
    phone: "+234 810 555 0165",
    dob: "1996-07-07",
    kycStatus: "Approved",
    kycStep: 5,
    businesses: [],
    label: "Verified, no activity yet",
    shows: "New virtual account and empty loans, policies and claims",
  },
  {
    id: "usr-demo-business",
    customerId: "INS-339645",
    accountType: "business",
    firstName: "Femi",
    lastName: "Ogunleye",
    email: "business@insuro.africa",
    phone: "+234 811 555 0176",
    dob: "1982-03-25",
    kycStatus: "Approved",
    kycStep: 5,
    businesses: [biz("biz-demo-agro", "INB-884510", "Ogunleye Agro Ventures Ltd", "RC 2210457", "Under review")],
    label: "Business, under review",
    shows: "Registered as a business; the business profile is waiting for compliance",
  },
];

/** Demo customers for the login page, in display order */
export const DEMO_CUSTOMERS = DEMO_SEEDS.map(({ email, label, shows, firstName, lastName, accountType }) => ({
  email,
  label,
  shows,
  name: `${firstName} ${lastName}`,
  accountType,
}));

/** Adds any demo customer that isn't in storage yet */
async function ensureDemoUser() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  // Read after the await so two overlapping calls never add the same account twice
  const users = readUsers();
  const missing = DEMO_SEEDS.filter((d) => !users.some((u) => u.email === d.email));
  if (missing.length === 0) return;
  for (const d of missing) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { label, shows, ...record } = d;
    users.push({
      ...record,
      phoneVerified: true,
      emailVerified: true,
      createdAt: "2026-09-02T10:15:00.000Z",
      passwordHash,
      failedAttempts: 0,
    });
  }
  writeUsers(users);
}

/* ───────── Session (external store, used with useSyncExternalStore) ───────── */

export function getSessionId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function setSession(id: string | null) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(PROFILE_KEY);
    }
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Snapshot string that changes whenever the session or the user record changes */
export function getAuthSnapshot(): string {
  try {
    const id = localStorage.getItem(SESSION_KEY) ?? "";
    const profile = localStorage.getItem(PROFILE_KEY) ?? "";
    const users = localStorage.getItem(USERS_KEY) ?? "";
    return `${id}|${profile}|${users.length}|${hashCode(users)}`;
  } catch {
    return "";
  }
}

function hashCode(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export function subscribeAuth(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function currentUser(): AuthUser | null {
  const id = getSessionId();
  if (!id) return null;
  const u = readUsers().find((x) => x.id === id);
  return u ? publicUser(u) : null;
}

/** "individual" or a business profile id. Every action records it. */
export function getActiveProfileId(): string {
  try {
    return localStorage.getItem(PROFILE_KEY) ?? "individual";
  } catch {
    return "individual";
  }
}

export function setActiveProfileId(id: string) {
  try {
    localStorage.setItem(PROFILE_KEY, id);
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

/* ───────── Mock API ───────── */

export async function registerUser(input: {
  accountType: AccountType;
  firstName: string;
  middleName?: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender?: string;
  password: string;
}): Promise<AuthResult> {
  await sleep(600);
  await ensureDemoUser();

  const email = input.email.trim().toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email === email)) {
    return {
      ok: false,
      error: "An account with this email already exists. Try signing in.",
      field: "email",
    };
  }
  const phone = input.phone.replace(/\s+/g, "");
  if (users.some((u) => u.phone.replace(/\s+/g, "") === phone)) {
    return {
      ok: false,
      error: "This phone number is already registered.",
      field: "phone",
    };
  }

  const user: StoredUser = {
    id: `usr-${Date.now()}`,
    customerId: newCustomerId(),
    accountType: input.accountType,
    firstName: input.firstName.trim(),
    middleName: input.middleName?.trim() || undefined,
    lastName: input.lastName.trim(),
    email,
    phone: input.phone.trim(),
    dob: input.dob,
    gender: input.gender || undefined,
    phoneVerified: false,
    emailVerified: false,
    kycStatus: "Not started",
    kycStep: 0,
    businesses: [],
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(input.password),
    failedAttempts: 0,
  };
  writeUsers([...users, user]);
  setSession(user.id);
  return { ok: true, user: publicUser(user) };
}

export async function loginUser(
  identifierRaw: string,
  password: string,
): Promise<AuthResult> {
  await sleep(600);
  await ensureDemoUser();

  const identifier = identifierRaw.trim().toLowerCase().replace(/\s+/g, "");
  const users = readUsers();
  const user = users.find(
    (u) => u.email === identifier || u.phone.replace(/\s+/g, "") === identifier,
  );
  if (!user) {
    return {
      ok: false,
      error: "We couldn't find an account with that email or phone.",
      field: "identifier",
    };
  }
  if (user.lockedUntil && user.lockedUntil > Date.now()) {
    const mins = Math.ceil((user.lockedUntil - Date.now()) / 60000);
    return {
      ok: false,
      error: `Too many failed attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}, or reset your password.`,
    };
  }
  if (user.passwordHash !== (await hashPassword(password))) {
    user.failedAttempts += 1;
    const left = MAX_ATTEMPTS - user.failedAttempts;
    if (left <= 0) {
      user.lockedUntil = Date.now() + LOCK_MS;
      user.failedAttempts = 0;
    }
    writeUsers(users);
    return {
      ok: false,
      error:
        left <= 0
          ? "Too many failed attempts. Your account is locked for 15 minutes."
          : `That password isn't right. ${left} attempt${left === 1 ? "" : "s"} left before a 15-minute lock.`,
      field: "password",
    };
  }
  user.failedAttempts = 0;
  user.lockedUntil = undefined;
  writeUsers(users);
  // Business-route customers start on their business profile, everyone else on their own
  const startProfile = user.accountType === "business" && user.businesses[0] ? user.businesses[0].id : "individual";
  try {
    localStorage.setItem(PROFILE_KEY, startProfile);
  } catch {
    /* storage blocked */
  }
  setSession(user.id);
  return { ok: true, user: publicUser(user) };
}

/** Mock OTP check. Every 6-digit code passes except BAD_OTP. */
export async function verifyOtp(code: string): Promise<boolean> {
  await sleep(500);
  return /^\d{6}$/.test(code) && code !== BAD_OTP;
}

export async function resetPassword(
  identifierRaw: string,
  password: string,
): Promise<AuthResult> {
  await sleep(600);
  await ensureDemoUser();
  const identifier = identifierRaw.trim().toLowerCase().replace(/\s+/g, "");
  const users = readUsers();
  const user = users.find(
    (u) => u.email === identifier || u.phone.replace(/\s+/g, "") === identifier,
  );
  if (!user)
    return {
      ok: false,
      error: "We couldn't find an account with that email or phone.",
      field: "identifier",
    };
  user.passwordHash = await hashPassword(password);
  user.failedAttempts = 0;
  user.lockedUntil = undefined;
  writeUsers(users);
  return { ok: true, user: publicUser(user) };
}

/** Updates the signed-in user's record (mock for PATCH /api/me) */
export function updateCurrentUser(patch: Partial<AuthUser>) {
  const id = getSessionId();
  if (!id) return;
  const users = readUsers();
  const i = users.findIndex((u) => u.id === id);
  if (i === -1) return;
  // Account type is fixed at registration (BR-002)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { accountType, id: _id, customerId, ...safe } = patch;
  users[i] = { ...users[i], ...safe };
  writeUsers(users);
}

export function addBusinessProfile(input: { name: string; cac: string }) {
  const user = currentUser();
  if (!user) return null;
  const biz: BusinessProfile = {
    id: `biz-${Date.now()}`,
    customerId: newCustomerId("INB"),
    name: input.name.trim(),
    cac: input.cac.trim(),
    status: "Submitted",
  };
  updateCurrentUser({ businesses: [...user.businesses, biz] });
  return biz;
}

export function logoutUser() {
  setSession(null);
}

export { ensureDemoUser };
