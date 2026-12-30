"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
  currentUser,
  ensureDemoUser,
  getActiveProfileId,
  getAuthSnapshot,
  logoutUser,
  setActiveProfileId,
  subscribeAuth,
  type AuthUser,
  type BusinessProfile,
  type KycStatus,
} from "@/lib/auth";

export type ActiveProfile =
  | {
      kind: "individual";
      id: "individual";
      name: string;
      customerId: string;
      status: KycStatus;
    }
  | {
      kind: "business";
      id: string;
      name: string;
      customerId: string;
      status: KycStatus;
      business: BusinessProfile;
    };

interface AuthContextValue {
  user: AuthUser | null;
  /** false until the session has been read on the client */
  ready: boolean;
  profile: ActiveProfile | null;
  /** Restricted services (credit, insurance, virtual account) are open */
  verified: boolean;
  switchProfile: (id: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    // Seed the demo account so "Sign in with the demo account" always works
    void ensureDemoUser();
  }, []);

  // undefined on the server / during hydration, then a string that changes
  // whenever the session or the stored user record changes
  const snapshot = useSyncExternalStore<string | undefined>(
    subscribeAuth,
    getAuthSnapshot,
    () => undefined,
  );
  const ready = snapshot !== undefined;

  const { user, profile } = useMemo(() => {
    if (snapshot === undefined) return { user: null, profile: null };
    const u = currentUser();
    if (!u) return { user: null, profile: null };
    const activeId = getActiveProfileId();
    const biz = u.businesses.find((b) => b.id === activeId);
    const p: ActiveProfile = biz
      ? {
          kind: "business",
          id: biz.id,
          name: biz.name,
          customerId: biz.customerId,
          status: biz.status,
          business: biz,
        }
      : {
          kind: "individual",
          id: "individual",
          name: `${u.firstName} ${u.lastName}`,
          customerId: u.customerId,
          status: u.kycStatus,
        };
    return { user: u, profile: p };
  }, [snapshot]);

  const switchProfile = useCallback((id: string) => {
    setActiveProfileId(id);
  }, []);

  const logout = useCallback(() => {
    logoutUser();
    router.push("/");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      ready,
      profile,
      verified: profile?.status === "Approved",
      switchProfile,
      logout,
    }),
    [user, ready, profile, switchProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
