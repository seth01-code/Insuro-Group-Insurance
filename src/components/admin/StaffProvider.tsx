"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  completeStaffLogin,
  getStaffSnapshot,
  parseStaff,
  staffLogout,
  subscribeStaff,
  type StaffUser,
} from "@/lib/staff-auth";
import { canAccess, isReadOnly, type AdminModule, type StaffRole } from "@/lib/roles";
import { appendAudit } from "./store";

interface StaffContextValue {
  staff: StaffUser | null;
  ready: boolean;
  role: StaffRole;
  readOnly: boolean;
  can: (m: AdminModule) => boolean;
  /** Demo only: switch the role stored on the session */
  setRole: (role: StaffRole) => Promise<void>;
  logout: () => void;
  /** Writes an entry to the audit log under the signed-in staff member */
  audit: (action: string, record: string, before?: string, after?: string) => void;
}

const StaffContext = createContext<StaffContextValue | null>(null);

export function useStaff() {
  const ctx = useContext(StaffContext);
  if (!ctx) throw new Error("useStaff must be used inside <StaffProvider>");
  return ctx;
}

export default function StaffProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const raw = useSyncExternalStore<string | null | undefined>(
    subscribeStaff,
    getStaffSnapshot,
    () => undefined,
  );
  const ready = raw !== undefined;
  const staff = useMemo(() => parseStaff(raw ?? null), [raw]);
  const role: StaffRole = staff?.role ?? "Customer Support Officer";

  const setRole = useCallback(
    async (next: StaffRole) => {
      if (!staff) return;
      // Re-uses the mock login so the stored session carries the new role
      await completeStaffLogin({ ...staff, role: next }, "123456");
    },
    [staff],
  );

  const logout = useCallback(() => {
    staffLogout();
    router.push("/staff/login");
  }, [router]);

  const audit = useCallback(
    (action: string, record: string, before?: string, after?: string) => {
      if (!staff) return;
      appendAudit({ user: staff.name, role: staff.role, action, record, before, after });
    },
    [staff],
  );

  const value = useMemo<StaffContextValue>(
    () => ({
      staff,
      ready,
      role,
      readOnly: isReadOnly(role),
      can: (m) => canAccess(role, m),
      setRole,
      logout,
      audit,
    }),
    [staff, ready, role, setRole, logout, audit],
  );

  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>;
}
