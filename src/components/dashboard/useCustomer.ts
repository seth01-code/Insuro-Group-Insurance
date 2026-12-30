"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useAuth } from "@/components/AuthProvider";
import { DEMO_EMAIL } from "@/lib/auth";
import {
  customerData,
  generatedAccount,
  type ProfileKind,
} from "@/lib/mock/customer";

/**
 * Everything a dashboard page needs about the signed-in customer and the
 * profile they're acting under. Data comes from the mock store; swap
 * customerData() for API calls scoped to the active profile.
 */
export function useCustomer() {
  const auth = useAuth();
  const { user, profile, verified } = auth;
  const isDemo = user?.email === DEMO_EMAIL;
  const kind: ProfileKind = profile?.kind ?? "individual";

  const data = useMemo(() => customerData(kind, isDemo), [kind, isDemo]);

  const profileName = profile?.name ?? "";
  const profileCustomerId = profile?.customerId ?? "";
  const account = useMemo(() => {
    if (data.account) return data.account;
    if (!verified || !profileName) return null;
    return generatedAccount(
      profileName,
      profileCustomerId,
      kind === "business" ? "Business" : "Individual",
    );
  }, [data.account, verified, profileName, profileCustomerId, kind]);

  return { ...auth, isDemo, kind, data, account };
}

/* ───────── Read notifications (shared by the bell and the inbox) ───────── */

const READ_KEY = "insuro-read-notifications";
const READ_EVENT = "insuro-read-change";

function readSnapshot() {
  try {
    return localStorage.getItem(READ_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribeRead(cb: () => void) {
  window.addEventListener(READ_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(READ_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useReadNotifications() {
  const raw = useSyncExternalStore(subscribeRead, readSnapshot, () => "[]");
  const ids = useMemo(() => {
    try {
      return new Set<string>(JSON.parse(raw));
    } catch {
      return new Set<string>();
    }
  }, [raw]);
  function markRead(list: string[]) {
    const next = Array.from(new Set([...ids, ...list]));
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked */
    }
    window.dispatchEvent(new Event(READ_EVENT));
  }
  return { readIds: ids, markRead };
}

export function useUnreadCount() {
  const { data } = useCustomer();
  const { readIds } = useReadNotifications();
  return data.notifications.filter((n) => !n.read && !readIds.has(n.id)).length;
}
