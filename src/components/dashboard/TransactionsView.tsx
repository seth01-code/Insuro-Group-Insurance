"use client";

import clsx from "clsx";
import { useMemo, useState } from "react";
import { Download, FileDown, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Interactive";
import { EmptyState, Notice, PageHeader, Table, Td } from "@/components/ui/Layout";
import { date, dateTime, money } from "@/lib/format";
import type { Transaction } from "@/lib/mock/customer";
import { csvRow, downloadText } from "./helpers";
import { useCustomer } from "./useCustomer";

const TYPES: Transaction["type"][] = ["Loan repayment", "Premium", "Disbursement", "Refund", "Reversal", "Unallocated"];

function receipt(t: Transaction, profileName: string, customerId: string) {
  return [
    "Insuro payment receipt",
    "======================",
    `Receipt for: ${profileName} (${customerId})`,
    `Reference: ${t.reference}`,
    `Date: ${dateTime(t.date)}`,
    `Type: ${t.type} (${t.direction.toLowerCase()})`,
    `Amount: ${money(t.amount)}`,
    `Applied to: ${t.relatedTo ?? "Not yet allocated"}`,
    `Provider: ${t.provider} · ${t.providerRef}`,
    `Settlement: ${t.settlement}`,
    `Reconciliation: ${t.status}`,
    "",
    t.description,
  ].join("\n");
}

export default function TransactionsView() {
  const { data, profile } = useCustomer();
  const { toast, toastNode } = useToast();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const all = useMemo(() => [...data.transactions].sort((a, b) => b.date.localeCompare(a.date)), [data.transactions]);
  const rows = all.filter((t) => {
    if (type && t.type !== type) return false;
    if (from && t.date.slice(0, 10) < from) return false;
    if (to && t.date.slice(0, 10) > to) return false;
    if (q) {
      const s = q.toLowerCase();
      if (![t.reference, t.providerRef, t.description, t.relatedTo ?? ""].some((x) => x.toLowerCase().includes(s))) return false;
    }
    return true;
  });
  if (!profile) return null;

  const credits = rows.filter((t) => t.direction === "Credit").reduce((s, t) => s + t.amount, 0);
  const debits = rows.filter((t) => t.direction === "Debit").reduce((s, t) => s + t.amount, 0);
  const unmatched = all.filter((t) => t.status === "Unmatched");

  function statement() {
    const lines = [
      csvRow(["Statement for", profile!.name, profile!.customerId]),
      csvRow(["Period", from || "All", to || "All"]),
      "",
      csvRow(["Date", "Reference", "Type", "Direction", "Amount (NGN)", "Applied to", "Provider reference", "Status", "Description"]),
      ...rows.map((t) => csvRow([date(t.date), t.reference, t.type, t.direction, t.amount, t.relatedTo ?? "", t.providerRef, t.status, t.description])),
    ];
    downloadText(`insuro-statement-${profile!.customerId}.csv`, lines.join("\n"), "text/csv");
    toast("Statement downloaded");
  }

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        eyebrow="Transactions"
        title="Payment history"
        description="Every payment into your virtual account, every disbursement and every refund. Records are never edited or deleted; corrections appear as linked reversals."
        actions={
          <Button variant="dark" onClick={statement} disabled={rows.length === 0}>
            <FileDown size={15} /> Download statement
          </Button>
        }
      />

      {unmatched.length > 0 && (
        <Notice tone="warning" title={`${unmatched.length} payment${unmatched.length > 1 ? " is" : "s are"} being allocated`}>
          We received {unmatched.map((t) => money(t.amount)).join(", ")} without a reference we could match. Our finance team will apply it to the right loan or policy and notify you. Nothing changes on your loans or policies until it&apos;s applied.
        </Notice>
      )}

      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input label="Search" placeholder="Reference or description" value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value)} options={TYPES} placeholder="All types" />
          <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[12px] text-muted">
          <span><strong className="text-ink">{rows.length}</strong> transactions</span>
          <span>In: <strong className="text-ink">{money(credits)}</strong></span>
          <span>Out: <strong className="text-ink">{money(debits)}</strong></span>
        </div>
        <div className="mt-5">
          {rows.length === 0 ? (
            <EmptyState title={all.length ? "No transactions match these filters" : "No transactions yet"} description={all.length ? undefined : "Payments into your virtual account will appear here."} className="py-10" />
          ) : (
            <Table head={["Date", "Reference", "Type", "Applied to", "Amount", "Status", ""]}>
              {rows.map((t) => {
                const linked = t.relatedTo && all.find((x) => x.reference === t.relatedTo);
                return (
                  <tr key={t.id}>
                    <Td className="whitespace-nowrap text-muted">{date(t.date)}</Td>
                    <Td>
                      <span className="font-bold">{t.reference}</span>
                      <span className="block max-w-64 truncate text-[11px] text-muted" title={t.description}>{t.description}</span>
                    </Td>
                    <Td>{t.type}</Td>
                    <Td className="text-muted">
                      {linked ? <span className="inline-flex items-center gap-1"><Info size={12} /> Linked to {t.relatedTo}</span> : t.relatedTo ?? "—"}
                    </Td>
                    <Td className={clsx("font-extrabold whitespace-nowrap", t.direction === "Credit" ? "text-emerald-700" : "text-ink")}>
                      {t.direction === "Credit" ? "+" : "−"}{money(t.amount)}
                    </Td>
                    <Td><StatusBadge status={t.status} /></Td>
                    <Td>
                      <button
                        type="button"
                        aria-label={`Download receipt ${t.reference}`}
                        onClick={() => {
                          downloadText(`receipt-${t.reference}.txt`, receipt(t, profile.name, profile.customerId));
                          toast("Receipt downloaded");
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] font-bold text-ink hover:bg-canvas"
                      >
                        <Download size={13} /> Receipt
                      </button>
                    </Td>
                  </tr>
                );
              })}
            </Table>
          )}
        </div>
      </Card>
    </div>
  );
}
