"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { Card, CardHeader, StatTile } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money, moneyShort } from "@/lib/format";
import { TXN_STATUSES } from "@/lib/statuses";
import { TRANSACTIONS } from "@/lib/mock/customer";
import { lenderById } from "@/lib/mock/catalogue";
import type { AdminPayment } from "@/lib/mock/admin";
import { useStaff } from "./StaffProvider";
import { FilterBar, FilterSelect, inputCls, MakerChecker, MiniField, ModuleGate, ReadOnlyBadge, staffName, SubHeading } from "./common";
import {
  useAccounts,
  useAllocations,
  useApplications,
  useCustomers,
  useDisbursements,
  useFailedAccounts,
  useInsurers,
  usePayments,
  usePolicies,
  useRefunds,
  useRemittances,
  useThresholds,
} from "./data";
import { patchById } from "./store";

/* ───────── CSV export (real download built from the mock data) ───────── */

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ═══════════════ Virtual accounts ═══════════════ */

export function AccountsPage() {
  const { readOnly, role, audit } = useStaff();
  const [accounts, setAccounts] = useAccounts();
  const [failed, setFailed] = useFailedAccounts();
  const [customers, setCustomers] = useCustomers();
  const [status, setStatus] = useState("");
  const { toast, toastNode } = useToast();
  const canRetry = !readOnly && ["Finance Officer", "Super Administrator"].includes(role);
  const name = (ref: string) => customers.find((c) => c.id === ref);
  const rows = accounts.filter((a) => !status || a.status === status);

  function retry(id: string) {
    const f = failed.find((x) => x.id === id)!;
    const c = name(f.customerRef)!;
    const now = new Date().toISOString();
    // Mock provider: timeouts succeed on retry, data mismatches keep failing
    if (/timeout/i.test(f.lastError)) {
      const digits = c.customerId.replace(/\D/g, "");
      const number = `8024 ${digits.slice(0, 3)} ${digits.slice(3, 6)}`;
      setFailed((list) => list.filter((x) => x.id !== id));
      setAccounts((list) => [
        { id: `va-${Date.now()}`, customerRef: c.id, bankName: "Ardent Microfinance Bank", accountNumber: number, accountName: `Insuro / ${c.name}`, type: c.type, providerRef: `PR-VA-${digits}`, createdAt: now, status: "Active" },
        ...list.filter((a) => a.customerRef !== c.id),
      ]);
      setCustomers((list) => patchById(list, c.id, (x) => ({ virtualAccount: { bankName: "Ardent Microfinance Bank", accountNumber: number, status: "Active" as const }, timeline: [{ title: "Virtual account created on retry", at: now, by: "System" }, ...x.timeline] })));
      audit("Retried virtual account creation", `${c.customerId} ${c.name}`, "Failed", "Active");
      toast(`Account ${number} created for ${c.name}`);
    } else {
      setFailed((list) => patchById(list, id, (x) => ({ retries: x.retries + 1, lastTriedAt: now })));
      audit("Retried virtual account creation", `${c.customerId} ${c.name}`, "Failed", "Failed");
      toast("Still failing. Fix the underlying data with the customer, then retry.");
    }
  }

  return (
    <ModuleGate module="accounts">
      {toastNode}
      <PageHeader
        title="Virtual accounts"
        description="Dedicated collection accounts requested from the payment provider when KYC is approved. They don't hold balances and aren't wallets."
        actions={<ReadOnlyBadge />}
      />
      <Card className="mb-4">
        <CardHeader title={`Failed creations · ${failed.length}`} description="Retried automatically by the system; retry manually once the cause is fixed." />
        {failed.length === 0 ? (
          <p className="text-[12.5px] text-muted">No failed account requests.</p>
        ) : (
          <Table head={["Customer", "Requested", "Retries", "Last error", "Last tried", ""]}>
            {failed.map((f) => {
              const c = name(f.customerRef);
              return (
                <tr key={f.id}>
                  <Td>
                    <Link href={`/admin/customers/${f.customerRef}`} className="font-bold hover:text-brand">{c?.name}</Link>
                    <p className="text-[11px] text-muted">{c?.type}</p>
                  </Td>
                  <Td className="text-muted">{dateTime(f.requestedAt)}</Td>
                  <Td><Badge tone={f.retries >= 3 ? "danger" : "warning"}>{f.retries}</Badge></Td>
                  <Td className="max-w-72 text-red-700">{f.lastError}</Td>
                  <Td className="text-muted">{dateTime(f.lastTriedAt)}</Td>
                  <Td>
                    {canRetry && (
                      <Button size="sm" variant="outline" onClick={() => retry(f.id)}>
                        <RefreshCw size={13} /> Retry
                      </Button>
                    )}
                  </Td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
      <Card>
        <FilterBar>
          <FilterSelect label="Status" value={status} onChange={setStatus} options={["Pending", "Active", "Suspended", "Closed"]} />
        </FilterBar>
        <Table head={["Account name", "Number", "Bank", "Type", "Provider ref", "Created", "Status"]}>
          {rows.map((a) => (
            <tr key={a.id}>
              <Td>
                <Link href={`/admin/customers/${a.customerRef}`} className="font-bold hover:text-brand">{a.accountName}</Link>
              </Td>
              <Td className="font-mono">{a.accountNumber}</Td>
              <Td>{a.bankName}</Td>
              <Td>{a.type}</Td>
              <Td className="font-mono text-[11.5px] text-muted">{a.providerRef}</Td>
              <Td className="text-muted">{date(a.createdAt)}</Td>
              <Td><StatusBadge status={a.status} /></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </ModuleGate>
  );
}

/* ═══════════════ Finance ═══════════════ */

type FTab = "collections" | "unmatched" | "reconciliation" | "refunds" | "disbursements" | "remittances";

const TYPE_COLOR: Record<AdminPayment["type"], string> = {
  "Loan repayment": "bg-ink",
  Premium: "bg-brand",
  Other: "bg-muted/50",
};

export function FinancePage() {
  const { staff, readOnly, role, audit } = useStaff();
  const [payments, setPayments] = usePayments();
  const [refunds, setRefunds] = useRefunds();
  const [allocations, setAllocations] = useAllocations();
  const [disbursements, setDisbursements] = useDisbursements();
  const [, setApps] = useApplications();
  const [remittances] = useRemittances();
  const [insurers] = useInsurers();
  const [policies] = usePolicies();
  const [thresholds] = useThresholds();
  const { toast, toastNode } = useToast();
  const [tab, setTab] = useState<FTab>(role === "Credit Risk Manager" ? "disbursements" : "collections");
  const [allocFor, setAllocFor] = useState<string | null>(null);
  const [target, setTarget] = useState("");
  const [recStatus, setRecStatus] = useState("");
  const [rf, setRf] = useState({ paymentRef: "", amount: "", reason: "" });

  const canFinance = !readOnly && ["Finance Officer", "Super Administrator"].includes(role);
  const unmatched = payments.filter((p) => p.status === "Unmatched");
  const exceptions = payments.filter((p) => p.status === "Exception");
  const pendingAlloc = (ref: string) => allocations.find((a) => a.paymentRef === ref && a.status === "Pending approval");
  const targets = [
    "FAC-MER-0881 · Adaeze Okafor",
    "FAC-LAG-0702 · Okafor Logistics Ltd",
    "FAC-MER-0911 · Ifeoma Chukwu",
    ...policies.filter((p) => p.policyNumber).map((p) => `${p.policyNumber} · ${p.customerName}`),
  ];

  // collections by day
  const days = Array.from(new Set(payments.map((p) => p.date.slice(0, 10)))).sort().reverse();
  const byDay = days.map((d) => {
    const list = payments.filter((p) => p.date.startsWith(d));
    const sums = { "Loan repayment": 0, Premium: 0, Other: 0 } as Record<AdminPayment["type"], number>;
    list.forEach((p) => (sums[p.type] += p.amount));
    return { d, sums, total: list.reduce((s, p) => s + p.amount, 0), count: list.length };
  });
  const maxDay = Math.max(...byDay.map((x) => x.total), 1);
  const totalBy = (t: AdminPayment["type"]) => payments.filter((p) => p.type === t).reduce((s, p) => s + p.amount, 0);

  function allocate(p: AdminPayment) {
    if (!target) return;
    const name = target.split(" · ")[0];
    if (p.amount > thresholds.manualAllocation) {
      setAllocations((list) => [{ id: `al-${Date.now()}`, paymentRef: p.reference, amount: p.amount, target, requestedBy: staff!.id, requestedAt: new Date().toISOString(), status: "Pending approval" }, ...list]);
      audit("Requested manual allocation", p.reference, undefined, `${name} · ${money(p.amount)} · needs second approver`);
      toast(`Above ${money(thresholds.manualAllocation)}: sent for a second approver`);
    } else {
      setPayments((list) => patchById(list, p.id, { status: "Matched", allocatedTo: name }));
      audit("Allocated payment", p.reference, "Unmatched", `Matched → ${name}`);
      toast(`Allocated to ${name}. Receipt sent to the customer.`);
    }
    setAllocFor(null);
    setTarget("");
  }

  return (
    <ModuleGate module="finance">
      {toastNode}
      <PageHeader
        title="Finance"
        description="Every payment is either matched or in the unmatched queue; none disappears. Transactions are never edited or deleted."
        actions={
          <>
            <ReadOnlyBadge />
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadCsv("collections.csv", [["Reference", "Date", "Customer", "Type", "Amount", "Provider ref", "Status", "Allocated to"], ...payments.map((p) => [p.reference, p.date, p.customerName, p.type, p.amount, p.providerRef, p.status, p.allocatedTo ?? ""])])}
            >
              <Download size={13} /> Collections CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadCsv("unmatched-payments.csv", [["Reference", "Date", "Sender", "Amount", "Provider ref"], ...unmatched.map((p) => [p.reference, p.date, p.sender, p.amount, p.providerRef])])}
            >
              <Download size={13} /> Unmatched CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadCsv("transactions.csv", [["Reference", "Date", "Type", "Direction", "Amount", "Provider", "Provider ref", "Related to", "Settlement", "Status"], ...TRANSACTIONS.map((t) => [t.reference, t.date, t.type, t.direction, t.amount, t.provider, t.providerRef, t.relatedTo ?? "", t.settlement, t.status])])}
            >
              <Download size={13} /> Transactions CSV
            </Button>
          </>
        }
      />
      {role === "Credit Risk Manager" && (
        <Notice className="mb-4">Your role approves disbursements here but can&apos;t change finance records.</Notice>
      )}
      <Tabs<FTab>
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "collections", label: "Collections" },
          { value: "unmatched", label: "Unmatched", count: unmatched.length },
          { value: "reconciliation", label: "Reconciliation", count: exceptions.length },
          { value: "refunds", label: "Refunds", count: refunds.filter((r) => r.status === "Pending approval").length },
          { value: "disbursements", label: "Disbursement approvals", count: disbursements.filter((d) => d.status === "Pending approval").length },
          { value: "remittances", label: "Premium remittances" },
        ]}
      />

      {tab === "collections" && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <StatTile tone="dark" label="Loan repayments" value={moneyShort(totalBy("Loan repayment"))} />
            <StatTile tone="orange" label="Premiums" value={moneyShort(totalBy("Premium"))} />
            <StatTile label="Other / unidentified" value={moneyShort(totalBy("Other"))} />
          </div>
          <Card>
            <CardHeader title="Payments received by day" description="Stacked by type." />
            <div className="mb-4 flex flex-wrap gap-4 text-[11.5px] font-semibold text-muted">
              {(Object.keys(TYPE_COLOR) as AdminPayment["type"][]).map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-full ${TYPE_COLOR[t]}`} /> {t}</span>
              ))}
            </div>
            <ul className="space-y-2.5">
              {byDay.map((x) => (
                <li key={x.d} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-[12px] font-semibold text-ink">{date(`${x.d}T12:00:00.000Z`)}</span>
                  <span className="flex h-4 flex-1 overflow-hidden rounded-full bg-canvas">
                    <span className="flex h-full" style={{ width: `${(x.total / maxDay) * 100}%` }}>
                      {(Object.keys(TYPE_COLOR) as AdminPayment["type"][]).map((t) =>
                        x.sums[t] ? <span key={t} title={`${t}: ${money(x.sums[t])}`} className={`h-full ${TYPE_COLOR[t]}`} style={{ width: `${(x.sums[t] / x.total) * 100}%` }} /> : null,
                      )}
                    </span>
                  </span>
                  <span className="w-28 shrink-0 text-right text-[12px] font-extrabold text-ink">{money(x.total)}</span>
                  <span className="hidden w-14 shrink-0 text-right text-[11px] text-muted sm:block">{x.count} pmt{x.count > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="mt-4">
            <CardHeader title="All payments" />
            <Table head={["Reference", "Date", "Customer", "Type", "Amount", "Allocated to", "Status"]}>
              {payments.map((p) => (
                <tr key={p.id}>
                  <Td className="font-mono text-[12px]">{p.reference}</Td>
                  <Td className="text-muted">{dateTime(p.date)}</Td>
                  <Td>{p.customerName}</Td>
                  <Td>{p.type}</Td>
                  <Td className="font-bold">{money(p.amount)}</Td>
                  <Td className="text-muted">{p.allocatedTo ?? "—"}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                </tr>
              ))}
            </Table>
          </Card>
        </>
      )}

      {tab === "unmatched" && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Unmatched payments" description={`No balance changes until allocated. Allocations above ${money(thresholds.manualAllocation)} need a second approver.`} />
            {unmatched.length === 0 ? (
              <EmptyState title="Queue is clear" description="Every payment is matched." />
            ) : (
              <ul className="space-y-3">
                {unmatched.map((p) => {
                  const pending = pendingAlloc(p.reference);
                  const refund = refunds.find((r) => r.paymentRef === p.reference && r.status === "Pending approval");
                  return (
                    <li key={p.id} className="rounded-2xl border border-line p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-[15px] font-extrabold text-ink">{money(p.amount)}</p>
                          <p className="text-[12px] text-muted">{p.sender} · {p.providerRef} · {dateTime(p.date)}</p>
                          {p.customerRef && <p className="text-[12px]">Account holder: <Link href={`/admin/customers/${p.customerRef}`} className="font-bold underline">{p.customerName}</Link></p>}
                        </div>
                        {pending ? (
                          <Badge tone="warning">Allocation pending approval</Badge>
                        ) : refund ? (
                          <Badge tone="warning">Refund pending approval</Badge>
                        ) : canFinance ? (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => { setAllocFor(allocFor === p.id ? null : p.id); setTarget(""); }}>Allocate</Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setRefunds((list) => [{ id: `rf-${Date.now()}`, paymentRef: p.reference, customerName: p.customerName, amount: p.amount, reason: "Marked for refund from the unmatched queue", requestedBy: staff!.id, requestedAt: new Date().toISOString(), status: "Pending approval" }, ...list]);
                                audit("Requested refund", p.reference, undefined, money(p.amount));
                                toast("Refund request created. Another finance officer must approve it.");
                              }}
                            >
                              Mark for refund
                            </Button>
                          </div>
                        ) : null}
                      </div>
                      {allocFor === p.id && (
                        <div className="mt-3 flex flex-wrap items-end gap-2 rounded-2xl bg-canvas p-3">
                          <MiniField label="Allocate to loan facility or policy" className="min-w-64 flex-1">
                            <select value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls}>
                              <option value="">Choose…</option>
                              {targets.map((t) => <option key={t}>{t}</option>)}
                            </select>
                          </MiniField>
                          <Button disabled={!target} onClick={() => allocate(p)}>
                            {p.amount > thresholds.manualAllocation ? "Request allocation" : "Allocate"}
                          </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title="Allocations awaiting second approver" />
            {allocations.length === 0 ? (
              <p className="text-[12.5px] text-muted">None.</p>
            ) : (
              <Table head={["Payment", "Amount", "Target", "Requested by", "Approval"]}>
                {allocations.map((a) => (
                  <tr key={a.id}>
                    <Td className="font-mono text-[12px]">{a.paymentRef}</Td>
                    <Td className="font-bold">{money(a.amount)}</Td>
                    <Td>{a.target}</Td>
                    <Td>{staffName(a.requestedBy)}<p className="text-[11px] text-muted">{dateTime(a.requestedAt)}</p></Td>
                    <Td>
                      <MakerChecker
                        status={a.status}
                        requestedBy={a.requestedBy}
                        approverRoles={["Finance Officer", "Super Administrator"]}
                        onApprove={() => {
                          setAllocations((list) => patchById(list, a.id, { status: "Approved" }));
                          setPayments((list) => list.map((p) => (p.reference === a.paymentRef ? { ...p, status: "Matched" as const, allocatedTo: a.target.split(" · ")[0] } : p)));
                          audit("Approved manual allocation", a.paymentRef, "Unmatched", `Matched → ${a.target}`);
                          toast("Allocation approved");
                        }}
                      />
                    </Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </div>
      )}

      {tab === "reconciliation" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {TXN_STATUSES.map((s) => (
              <button key={s} type="button" onClick={() => setRecStatus(recStatus === s ? "" : s)} className={`rounded-2xl border p-4 text-left transition ${recStatus === s ? "border-ink bg-surface" : "border-line bg-surface hover:border-muted"}`}>
                <p className="text-[11.5px] font-semibold text-muted">{s}</p>
                <p className="font-display text-[24px] font-extrabold text-ink">{payments.filter((p) => p.status === s).length}</p>
              </button>
            ))}
          </div>
          <Card>
            <CardHeader title={recStatus ? `${recStatus} payments` : "Exceptions to clear"} description="A payment is only marked paid once it's matched and reconciled with the provider's record." />
            {(() => {
              const list = recStatus ? payments.filter((p) => p.status === recStatus) : exceptions;
              if (list.length === 0) return <p className="text-[12.5px] text-muted">Nothing here.</p>;
              return (
                <Table head={["Reference", "Customer", "Amount", "Allocated to", "Reason", "Status", ""]}>
                  {list.map((p) => (
                    <tr key={p.id}>
                      <Td className="font-mono text-[12px]">{p.reference}</Td>
                      <Td>{p.customerName}</Td>
                      <Td className="font-bold">{money(p.amount)}</Td>
                      <Td className="text-muted">{p.allocatedTo ?? "—"}</Td>
                      <Td className="max-w-64 text-[12px] text-red-700">{p.exceptionReason ?? ""}</Td>
                      <Td><StatusBadge status={p.status} /></Td>
                      <Td>
                        {canFinance && (p.status === "Exception" || p.status === "Matched") && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setPayments((l) => patchById(l, p.id, { status: "Reconciled", exceptionReason: undefined }));
                              audit(p.status === "Exception" ? "Cleared reconciliation exception" : "Marked reconciled", p.reference, p.status, "Reconciled");
                              toast("Marked reconciled against the provider record");
                            }}
                          >
                            {p.status === "Exception" ? "Clear exception" : "Mark reconciled"}
                          </Button>
                        )}
                      </Td>
                    </tr>
                  ))}
                </Table>
              );
            })()}
          </Card>
        </div>
      )}

      {tab === "refunds" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Refund requests" description="Created by one finance officer, approved by another. Approval creates a linked reversal entry." />
            <Table head={["Payment", "Customer", "Amount", "Reason", "Requested by", "Approval", "Reversal"]}>
              {refunds.map((r) => (
                <tr key={r.id}>
                  <Td className="font-mono text-[12px]">{r.paymentRef}</Td>
                  <Td>{r.customerName}</Td>
                  <Td className="font-bold">{money(r.amount)}</Td>
                  <Td className="max-w-56 text-[12px]">{r.reason}</Td>
                  <Td>{staffName(r.requestedBy)}<p className="text-[11px] text-muted">{date(r.requestedAt)}</p></Td>
                  <Td>
                    {r.status === "Pending approval" ? (
                      <MakerChecker
                        status={r.status}
                        requestedBy={r.requestedBy}
                        approverRoles={["Finance Officer", "Super Administrator"]}
                        onApprove={() => {
                          const rev = `TXN-R${Date.now().toString().slice(-5)}`;
                          setRefunds((list) => patchById(list, r.id, { status: "Approved", approvedBy: staff!.id, reversalRef: rev }));
                          setPayments((list) => list.map((p) => (p.reference === r.paymentRef ? { ...p, status: "Reversed" as const, allocatedTo: `Refunded · ${rev}` } : p)));
                          audit("Approved refund", r.paymentRef, "Pending approval", `Approved · reversal ${rev}`);
                          toast(`Refund approved. Reversal ${rev} linked to ${r.paymentRef}.`);
                        }}
                        onReject={() => {
                          setRefunds((list) => patchById(list, r.id, { status: "Rejected", approvedBy: staff!.id }));
                          audit("Rejected refund", r.paymentRef, "Pending approval", "Rejected");
                        }}
                      />
                    ) : (
                      <span className="text-[12px]"><StatusBadge status={r.status} />{r.approvedBy && <span className="mt-1 block text-[11px] text-muted">by {staffName(r.approvedBy)}</span>}</span>
                    )}
                  </Td>
                  <Td className="font-mono text-[12px]">{r.reversalRef ?? "—"}</Td>
                </tr>
              ))}
            </Table>
          </Card>
          {canFinance && (
            <Card>
              <CardHeader title="New refund request" />
              <div className="space-y-3">
                <MiniField label="Payment">
                  <select value={rf.paymentRef} onChange={(e) => { const p = payments.find((x) => x.reference === e.target.value); setRf({ ...rf, paymentRef: e.target.value, amount: p ? String(p.amount) : "" }); }} className={inputCls}>
                    <option value="">Choose…</option>
                    {payments.filter((p) => p.status !== "Reversed").map((p) => <option key={p.id} value={p.reference}>{p.reference} · {money(p.amount)} · {p.customerName}</option>)}
                  </select>
                </MiniField>
                <MiniField label="Amount (₦)"><input inputMode="numeric" value={rf.amount} onChange={(e) => setRf({ ...rf, amount: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                <MiniField label="Reason"><textarea rows={3} value={rf.reason} onChange={(e) => setRf({ ...rf, reason: e.target.value })} className={`${inputCls} h-auto py-2`} /></MiniField>
                <Button
                  disabled={!rf.paymentRef || !rf.amount || !rf.reason.trim()}
                  onClick={() => {
                    const p = payments.find((x) => x.reference === rf.paymentRef)!;
                    setRefunds((list) => [{ id: `rf-${Date.now()}`, paymentRef: rf.paymentRef, customerName: p.customerName, amount: Number(rf.amount), reason: rf.reason.trim(), requestedBy: staff!.id, requestedAt: new Date().toISOString(), status: "Pending approval" }, ...list]);
                    audit("Requested refund", rf.paymentRef, undefined, money(Number(rf.amount)));
                    setRf({ paymentRef: "", amount: "", reason: "" });
                    toast("Refund request created");
                  }}
                >
                  Create request
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "disbursements" && (
        <Card>
          <CardHeader title="Disbursement approvals" description="Recorded by credit operations after the lender confirms; approved by the Credit Risk Manager." />
          <Table head={["Application", "Customer", "Lender", "Amount", "Recorded by", "Approval"]}>
            {disbursements.map((d) => (
              <tr key={d.id}>
                <Td><Link href={`/admin/credit/${d.applicationId}`} className="font-bold hover:text-brand">{d.reference}</Link></Td>
                <Td>{d.customerName}</Td>
                <Td>{lenderById(d.lenderId)?.name}</Td>
                <Td className="font-bold">{money(d.amount)}</Td>
                <Td>{staffName(d.requestedBy)}<p className="text-[11px] text-muted">{dateTime(d.requestedAt)}</p></Td>
                <Td>
                  {d.status === "Pending approval" ? (
                    <MakerChecker
                      status={d.status}
                      requestedBy={d.requestedBy}
                      approverRoles={["Credit Risk Manager", "Super Administrator"]}
                      approveLabel="Approve disbursement"
                      onApprove={() => {
                        const now = new Date().toISOString();
                        setDisbursements((list) => patchById(list, d.id, { status: "Approved", approvedBy: staff!.id }));
                        setApps((list) =>
                          patchById(list, d.applicationId, (x) => ({
                            status: "Disbursed" as const,
                            disbursement: x.disbursement ? { ...x.disbursement, approvedBy: staff!.name, approvedAt: now } : x.disbursement,
                            timeline: [{ title: "Disbursement approved · facility created", at: now, by: staff!.name }, ...x.timeline],
                          })),
                        );
                        audit("Approved disbursement", d.reference, "Pending approval", "Approved");
                        toast("Disbursement approved");
                      }}
                    />
                  ) : (
                    <span><StatusBadge status={d.status} />{d.approvedBy && <span className="mt-1 block text-[11px] text-muted">by {staffName(d.approvedBy)}</span>}</span>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
      )}

      {tab === "remittances" && (
        <Card>
          <CardHeader title="Premium remittances" description="Amounts remitted to each insurer, traceable to the policies they cover." />
          <Table head={["Reference", "Insurer", "Amount", "Date", "Policies", "Recorded by"]}>
            {remittances.map((r) => (
              <tr key={r.id}>
                <Td className="font-mono text-[12px]">{r.reference}</Td>
                <Td>{insurers.find((i) => i.id === r.insurerId)?.name}</Td>
                <Td className="font-bold">{money(r.amount)}</Td>
                <Td className="text-muted">{date(r.date)}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    {r.policies.map((pid) => {
                      const p = policies.find((x) => x.id === pid);
                      return (
                        <Link key={pid} href={`/admin/policies/${pid}`} className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-bold hover:bg-line">
                          {p?.policyNumber ?? pid}
                        </Link>
                      );
                    })}
                  </div>
                </Td>
                <Td>{r.by}</Td>
              </tr>
            ))}
          </Table>
          <div className="mt-4">
            <SubHeading>Totals by insurer</SubHeading>
            <ul className="flex flex-wrap gap-2">
              {insurers.map((i) => {
                const t = remittances.filter((r) => r.insurerId === i.id).reduce((s, r) => s + r.amount, 0);
                return t ? <li key={i.id} className="rounded-xl bg-canvas px-3 py-2 text-[12px]"><span className="font-bold">{i.short}</span> · {money(t)}</li> : null;
              })}
            </ul>
          </div>
        </Card>
      )}
    </ModuleGate>
  );
}
