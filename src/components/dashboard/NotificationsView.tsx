"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { Bell, CreditCard, Landmark, Lock, ShieldCheck, Umbrella, UserCheck, Wallet } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { EmptyState, PageHeader } from "@/components/ui/Layout";
import { dateTime } from "@/lib/format";
import type { Notification } from "@/lib/mock/customer";
import { useCustomer, useReadNotifications } from "./useCustomer";

const ICONS: Record<Notification["kind"], typeof Bell> = {
  kyc: UserCheck,
  account: Landmark,
  credit: CreditCard,
  payment: Wallet,
  insurance: Umbrella,
  claim: ShieldCheck,
  security: Lock,
};

type Channel = "email" | "inApp" | "sms";

interface Pref {
  key: string;
  label: string;
  desc: string;
  channels: Channel[];
  /** Transactional or legally required: cannot be switched off */
  locked?: boolean;
}

const PREFS: Pref[] = [
  { key: "security", label: "Security and sign-in", desc: "OTP codes, new sign-ins, password and phone changes", channels: ["email", "inApp", "sms"], locked: true },
  { key: "kyc", label: "Verification results", desc: "KYC submitted, approved, rejected or more information needed", channels: ["email", "inApp"], locked: true },
  { key: "payments", label: "Payments and receipts", desc: "Payment received, receipts, refunds", channels: ["email", "inApp"], locked: true },
  { key: "credit", label: "Loan updates", desc: "Status changes, document requests, offers, disbursement", channels: ["email", "inApp"], locked: true },
  { key: "reminders", label: "Repayment reminders", desc: "Repayments due soon and overdue", channels: ["email", "inApp", "sms"] },
  { key: "insurance", label: "Policies and renewals", desc: "Quotes ready, policy issued, renewal reminders", channels: ["email", "inApp", "sms"] },
  { key: "claims", label: "Claim updates", desc: "Claim submitted and every status change", channels: ["email", "inApp"], locked: true },
  { key: "marketing", label: "News and offers", desc: "New products and promotions. Only with your marketing consent.", channels: ["email"] },
];

const CHANNEL_LABEL: Record<Channel, string> = { email: "Email", inApp: "In-app", sms: "SMS" };

export default function NotificationsView() {
  const { data } = useCustomer();
  const { readIds, markRead } = useReadNotifications();
  const { toast, toastNode } = useToast();
  const [tab, setTab] = useState<"inbox" | "prefs">("inbox");
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [prefs, setPrefs] = useState<Record<string, Record<Channel, boolean>>>(() =>
    Object.fromEntries(
      PREFS.map((p) => [p.key, { email: p.key !== "marketing", inApp: true, sms: p.channels.includes("sms") && p.locked === true }]),
    ),
  );

  const isRead = (n: Notification) => n.read || readIds.has(n.id);
  const list = [...data.notifications].sort((a, b) => b.at.localeCompare(a.at)).filter((n) => filter === "all" || !isRead(n));
  const unread = data.notifications.filter((n) => !isRead(n));

  return (
    <div>
      {toastNode}
      <PageHeader
        eyebrow="Notifications"
        title="Updates"
        description="Everything we've told you by email, SMS and in the app, plus your preferences."
        actions={
          tab === "inbox" && unread.length > 0 && (
            <Button variant="outline" onClick={() => markRead(unread.map((n) => n.id))}>Mark all as read</Button>
          )
        }
      />
      <Tabs
        tabs={[
          { value: "inbox", label: "Inbox", count: unread.length },
          { value: "prefs", label: "Preferences" },
        ]}
        value={tab}
        onChange={setTab}
        className="mb-6"
      />

      {tab === "inbox" ? (
        <Card>
          <div className="mb-4 flex gap-2">
            {(["all", "unread"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={clsx("rounded-full px-3.5 py-1.5 text-[12px] font-bold capitalize", filter === f ? "bg-night text-white dark:bg-ink dark:text-page" : "bg-canvas text-muted hover:text-ink")}
              >
                {f}
              </button>
            ))}
          </div>
          {list.length === 0 ? (
            <EmptyState icon={<Bell size={20} />} title={filter === "unread" ? "You're all caught up" : "No notifications yet"} className="py-10" />
          ) : (
            <ul className="divide-y divide-line">
              {list.map((n) => {
                const Icon = ICONS[n.kind];
                const read = isRead(n);
                const inner = (
                  <>
                    <span className={clsx("flex h-10 w-10 shrink-0 items-center justify-center rounded-full", read ? "bg-canvas text-muted" : "bg-brand text-white")}>
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={clsx("text-[13px] text-ink", read ? "font-semibold" : "font-extrabold")}>{n.title}</span>
                        {!read && <span className="h-2 w-2 rounded-full bg-brand" aria-label="Unread" />}
                      </span>
                      <span className="mt-0.5 block text-[12.5px] leading-relaxed text-muted">{n.body}</span>
                      <span className="mt-1 block text-[11px] text-muted">{dateTime(n.at)}</span>
                    </span>
                  </>
                );
                return (
                  <li key={n.id}>
                    {n.href ? (
                      <Link href={n.href} onClick={() => markRead([n.id])} className="-mx-2 flex gap-4 rounded-2xl px-2 py-4 transition hover:bg-canvas">
                        {inner}
                      </Link>
                    ) : (
                      <button type="button" onClick={() => markRead([n.id])} className="-mx-2 flex w-full gap-4 rounded-2xl px-2 py-4 text-left hover:bg-canvas">
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      ) : (
        <Card>
          <CardHeader title="How we contact you" description="Transactional and legally required messages can't be switched off, so you never miss a security code, receipt or decision." />
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[560px] text-left text-[12.5px]">
              <thead>
                <tr className="border-y border-line bg-canvas/60 text-[11px] font-bold tracking-wide text-muted uppercase">
                  <th className="px-5 py-2.5 sm:pl-6">Category</th>
                  {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => (
                    <th key={c} className="px-3 py-2.5 text-center">{CHANNEL_LABEL[c]}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {PREFS.map((p) => (
                  <tr key={p.key}>
                    <td className="px-5 py-3.5 sm:pl-6">
                      <span className="flex items-center gap-1.5 font-bold text-ink">
                        {p.label} {p.locked && <Lock size={12} className="text-muted" aria-label="Always on" />}
                      </span>
                      <span className="block text-[11.5px] text-muted">{p.desc}</span>
                    </td>
                    {(Object.keys(CHANNEL_LABEL) as Channel[]).map((c) => {
                      const available = p.channels.includes(c);
                      const on = available && (p.locked || prefs[p.key][c]);
                      return (
                        <td key={c} className="px-3 py-3.5 text-center">
                          {available ? (
                            <input
                              type="checkbox"
                              aria-label={`${p.label} by ${CHANNEL_LABEL[c]}`}
                              checked={on}
                              disabled={p.locked}
                              onChange={(e) => setPrefs((x) => ({ ...x, [p.key]: { ...x[p.key], [c]: e.target.checked } }))}
                              className="h-4.5 w-4.5 accent-brand disabled:opacity-60"
                            />
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => toast("Preferences saved")}>Save preferences</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
