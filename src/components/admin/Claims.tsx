"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, FileText, Send } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money } from "@/lib/format";
import { CLAIM_STATUSES, type ClaimStatus } from "@/lib/statuses";
import { STAFF_DIRECTORY } from "@/lib/staff-auth";
import type { AdminClaim } from "@/lib/mock/admin";
import { useStaff } from "./StaffProvider";
import { ageDays, FilterBar, FilterSelect, inputCls, MiniField, ModuleGate, ReadOnlyBadge, SearchBox, SubHeading } from "./common";
import { useClaims, useInsurers, usePolicies, useProducts, useThresholds } from "./data";
import { patchById } from "./store";

const CLAIM_OFFICERS = STAFF_DIRECTORY.filter((s) => s.role === "Insurance Claims Officer").map((s) => s.name);
const AGE_BANDS = ["0–7 days", "8–30 days", "Over 30 days"] as const;

export function ClaimsQueue() {
  const [claims] = useClaims();
  const [insurers] = useInsurers();
  const [products] = useProducts();
  const [thresholds, setThresholds] = useThresholds();
  const [view, setView] = useState<"all" | "stale">("all");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [insurer, setInsurer] = useState("");
  const [product, setProduct] = useState("");
  const [age, setAge] = useState("");
  const [officer, setOfficer] = useState("");
  const n = thresholds.claimNoUpdateDays;

  const isStale = (c: AdminClaim) => c.status !== "Closed" && ageDays(c.lastInsurerUpdate ?? c.createdAt) > n;
  const rows = claims.filter((c) => {
    const a = ageDays(c.createdAt);
    return (
      (view === "all" || isStale(c)) &&
      (!status || c.status === status) &&
      (!insurer || insurers.find((i) => i.id === c.insurerId)?.short === insurer) &&
      (!product || products.find((p) => p.id === c.productId)?.name === product) &&
      (!officer || c.assignedTo === officer) &&
      (!age || (age === "0–7 days" ? a <= 7 : age === "8–30 days" ? a > 7 && a <= 30 : a > 30)) &&
      (!q || `${c.reference} ${c.customerName}`.toLowerCase().includes(q.toLowerCase()))
    );
  });

  return (
    <ModuleGate module="claims">
      <PageHeader
        title="Claims"
        description="Insuro handles submission, communication and tracking. The insurer alone decides."
        actions={<ReadOnlyBadge />}
      />
      <Tabs
        className="mb-4"
        value={view}
        onChange={setView}
        tabs={[
          { value: "all", label: "All claims", count: claims.length },
          { value: "stale", label: `No insurer update > ${n} days`, count: claims.filter(isStale).length },
        ]}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Reference or customer" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={CLAIM_STATUSES} />
          <FilterSelect label="Insurer" value={insurer} onChange={setInsurer} options={insurers.map((i) => i.short)} />
          <FilterSelect label="Product" value={product} onChange={setProduct} options={products.map((p) => p.name)} />
          <FilterSelect label="Age" value={age} onChange={setAge} options={AGE_BANDS} />
          <FilterSelect label="Officer" value={officer} onChange={setOfficer} options={CLAIM_OFFICERS} />
          {view === "stale" && (
            <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted">
              N =
              <input
                type="number"
                min={1}
                value={n}
                onChange={(e) => setThresholds({ ...thresholds, claimNoUpdateDays: Math.max(1, Number(e.target.value) || 1) })}
                className="h-10 w-20 rounded-full border border-line bg-surface px-3 text-[12px] text-ink outline-none"
              />
              days
            </label>
          )}
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="No claims in this view" />
        ) : (
          <Table head={["Reference", "Customer", "Insurer", "Amount", "Age", "At stage", "Last insurer update", "Officer", "Status"]}>
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/claims/${c.id}`} className="font-bold hover:text-brand">{c.reference}</Link>
                  <p className="text-[11px] text-muted">{c.category}</p>
                </Td>
                <Td>{c.customerName}</Td>
                <Td>{insurers.find((i) => i.id === c.insurerId)?.short}</Td>
                <Td>{money(c.amount)}</Td>
                <Td>{ageDays(c.createdAt)} d</Td>
                <Td>{ageDays(c.stageSince)} d</Td>
                <Td className={isStale(c) ? "font-bold text-red-700" : "text-muted"}>
                  {c.lastInsurerUpdate ? `${ageDays(c.lastInsurerUpdate)} d ago` : "None yet"}
                </Td>
                <Td>{c.assignedTo}</Td>
                <Td><StatusBadge status={c.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

export function ClaimDetail({ id }: { id: string }) {
  const { staff, readOnly, role, audit } = useStaff();
  const [claims, setClaims] = useClaims();
  const [policies] = usePolicies();
  const [insurers] = useInsurers();
  const [products] = useProducts();
  const { toast, toastNode } = useToast();
  const [checked, setChecked] = useState<string[]>([]);
  const [missing, setMissing] = useState("");
  const [route, setRoute] = useState<"Email" | "Portal">("Email");
  const [upd, setUpd] = useState({ status: "Insurer assessing" as ClaimStatus, note: "" });
  const [dec, setDec] = useState({ outcome: "Approved" as "Approved" | "Partially approved" | "Declined", ref: "", amount: "", sdate: "" });
  const [closing, setClosing] = useState("");
  const found = claims.find((x) => x.id === id);
  if (!found) return null;
  const c = found;
  const canEdit = !readOnly && ["Super Administrator", "Insurance Claims Officer"].includes(role);
  const policy = policies.find((p) => p.id === c.policyId);
  const insurer = insurers.find((i) => i.id === c.insurerId);
  const product = products.find((p) => p.id === c.productId);
  const reqs = product?.claimRequirements ?? [];
  const closed = c.status === "Closed";

  function update(title: string, patch: Partial<AdminClaim>, action: string, before?: string, after?: string, note?: string) {
    const now = new Date().toISOString();
    setClaims((list) =>
      patchById(list, c.id, (x) => ({
        ...patch,
        stageSince: patch.status && patch.status !== x.status ? now : x.stageSince,
        timeline: [{ title, at: now, by: staff!.name, note }, ...x.timeline],
      })),
    );
    audit(action, c.reference, before, after);
  }

  return (
    <ModuleGate module="claims">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/claims", label: "Claims" }}
        eyebrow={`${c.category} · ${insurer?.short}`}
        title={c.reference}
        description={`${c.customerName} · ${money(c.amount)} · filed ${date(c.createdAt)} (${ageDays(c.createdAt)} days ago)`}
        actions={<><StatusBadge status={c.status} /><ReadOnlyBadge /></>}
      />
      <Notice className="mb-4">
        Customer-facing wording for pending claims is &ldquo;under review by the insurer&rdquo;. Decision and settlement can only be recorded with the insurer&apos;s reference.
      </Notice>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Claim" />
            <KeyValue
              items={[
                { label: "Policy", value: policy ? <Link href={`/admin/policies/${policy.id}`} className="underline hover:text-brand">{policy.policyNumber ?? policy.id}</Link> : c.policyId },
                { label: "Policy status", value: policy ? <StatusBadge status={policy.status} /> : "—" },
                { label: "Incident date", value: dateTime(c.incidentDate) },
                { label: "Location", value: c.location },
                { label: "Submitted amount", value: money(c.amount) },
                { label: "Assigned", value: c.assignedTo },
                { label: "Description", value: c.description },
              ]}
            />
            <div className="mt-5">
              <SubHeading>Documents received</SubHeading>
              <ul className="flex flex-wrap gap-2">
                {c.documents.map((d) => (
                  <li key={d} className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[12px] font-semibold"><FileText size={13} className="text-muted" /> {d}</li>
                ))}
              </ul>
              {c.outstandingDocs.length > 0 && (
                <p className="mt-2 text-[12px] font-semibold text-amber-700">Outstanding: {c.outstandingDocs.join(", ")}</p>
              )}
            </div>
          </Card>

          {canEdit && !closed && (
            <>
              <Card>
                <CardHeader title="Preliminary review" description={`Check against ${product?.name ?? "the product"}'s claim requirements.`} />
                <ul className="space-y-1.5">
                  {reqs.map((r) => (
                    <li key={r}>
                      <label className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-[12.5px] font-semibold">
                        <input type="checkbox" checked={checked.includes(r)} onChange={(e) => setChecked((p) => (e.target.checked ? [...p, r] : p.filter((x) => x !== r)))} className="accent-brand" />
                        {r}
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap items-end gap-2">
                  <MiniField label="Request missing items from the customer" className="min-w-60 flex-1">
                    <input value={missing} onChange={(e) => setMissing(e.target.value)} placeholder={reqs.filter((r) => !checked.includes(r)).join(", ") || "e.g. Police report"} className={inputCls} />
                  </MiniField>
                  <Button
                    variant="outline"
                    disabled={!missing.trim()}
                    onClick={() => {
                      const items = missing.split(",").map((s) => s.trim()).filter(Boolean);
                      update(`More information needed: ${items.join(", ")}`, { status: "More information needed", outstandingDocs: items }, "Requested claim documents", c.status, "More information needed");
                      setMissing("");
                      toast("Request sent to the customer");
                    }}
                  >
                    Request items
                  </Button>
                </div>
              </Card>

              <Card>
                <CardHeader title="Submit to insurer" description={`${insurer?.name}'s agreed route is ${insurer?.route.toLowerCase()}.`} />
                {c.sentToInsurer ? (
                  <p className="text-[12.5px]"><Check size={13} className="mr-1 inline text-emerald-600" /> Sent by {c.sentToInsurer.route.toLowerCase()} · {dateTime(c.sentToInsurer.at)} · {c.sentToInsurer.by}</p>
                ) : (
                  <div className="flex flex-wrap items-end gap-2">
                    <MiniField label="Route" className="w-40">
                      <select value={route} onChange={(e) => setRoute(e.target.value as "Email" | "Portal")} className={inputCls}>
                        <option>Email</option>
                        <option>Portal</option>
                      </select>
                    </MiniField>
                    <Button
                      disabled={c.outstandingDocs.length > 0}
                      onClick={() => {
                        const now = new Date().toISOString();
                        update(`Submitted to insurer by ${route.toLowerCase()}`, { status: "Submitted to insurer", sentToInsurer: { route, at: now, by: staff!.name } }, "Submitted claim to insurer", c.status, "Submitted to insurer");
                        toast("Recorded as submitted");
                      }}
                    >
                      <Send size={13} /> Record submission
                    </Button>
                    {c.outstandingDocs.length > 0 && <p className="w-full text-[12px] font-semibold text-amber-700">Outstanding documents must be received first.</p>}
                  </div>
                )}
              </Card>

              <Card>
                <CardHeader title="Record insurer update" />
                <div className="grid gap-2 sm:grid-cols-3">
                  <select value={upd.status} onChange={(e) => setUpd({ ...upd, status: e.target.value as ClaimStatus })} className={inputCls}>
                    {CLAIM_STATUSES.filter((s) => !["Draft", "Decision received", "Closed"].includes(s)).map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <input placeholder="Note from the insurer" value={upd.note} onChange={(e) => setUpd({ ...upd, note: e.target.value })} className={`${inputCls} sm:col-span-2`} />
                </div>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    const now = new Date().toISOString();
                    update(`Insurer update: ${upd.status}`, { status: upd.status, lastInsurerUpdate: now }, "Recorded insurer update", c.status, upd.status, upd.note || undefined);
                    setUpd({ ...upd, note: "" });
                    toast("Update recorded. The customer is notified.");
                  }}
                >
                  Record update
                </Button>
              </Card>

              <Card>
                <CardHeader title="Insurer decision" description="Requires the insurer's reference." />
                <div className="grid gap-3 sm:grid-cols-2">
                  <MiniField label="Outcome">
                    <select value={dec.outcome} onChange={(e) => setDec({ ...dec, outcome: e.target.value as typeof dec.outcome })} className={inputCls}>
                      <option>Approved</option>
                      <option>Partially approved</option>
                      <option>Declined</option>
                    </select>
                  </MiniField>
                  <MiniField label="Insurer reference (required)"><input value={dec.ref} onChange={(e) => setDec({ ...dec, ref: e.target.value })} className={inputCls} /></MiniField>
                  {dec.outcome !== "Declined" && (
                    <>
                      <MiniField label="Settlement amount (₦)"><input inputMode="numeric" value={dec.amount} onChange={(e) => setDec({ ...dec, amount: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                      <MiniField label="Settlement date"><input type="date" value={dec.sdate} onChange={(e) => setDec({ ...dec, sdate: e.target.value })} className={inputCls} /></MiniField>
                    </>
                  )}
                </div>
                <Button
                  className="mt-3"
                  disabled={!dec.ref.trim() || (dec.outcome !== "Declined" && !dec.amount)}
                  onClick={() => {
                    const now = new Date().toISOString();
                    update(
                      `Decision received: ${dec.outcome.toLowerCase()}${dec.amount ? ` (${money(Number(dec.amount))})` : ""}`,
                      {
                        status: dec.outcome === "Declined" ? "Decision received" : "Settlement processing",
                        lastInsurerUpdate: now,
                        decision: { outcome: dec.outcome, insurerRef: dec.ref.trim(), settlementAmount: dec.amount ? Number(dec.amount) : undefined, settlementDate: dec.sdate ? new Date(dec.sdate).toISOString() : undefined },
                      },
                      "Recorded claim decision",
                      c.status,
                      `${dec.outcome} · ${dec.ref.trim()}`,
                      `Insurer reference ${dec.ref.trim()}`,
                    );
                    toast("Decision recorded");
                  }}
                >
                  Record decision
                </Button>
              </Card>

              <Card>
                <CardHeader title="Close claim" />
                <textarea rows={2} value={closing} onChange={(e) => setClosing(e.target.value)} placeholder="Final note to the customer" className={`${inputCls} h-auto py-2`} />
                <Button
                  variant="dark"
                  className="mt-3"
                  disabled={!closing.trim() || !c.decision}
                  onClick={() => {
                    update("Claim closed", { status: "Closed" }, "Closed claim", c.status, "Closed", closing.trim());
                    toast("Claim closed");
                  }}
                >
                  Close claim
                </Button>
                {!c.decision && <p className="mt-2 text-[12px] text-muted">Record the insurer&apos;s decision before closing.</p>}
              </Card>
            </>
          )}
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Turnaround" />
            <KeyValue
              columns={1}
              items={[
                { label: "Age", value: `${ageDays(c.createdAt)} days` },
                { label: "Time at current stage", value: `${ageDays(c.stageSince)} days` },
                { label: "Last insurer update", value: c.lastInsurerUpdate ? `${dateTime(c.lastInsurerUpdate)} (${ageDays(c.lastInsurerUpdate)} d)` : "None yet" },
              ]}
            />
          </Card>
          {c.decision && (
            <Card>
              <CardHeader title="Decision" />
              <KeyValue
                columns={1}
                items={[
                  { label: "Outcome", value: <Badge tone={c.decision.outcome === "Declined" ? "danger" : "success"}>{c.decision.outcome}</Badge> },
                  { label: "Insurer reference", value: c.decision.insurerRef },
                  ...(c.decision.settlementAmount ? [{ label: "Settlement", value: money(c.decision.settlementAmount) }] : []),
                  ...(c.decision.settlementDate ? [{ label: "Settlement date", value: date(c.decision.settlementDate) }] : []),
                ]}
              />
            </Card>
          )}
          <Card>
            <CardHeader title="Activity" />
            <Timeline events={c.timeline} formatDate={dateTime} />
          </Card>
        </div>
      </div>
    </ModuleGate>
  );
}
