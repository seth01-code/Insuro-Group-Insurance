"use client";

// Session-scoped mock store for the admin portal. Changes staff make (approve
// a KYC, record an offer, allocate a payment) persist across pages for the
// browser session, and every sensitive action is appended to the audit log.
// Replace with API calls; the real audit log is append-only on the server.

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { AuditEntry } from "@/lib/mock/admin";

const EVENT = "admin-store-change";
const AUDIT_KEY = "adm-audit";

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the change lasts until the component unmounts */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * useState that lives in sessionStorage under `key`, shared by every
 * component using the same key. Falls back to `initial` until changed.
 */
export function useSessionState<T>(key: string, initial: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(`adm-${key}`),
    () => null,
  );
  const value = useMemo<T>(() => {
    if (raw === null) return initial;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return initial;
    }
    // `initial` is mock data defined at module level, so it's stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = (() => {
        const r = read(`adm-${key}`);
        if (r === null) return initial;
        try {
          return JSON.parse(r) as T;
        } catch {
          return initial;
        }
      })();
      write(
        `adm-${key}`,
        typeof next === "function" ? (next as (p: T) => T)(current) : next,
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set] as const;
}

/** Helper: update one record in a list kept with useSessionState */
export function patchById<T extends { id: string }>(
  list: T[],
  id: string,
  patch: Partial<T> | ((item: T) => Partial<T>),
): T[] {
  return list.map((x) =>
    x.id === id ? { ...x, ...(typeof patch === "function" ? patch(x) : patch) } : x,
  );
}

/* ───────── Audit log (append-only) ───────── */

export function appendAudit(entry: Omit<AuditEntry, "id" | "at" | "ip">) {
  let list: AuditEntry[] = [];
  try {
    list = JSON.parse(read(AUDIT_KEY) ?? "[]");
  } catch {
    list = [];
  }
  list.unshift({
    ...entry,
    id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: new Date().toISOString(),
    ip: "102.89.4.77",
  });
  write(AUDIT_KEY, list);
}

export function useSessionAudit(): AuditEntry[] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(AUDIT_KEY),
    () => null,
  );
  return useMemo(() => {
    try {
      return raw ? (JSON.parse(raw) as AuditEntry[]) : [];
    } catch {
      return [];
    }
  }, [raw]);
}
