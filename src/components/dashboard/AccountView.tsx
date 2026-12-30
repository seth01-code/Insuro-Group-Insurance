"use client";

import Link from "next/link";
import { CreditCard, Info, Umbrella } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { CopyButton, useToast } from "@/components/ui/Interactive";
import { Notice, PageHeader } from "@/components/ui/Layout";
import { dateTime } from "@/lib/format";
import { AccountCard } from "./cards";
import { ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

export default function AccountView() {
  const { verified, account, profile } = useCustomer();
  const { toast, toastNode } = useToast();
  if (!profile) return null;

  return (
    <div>
      {toastNode}
      <PageHeader
        eyebrow="My account"
        title="Your virtual account"
        description={`A dedicated account number for ${profile.kind === "business" ? "this business" : "you"}. Pay loan repayments and insurance premiums into it by bank transfer from any Nigerian bank.`}
      />
      {!verified ? (
        <ServiceLock service="Your virtual account" />
      ) : !account ? (
        <Notice tone="info" title="We're creating your account…">
          Your verification is approved and we&apos;ve asked our payment provider for your account. It usually appears within a few minutes. If it fails, we retry automatically and our finance team is alerted.
        </Notice>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <AccountCard
              account={account}
              onShared={(how) => toast(how === "shared" ? "Payment instructions shared" : "Payment instructions copied")}
            />
            <Notice tone="info" title="This is a collection account">
              It receives payments for your loans and policies. It doesn&apos;t hold money for you, and it isn&apos;t a savings or deposit account. Each payment is applied to the loan or policy it&apos;s meant for.
            </Notice>
          </div>
          <div className="space-y-6 lg:col-span-3">
            <Card>
              <CardHeader title="Account details" />
              <KeyValue
                items={[
                  { label: "Bank", value: account.bankName },
                  {
                    label: "Account number",
                    value: (
                      <span className="inline-flex items-center gap-1">
                        {account.accountNumber}
                        <CopyButton variant="icon" value={account.accountNumber.replace(/\s/g, "")} label="Copy account number" />
                      </span>
                    ),
                  },
                  { label: "Account name", value: account.accountName },
                  { label: "Account type", value: account.accountType },
                  { label: "Provider reference", value: account.providerRef },
                  { label: "Created", value: dateTime(account.createdAt) },
                  { label: "Status", value: <StatusBadge status={account.status} /> },
                  { label: "Profile", value: `${profile.name} · ${profile.customerId}` },
                ]}
              />
            </Card>
            <Card>
              <CardHeader title="How to pay" description="Always add the payment reference so we can apply your money to the right loan or policy straight away." />
              <ol className="space-y-4">
                {[
                  {
                    icon: CreditCard,
                    title: "Loan repayment",
                    body: (
                      <>
                        Open the loan in <Link href="/dashboard/credit" className="font-bold text-ink underline-offset-4 hover:underline">Credit</Link>, copy its repayment reference (for example <strong>FAC-MER-0881</strong>) and use it as the transfer narration.
                      </>
                    ),
                  },
                  {
                    icon: Umbrella,
                    title: "Insurance premium",
                    body: (
                      <>
                        Select a quote in <Link href="/dashboard/insurance" className="font-bold text-ink underline-offset-4 hover:underline">Insurance</Link>; checkout shows a unique premium reference. Premiums are paid in full.
                      </>
                    ),
                  },
                  {
                    icon: Info,
                    title: "Forgot the reference?",
                    body: "The payment still arrives safely. It goes to our finance team, who apply it manually and may contact you. It won't change any loan or policy until it's applied.",
                  },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
                        <Icon size={17} />
                      </span>
                      <span>
                        <span className="block text-[13px] font-extrabold text-ink">{s.title}</span>
                        <span className="mt-0.5 block text-[12.5px] leading-relaxed text-muted">{s.body}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
