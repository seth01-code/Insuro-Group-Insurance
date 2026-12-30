"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Ban, Check, FileText, Send } from "lucide-react";
import { Card, CardHeader, KeyValue, StatTile } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money } from "@/lib/format";
import { CREDIT_STATUSES } from "@/lib/statuses";
import { LENDERS, lenderById, type Lender } from "@/lib/mock/catalogue";
import type { AdminApplication, AdminLenderSubmission } from "@/lib/mock/admin";
import { STAFF_DIRECTORY } from "@/lib/staff-auth";
import { useStaff } from "./StaffProvider";
import {
  FilterBar,
  FilterSelect,
  inputCls,
  MakerChecker,
  MiniField,
  ModuleGate,
  ReadOnlyBadge,
  SearchBox,
  SubHeading,
} from "./common";
import { useApplications, useCustomers, useDisbursements, useThresholds } from "./data";
import { patchById } from "./store";

const CREDIT_OFFICERS = STAFF_DIRECTORY.filter((s) =>
  ["Credit Operations Officer", "Credit Risk Manager"].includes(s.role),
).map((s) => s.name);

const AMOUNT_BANDS = ["Under ₦1M", "₦1M – ₦5M", "Over ₦5M"] as const;

function inBand(amount: number, band: string) {
  if (band === "Under ₦1M") return amount < 1_000_000;
  if (band === "₦1M – ₦5M") return amount >= 1_000_000 && amount <= 5_000_000;
  if (band === "Over ₦5M") return amount > 5_000_000;
  return true;
}

export function CreditList() {
  const [apps] = useApplications();
  const [q, setQ] = useState("");
  const [product, setProduct] = useState("");
  const [ctype, setCtype] = useState("");
  const [band, setBand] = useState("");
  const [status, setStatus] = useState("");
  const [officer, setOfficer] = useState("");
  const [since, setSince] = useState("");

  const rows = apps
    .filter(
      (a) =>
        (!product || a.product === product) &&
        (!ctype || a.customerType === ctype) &&
        (!band || inBand(a.amount, band)) &&
        (!status || a.status === status) &&
        (!officer || (officer === "Unassigned" ? !a.assignedTo : a.assignedTo === officer)) &&
        (!since || a.submittedAt >= since) &&
        (!q || `${a.reference} ${a.customerName} ${a.purpose}`.toLowerCase().includes(q.toLowerCase())),
    )
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return (
    <ModuleGate module="credit">
      <PageHeader
        title="Credit applications"
        description="Insuro reviews and packages applications; lenders make the credit decision and disburse."
        actions={<ReadOnlyBadge />}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Reference, customer or purpose" />
          <FilterSelect label="Product" value={product} onChange={setProduct} options={["Personal loan", "Business loan"]} />
          <FilterSelect label="Customer" value={ctype} onChange={setCtype} options={["Individual", "Business"]} />
          <FilterSelect label="Amount" value={band} onChange={setBand} options={AMOUNT_BANDS} />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={CREDIT_STATUSES} />
          <FilterSelect label="Officer" value={officer} onChange={setOfficer} options={[...CREDIT_OFFICERS, "Unassigned"]} />
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted">
            Since
            <input type="date" value={since} onChange={(e) => setSince(e.target.value)} className="h-10 rounded-full border border-line bg-surface px-3 text-[12px] text-ink outline-none" />
          </label>
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="No applications match" />
        ) : (
          <Table head={["Reference", "Customer", "Product", "Amount", "Officer", "Submitted", "Status"]}>
            {rows.map((a) => (
              <tr key={a.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/credit/${a.id}`} className="font-bold hover:text-brand">
                    {a.reference}
                  </Link>
                </Td>
                <Td>
                  {a.customerName}
                  <p className="text-[11px] text-muted">{a.customerType}</p>
                </Td>
                <Td>{a.product}</Td>
                <Td className="font-bold">{money(a.amount)}</Td>
                <Td className={a.assignedTo ? "" : "text-muted"}>{a.assignedTo ?? "Unassigned"}</Td>
                <Td className="text-muted">{date(a.submittedAt)}</Td>
                <Td><StatusBadge status={a.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

/* ═══════════════ Detail ═══════════════ */

type Tab = "overview" | "documents" | "review" | "routing" | "responses" | "offer" | "disbursement" | "timeline";

function eligible(l: Lender, a: AdminApplication) {
  const reasons: string[] = [];
  if (!l.active) reasons.push("Inactive partner");
  if (!l.customerTypes.includes(a.customerType)) reasons.push(`Doesn't lend to ${a.customerType.toLowerCase()}s`);
  if (!l.products.includes(a.product)) reasons.push(`No ${a.product.toLowerCase()} product`);
  if (a.amount < l.minAmount) reasons.push(`Below minimum ${money(l.minAmount)}`);
  if (a.amount > l.maxAmount) reasons.push(`Above maximum ${money(l.maxAmount)}`);
  return reasons;
}

function commissionFor(l: Lender | undefined, amount: number) {
  const pct = l ? parseFloat(l.commission) : NaN;
  return Number.isFinite(pct) ? Math.round((amount * pct) / 100) : 0;
}

export function CreditDetail({ id }: { id: string }) {
  const { staff, role, readOnly, audit } = useStaff();
  const [apps, setApps] = useApplications();
  const [customers] = useCustomers();
  const [disbursements, setDisbursements] = useDisbursements();
  const [thresholds] = useThresholds();
  const [tab, setTab] = useState<Tab>("overview");
  const { toast, toastNode } = useToast();

  // form state
  const [docName, setDocName] = useState("");
  const [docMsg, setDocMsg] = useState("");
  const [note, setNote] = useState("");
  const [rec, setRec] = useState<"Approve for routing" | "More information" | "Decline">("Approve for routing");
  const [picked, setPicked] = useState<string[]>([]);
  const [share, setShare] = useState<string[] | null>(null);
  const [respLender, setRespLender] = useState("");
  const [respStatus, setRespStatus] = useState<AdminLenderSubmission["status"]>("Partner review");
  const [respNote, setRespNote] = useState("");
  const [offer, setOffer] = useState({ lenderId: "", amount: "", rate: "", fees: "", tenor: "", schedule: "", conditions: "", validUntil: "" });
  const [dsbAmount, setDsbAmount] = useState("");

  const a = apps.find((x) => x.id === id);
  if (!a) return null;
  const app = a;
  const customer = customers.find((c) => c.id === app.customerRef);
  const canAct = !readOnly && ["Credit Operations Officer", "Credit Risk Manager", "Super Administrator"].includes(role);
  const isApprover = ["Credit Risk Manager", "Super Administrator"].includes(role);
  const highValue = app.amount > thresholds.highValueCredit;
  const recommendationReady =
    app.recommendation?.value === "Approve for routing" && (!highValue || !!app.recommendation.confirmedBy);
  const dsbRequest = disbursements.find((d) => d.applicationId === app.id && d.status === "Pending approval");
  const lender = app.offer ? lenderById(app.offer.lenderId) : undefined;

  const availableItems = ["Application form", "KYC summary", ...app.documents.filter((d) => d.status === "Received").map((d) => d.name)];
  const shareItems = share ?? ["Application form", "KYC summary"];

  function update(title: string, patch: Partial<AdminApplication>, auditAction: string, before?: string, after?: string, note?: string) {
    setApps((list) =>
      patchById(list, app.id, (x) => ({
        ...patch,
        timeline: [{ title, at: new Date().toISOString(), by: staff!.name, note }, ...x.timeline],
      })),
    );
    audit(auditAction, app.reference, before, after);
  }

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: "overview", label: "Overview" },
    { value: "documents", label: "Documents", count: app.documents.length },
    { value: "review", label: "Internal review" },
    { value: "routing", label: "Partner routing" },
    { value: "responses", label: "Lender responses", count: app.submissions.length },
    { value: "offer", label: "Offer" },
    { value: "disbursement", label: "Disbursement" },
    { value: "timeline", label: "Timeline" },
  ];

  return (
    <ModuleGate module="credit">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/credit", label: "Applications" }}
        eyebrow={`${app.product} · ${app.customerType}`}
        title={app.reference}
        description={`${app.customerName} · ${money(app.amount)} over ${app.tenorMonths} months · ${app.purpose}`}
        actions={
          <>
            <StatusBadge status={app.status} />
            {highValue && <Badge tone="dark">High value</Badge>}
            <ReadOnlyBadge />
          </>
        }
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-semibold text-muted">Assigned officer</p>
            <p className="text-[14px] font-extrabold text-ink">{app.assignedTo ?? "Unassigned"}</p>
          </div>
          {canAct && (
            <label className="flex items-center gap-2 text-[12px] font-semibold text-muted">
              {app.assignedTo ? "Reassign to" : "Assign to"}
              <select
                value=""
                onChange={(e) => {
                  const to = e.target.value;
                  if (!to) return;
                  update(`Assigned to ${to}`, { assignedTo: to, status: app.status === "Submitted" ? "Under review" : app.status }, app.assignedTo ? "Reassigned application" : "Assigned application", app.assignedTo ?? "Unassigned", to);
                  toast(`Assigned to ${to}`);
                }}
                className={`${inputCls} w-52`}
              >
                <option value="">Choose officer…</option>
                {CREDIT_OFFICERS.filter((o) => o !== app.assignedTo).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          )}
          <div>
            <p className="text-[11.5px] font-semibold text-muted">Partner-sharing consent</p>
            <Badge tone={app.partnerConsent ? "success" : "danger"}>{app.partnerConsent ? "Recorded" : "Missing"}</Badge>
          </div>
          <div>
            <p className="text-[11.5px] font-semibold text-muted">KYC</p>
            <StatusBadge status={customer?.kycStatus ?? "Not started"} />
          </div>
        </div>
      </Card>

      <Tabs<Tab> className="mb-5" tabs={tabs} value={tab} onChange={setTab} />

      {tab === "overview" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Application form" />
            <KeyValue
              items={[
                { label: "Amount requested", value: money(app.amount) },
                { label: "Preferred tenor", value: `${app.tenorMonths} months` },
                { label: "Purpose", value: app.purpose },
                { label: "Submitted", value: dateTime(app.submittedAt) },
                ...app.formData,
              ]}
            />
          </Card>
          <Card>
            <CardHeader title="Customer" href={customer ? `/admin/customers/${customer.id}` : undefined} hrefLabel="Profile" />
            {customer && (
              <KeyValue
                columns={1}
                items={[
                  { label: "Name", value: customer.name },
                  { label: "Customer ID", value: customer.customerId },
                  { label: "KYC status", value: <StatusBadge status={customer.kycStatus} /> },
                  { label: "Contact", value: `${customer.email} · ${customer.phone}` },
                  ...(customer.employment ? [{ label: "Income", value: customer.employment.income }] : []),
                  ...(customer.business ? [{ label: "Turnover", value: customer.business.turnover }] : []),
                ]}
              />
            )}
          </Card>
        </div>
      )}

      {tab === "documents" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Documents" />
            <ul className="divide-y divide-line">
              {app.documents.map((d) => (
                <li key={d.name} className="flex items-center gap-3 py-3">
                  <FileText size={16} className="shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-bold text-ink">{d.name}</p>
                    {d.note && <p className="text-[11.5px] text-muted">{d.note}</p>}
                  </div>
                  <Badge tone={d.status === "Received" ? "success" : d.status === "Requested" ? "warning" : "neutral"}>{d.status}</Badge>
                </li>
              ))}
            </ul>
          </Card>
          {canAct && (
            <Card>
              <CardHeader title="Request documents" description="The customer sees the request on their dashboard and by email." />
              <div className="space-y-3">
                <MiniField label="Document">
                  <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="e.g. Tax clearance certificate" className={inputCls} />
                </MiniField>
                <MiniField label="Message to customer">
                  <textarea value={docMsg} onChange={(e) => setDocMsg(e.target.value)} rows={3} className={`${inputCls} h-auto py-2`} />
                </MiniField>
                <Button
                  disabled={!docName.trim()}
                  onClick={() => {
                    setApps((list) =>
                      patchById(list, app.id, (x) => ({
                        documents: [
                          ...x.documents.filter((d) => d.name !== docName.trim()),
                          { name: docName.trim(), status: "Requested" as const, note: docMsg.trim() || `Requested ${date(new Date().toISOString())}` },
                        ],
                      })),
                    );
                    update(`Documents requested: ${docName.trim()}`, { status: "Documents requested" }, "Requested documents", undefined, docName.trim(), docMsg.trim() || undefined);
                    setDocName("");
                    setDocMsg("");
                    toast("Request sent to the customer");
                  }}
                >
                  <Send size={14} /> Send request
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "review" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Affordability notes" description="Internal only. Never shown to the customer or lenders." />
            {canAct && (
              <div className="mb-4">
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Income, obligations, debt-to-income, risks…" className={`${inputCls} h-auto py-2`} />
                <Button
                  size="sm"
                  className="mt-2"
                  disabled={!note.trim()}
                  onClick={() => {
                    setApps((list) => patchById(list, app.id, (x) => ({ internalNotes: [{ by: staff!.name, at: new Date().toISOString(), text: note.trim() }, ...x.internalNotes] })));
                    audit("Added internal note", app.reference);
                    setNote("");
                    toast("Note saved");
                  }}
                >
                  Save note
                </Button>
              </div>
            )}
            <ul className="space-y-2">
              {app.internalNotes.length === 0 && <li className="text-[12.5px] text-muted">No notes yet.</li>}
              {app.internalNotes.map((n, i) => (
                <li key={i} className="rounded-xl bg-canvas p-3 text-[12.5px]">
                  <p>{n.text}</p>
                  <p className="mt-1 text-[11px] text-muted">{n.by} · {dateTime(n.at)}</p>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Recommendation" description={highValue ? `Above ${money(thresholds.highValueCredit)}: needs confirmation by the Credit Risk Manager.` : undefined} />
            {app.recommendation ? (
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-[14px] font-extrabold text-ink">{app.recommendation.value}</p>
                <p className="mt-1 text-[12px] text-muted">{app.recommendation.by} · {dateTime(app.recommendation.at)}</p>
                {highValue && (
                  <p className="mt-2 text-[12px] font-semibold">
                    {app.recommendation.confirmedBy ? (
                      <span className="text-emerald-700">Confirmed by {app.recommendation.confirmedBy}</span>
                    ) : (
                      <span className="text-amber-700">Awaiting Credit Risk Manager confirmation</span>
                    )}
                  </p>
                )}
                {highValue && !app.recommendation.confirmedBy && !readOnly && (
                  <div className="mt-3">
                    {isApprover && app.recommendation.by !== staff?.name ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          update("Recommendation confirmed", { recommendation: { ...app.recommendation!, confirmedBy: staff!.name } }, "Confirmed recommendation", app.recommendation!.value, "Confirmed");
                          toast("Recommendation confirmed");
                        }}
                      >
                        <Check size={13} /> Confirm recommendation
                      </Button>
                    ) : (
                      <p className="text-[11.5px] font-semibold text-muted">
                        {app.recommendation.by === staff?.name ? "You can't confirm your own recommendation." : "Needs Credit Risk Manager or Super Administrator."}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[12.5px] text-muted">No recommendation yet.</p>
            )}
            {canAct && (
              <div className="mt-4 flex flex-wrap items-end gap-2">
                <MiniField label="New recommendation" className="flex-1">
                  <select value={rec} onChange={(e) => setRec(e.target.value as typeof rec)} className={inputCls}>
                    <option>Approve for routing</option>
                    <option>More information</option>
                    <option>Decline</option>
                  </select>
                </MiniField>
                <Button
                  onClick={() => {
                    update(
                      `Recommendation: ${rec.toLowerCase()}`,
                      {
                        recommendation: { value: rec, by: staff!.name, at: new Date().toISOString() },
                        status: rec === "Decline" ? "Declined" : rec === "More information" ? "Documents requested" : "Under review",
                      },
                      "Recorded recommendation",
                      app.recommendation?.value,
                      rec,
                    );
                    toast("Recommendation recorded");
                  }}
                >
                  Record
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === "routing" && (
        <div className="space-y-4">
          {!app.partnerConsent && (
            <Notice tone="danger" title="Partner-sharing consent is missing (BR-017)">
              This application can&apos;t be sent to any lender until the customer records consent for partner data sharing. Ask them to accept it from their dashboard.
            </Notice>
          )}
          {app.partnerConsent && !recommendationReady && (
            <Notice tone="warning" title="Not ready for routing">
              Record an &ldquo;Approve for routing&rdquo; recommendation first{highValue ? " and have it confirmed by the Credit Risk Manager" : ""}.
            </Notice>
          )}
          <Card>
            <CardHeader title="Eligible lenders" description="Each lender's criteria next to this application. Only active partners that match amount, product and customer type can be selected." />
            <div className="grid gap-3 md:grid-cols-2">
              {LENDERS.map((l) => {
                const why = eligible(l, app);
                const sent = app.submissions.some((s) => s.lenderId === l.id);
                const disabled = why.length > 0 || sent || !app.partnerConsent || !recommendationReady || !canAct;
                const on = picked.includes(l.id);
                return (
                  <label
                    key={l.id}
                    className={`block rounded-2xl border p-4 transition ${on ? "border-ink bg-canvas" : "border-line"} ${why.length ? "opacity-60" : ""} ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={on}
                        onChange={(e) => setPicked((p) => (e.target.checked ? [...p, l.id] : p.filter((x) => x !== l.id)))}
                        className="mt-1 h-4 w-4 accent-brand"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-extrabold text-ink">{l.name}</p>
                        <p className="text-[11.5px] text-muted">{l.type} · {l.turnaround}</p>
                      </div>
                      {sent ? <Badge tone="info">Sent</Badge> : why.length ? <Badge tone="neutral">Not eligible</Badge> : <Badge tone="success">Eligible</Badge>}
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px]">
                      <dt className="text-muted">Amount range</dt>
                      <dd className="font-semibold">{money(l.minAmount)} – {money(l.maxAmount)} <span className="text-muted">(app {money(app.amount)})</span></dd>
                      <dt className="text-muted">Customer types</dt>
                      <dd className="font-semibold">{l.customerTypes.join(", ")} <span className="text-muted">(app {app.customerType})</span></dd>
                      <dt className="text-muted">Interest / tenor</dt>
                      <dd className="font-semibold">{l.interestRange} · {l.tenorRange}</dd>
                      <dt className="text-muted">Documents</dt>
                      <dd className="font-semibold">{l.documents.join(", ")}</dd>
                      <dt className="text-muted">Collateral</dt>
                      <dd className="font-semibold">{l.collateral}</dd>
                      <dt className="text-muted">Geography</dt>
                      <dd className="font-semibold">{l.geography}</dd>
                    </dl>
                    {why.length > 0 && <p className="mt-2 text-[11.5px] font-semibold text-red-700">{why.join(" · ")}</p>}
                  </label>
                );
              })}
            </div>
          </Card>
          {canAct && app.partnerConsent && recommendationReady && (
            <Card>
              <CardHeader title="What to share" description="Share only the documents and data the selected lenders need." />
              <div className="flex flex-wrap gap-2">
                {availableItems.map((it) => {
                  const on = shareItems.includes(it);
                  return (
                    <button
                      key={it}
                      type="button"
                      onClick={() => setShare(on ? shareItems.filter((x) => x !== it) : [...shareItems, it])}
                      className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition ${on ? "bg-night text-white dark:bg-ink dark:text-page" : "bg-canvas text-ink hover:bg-line"}`}
                    >
                      {on && <Check size={11} className="mr-1 inline" />}
                      {it}
                    </button>
                  );
                })}
              </div>
              <Button
                className="mt-4"
                disabled={!picked.length || !shareItems.length}
                onClick={() => {
                  const now = new Date().toISOString();
                  const subs: AdminLenderSubmission[] = picked.map((lid) => ({ lenderId: lid, sentAt: now, sentBy: staff!.name, sharedItems: shareItems, status: "Submitted to partner" }));
                  const names = picked.map((lid) => lenderById(lid)?.name).join(", ");
                  setApps((list) => patchById(list, app.id, (x) => ({ submissions: [...x.submissions, ...subs] })));
                  update(`Submitted to ${names}`, { status: "Submitted to partner" }, "Routed to lender", undefined, `${names} · ${shareItems.join(", ")}`, `Shared: ${shareItems.join(", ")}`);
                  setPicked([]);
                  toast(`Sent to ${picked.length} lender${picked.length > 1 ? "s" : ""}`);
                }}
              >
                <Send size={14} /> Send to {picked.length || "selected"} lender{picked.length === 1 ? "" : "s"}
              </Button>
            </Card>
          )}
        </div>
      )}

      {tab === "responses" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="Lender submissions" description="Each lender has its own status: one can be reviewing while another declines." />
            {app.submissions.length === 0 ? (
              <EmptyState title="Not sent to any lender yet" description="Use Partner routing to send this application." />
            ) : (
              <ul className="space-y-3">
                {app.submissions.map((s) => (
                  <li key={s.lenderId} className="rounded-2xl border border-line p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="flex-1 text-[13.5px] font-extrabold text-ink">{lenderById(s.lenderId)?.name}</p>
                      <StatusBadge status={s.status} />
                    </div>
                    <p className="mt-1 text-[11.5px] text-muted">Sent {dateTime(s.sentAt)} by {s.sentBy}</p>
                    <p className="mt-2 text-[12px]"><span className="text-muted">Shared:</span> {s.sharedItems.join(", ")}</p>
                    {s.feedback && <p className="mt-2 rounded-xl bg-canvas px-3 py-2 text-[12px]">{s.feedback}</p>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {canAct && app.submissions.length > 0 && (
            <Card>
              <CardHeader title="Record lender response" />
              <div className="space-y-3">
                <MiniField label="Lender">
                  <select value={respLender} onChange={(e) => setRespLender(e.target.value)} className={inputCls}>
                    <option value="">Choose…</option>
                    {app.submissions.map((s) => (
                      <option key={s.lenderId} value={s.lenderId}>{lenderById(s.lenderId)?.name}</option>
                    ))}
                  </select>
                </MiniField>
                <MiniField label="Status">
                  <select value={respStatus} onChange={(e) => setRespStatus(e.target.value as typeof respStatus)} className={inputCls}>
                    <option>Partner review</option>
                    <option>More information needed</option>
                    <option>Offer available</option>
                    <option>Declined</option>
                  </select>
                </MiniField>
                <MiniField label="Feedback">
                  <textarea value={respNote} onChange={(e) => setRespNote(e.target.value)} rows={3} className={`${inputCls} h-auto py-2`} />
                </MiniField>
                <Button
                  disabled={!respLender}
                  onClick={() => {
                    const name = lenderById(respLender)?.name;
                    setApps((list) =>
                      patchById(list, app.id, (x) => ({
                        submissions: x.submissions.map((s) => (s.lenderId === respLender ? { ...s, status: respStatus, feedback: respNote.trim() || s.feedback } : s)),
                      })),
                    );
                    const allDeclined = app.submissions.every((s) => (s.lenderId === respLender ? respStatus === "Declined" : s.status === "Declined"));
                    update(
                      `${name}: ${respStatus.toLowerCase()}`,
                      { status: allDeclined ? "Declined" : respStatus === "Partner review" ? "Partner review" : app.status },
                      "Recorded lender response",
                      undefined,
                      `${name} · ${respStatus}`,
                      respNote.trim() || undefined,
                    );
                    setRespNote("");
                    toast("Response recorded");
                  }}
                >
                  Record response
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "offer" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Current offer" />
            {app.offer ? (
              <>
                <KeyValue
                  items={[
                    { label: "Lender", value: lender?.name },
                    { label: "Amount", value: money(app.offer.amount) },
                    { label: "Interest", value: app.offer.interestRate },
                    { label: "Fees", value: money(app.offer.fees) },
                    { label: "Tenor", value: `${app.offer.tenorMonths} months` },
                    { label: "Schedule", value: app.offer.schedule },
                    { label: "Valid until", value: date(app.offer.validUntil) },
                    { label: "Recorded by", value: app.offer.recordedBy },
                    { label: "Conditions", value: app.offer.conditions.length ? app.offer.conditions.join("; ") : "None" },
                    {
                      label: "Customer acceptance",
                      value: app.offer.acceptedAt ? (
                        <span className="text-emerald-700">Accepted with OTP · {dateTime(app.offer.acceptedAt)}</span>
                      ) : (
                        <span className="text-amber-700">Waiting for the customer</span>
                      ),
                    },
                  ]}
                />
                {!app.offer.acceptedAt && canAct && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => {
                      const conditions = app.offer!.conditions.map((n) => ({ name: n, cleared: false }));
                      setApps((list) => patchById(list, app.id, { offer: { ...app.offer!, acceptedAt: new Date().toISOString() }, conditions, status: conditions.length ? "Awaiting conditions" : "Ready for disbursement" }));
                      audit("Customer accepted offer (demo)", app.reference);
                      toast("Marked as accepted (demo)");
                    }}
                  >
                    Demo: simulate customer acceptance
                  </Button>
                )}
              </>
            ) : (
              <p className="text-[12.5px] text-muted">No offer recorded.</p>
            )}
          </Card>
          {canAct && !app.offer?.acceptedAt && (
            <Card>
              <CardHeader title={app.offer ? "Replace offer" : "Record offer"} description="Enter the lender's offer exactly as received. The customer must accept it with an OTP before disbursement." />
              <div className="grid gap-3 sm:grid-cols-2">
                <MiniField label="Lender" className="sm:col-span-2">
                  <select value={offer.lenderId} onChange={(e) => setOffer({ ...offer, lenderId: e.target.value })} className={inputCls}>
                    <option value="">Choose…</option>
                    {app.submissions.filter((s) => s.status !== "Declined").map((s) => (
                      <option key={s.lenderId} value={s.lenderId}>{lenderById(s.lenderId)?.name}</option>
                    ))}
                  </select>
                </MiniField>
                <MiniField label="Amount (₦)"><input inputMode="numeric" value={offer.amount} onChange={(e) => setOffer({ ...offer, amount: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                <MiniField label="Interest rate"><input value={offer.rate} onChange={(e) => setOffer({ ...offer, rate: e.target.value })} placeholder="3.5% monthly" className={inputCls} /></MiniField>
                <MiniField label="Fees (₦)"><input inputMode="numeric" value={offer.fees} onChange={(e) => setOffer({ ...offer, fees: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                <MiniField label="Tenor (months)"><input inputMode="numeric" value={offer.tenor} onChange={(e) => setOffer({ ...offer, tenor: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                <MiniField label="Repayment schedule" className="sm:col-span-2"><input value={offer.schedule} onChange={(e) => setOffer({ ...offer, schedule: e.target.value })} placeholder="6 monthly payments of ₦151,250" className={inputCls} /></MiniField>
                <MiniField label="Conditions (one per line)" className="sm:col-span-2"><textarea rows={2} value={offer.conditions} onChange={(e) => setOffer({ ...offer, conditions: e.target.value })} className={`${inputCls} h-auto py-2`} /></MiniField>
                <MiniField label="Valid until"><input type="date" value={offer.validUntil} onChange={(e) => setOffer({ ...offer, validUntil: e.target.value })} className={inputCls} /></MiniField>
              </div>
              {app.submissions.filter((s) => s.status !== "Declined").length === 0 && (
                <p className="mt-3 text-[12px] font-semibold text-amber-700">Send the application to a lender before recording an offer.</p>
              )}
              <Button
                className="mt-4"
                disabled={!offer.lenderId || !offer.amount || !offer.rate || !offer.tenor || !offer.validUntil}
                onClick={() => {
                  const o = {
                    lenderId: offer.lenderId,
                    amount: Number(offer.amount),
                    interestRate: offer.rate,
                    fees: Number(offer.fees || 0),
                    tenorMonths: Number(offer.tenor),
                    schedule: offer.schedule,
                    conditions: offer.conditions.split("\n").map((s) => s.trim()).filter(Boolean),
                    validUntil: new Date(`${offer.validUntil}T23:59:00`).toISOString(),
                    recordedBy: staff!.name,
                  };
                  update(`Offer recorded: ${money(o.amount)} over ${o.tenorMonths} months`, { offer: o, status: "Awaiting acceptance" }, "Recorded offer", undefined, `${lenderById(o.lenderId)?.name} · ${money(o.amount)} · ${o.tenorMonths} months`);
                  toast("Offer recorded. The customer has been notified.");
                }}
              >
                Record offer
              </Button>
            </Card>
          )}
        </div>
      )}

      {tab === "disbursement" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {!app.offer?.acceptedAt ? (
              <Notice tone="warning" title="Disbursement isn't possible yet">
                The customer must accept a recorded offer before disbursement can be recorded (BR-010).
              </Notice>
            ) : (
              <>
                <Card>
                  <CardHeader title="Conditions precedent" description="Every condition must be cleared before funds are released." />
                  {app.conditions.length === 0 ? (
                    <p className="text-[12.5px] text-muted">No conditions on this offer.</p>
                  ) : (
                    <ul className="space-y-2">
                      {app.conditions.map((cnd) => (
                        <li key={cnd.name} className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
                          <input
                            type="checkbox"
                            checked={cnd.cleared}
                            disabled={!canAct || cnd.cleared}
                            onChange={() => {
                              const conditions = app.conditions.map((x) => (x.name === cnd.name ? { ...x, cleared: true } : x));
                              update(`Condition cleared: ${cnd.name}`, { conditions, status: conditions.every((x) => x.cleared) ? "Ready for disbursement" : app.status }, "Cleared condition", "Outstanding", "Cleared");
                            }}
                            className="h-4 w-4 accent-brand"
                          />
                          <span className="flex-1 text-[13px] font-semibold">{cnd.name}</span>
                          <Badge tone={cnd.cleared ? "success" : "warning"}>{cnd.cleared ? "Cleared" : "Outstanding"}</Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
                <Card>
                  <CardHeader title="Disbursement" description="Recorded after the lender confirms. Needs approval by the Credit Risk Manager (maker-checker)." />
                  {app.disbursement ? (
                    <KeyValue
                      items={[
                        { label: "Amount", value: money(app.disbursement.amount) },
                        { label: "Recorded by", value: `${app.disbursement.recordedBy} · ${dateTime(app.disbursement.recordedAt)}` },
                        {
                          label: "Approval",
                          value: app.disbursement.approvedBy ? (
                            <span className="text-emerald-700">Approved by {app.disbursement.approvedBy} · {dateTime(app.disbursement.approvedAt!)}</span>
                          ) : (
                            <span className="text-amber-700">Pending approval</span>
                          ),
                        },
                      ]}
                    />
                  ) : canAct ? (
                    <div className="flex flex-wrap items-end gap-3">
                      <MiniField label="Disbursed amount (₦)" className="w-56">
                        <input inputMode="numeric" value={dsbAmount || String(app.offer.amount)} onChange={(e) => setDsbAmount(e.target.value.replace(/\D/g, ""))} className={inputCls} />
                      </MiniField>
                      <Button
                        disabled={app.conditions.some((x) => !x.cleared)}
                        onClick={() => {
                          const amt = Number(dsbAmount || app.offer!.amount);
                          const now = new Date().toISOString();
                          setDisbursements((list) => [
                            { id: `dsb-${Date.now()}`, applicationId: app.id, reference: app.reference, customerName: app.customerName, lenderId: app.offer!.lenderId, amount: amt, requestedBy: staff!.id, requestedAt: now, status: "Pending approval" },
                            ...list,
                          ]);
                          update("Disbursement recorded · awaiting approval", { disbursement: { amount: amt, recordedBy: staff!.name, recordedAt: now }, status: "Ready for disbursement" }, "Recorded disbursement", undefined, `${money(amt)} · awaiting approval`);
                          toast("Disbursement recorded. A Credit Risk Manager must approve it.");
                        }}
                      >
                        Record disbursement
                      </Button>
                      {app.conditions.some((x) => !x.cleared) && <p className="w-full text-[12px] font-semibold text-amber-700">Clear all conditions first.</p>}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-muted">Not recorded yet.</p>
                  )}
                  {dsbRequest && (
                    <div className="mt-5 rounded-2xl border border-line p-4">
                      <SubHeading>Approval</SubHeading>
                      <MakerChecker
                        status={dsbRequest.status}
                        requestedBy={dsbRequest.requestedBy}
                        approverRoles={["Credit Risk Manager", "Super Administrator"]}
                        approveLabel="Approve disbursement"
                        onApprove={() => {
                          const now = new Date().toISOString();
                          setDisbursements((list) => patchById(list, dsbRequest.id, { status: "Approved", approvedBy: staff!.id }));
                          update("Disbursement approved · facility created", { status: "Disbursed", disbursement: { ...app.disbursement!, approvedBy: staff!.name, approvedAt: now } }, "Approved disbursement", "Pending approval", "Approved");
                          toast("Disbursement approved. Loan facility created with its repayment schedule.");
                        }}
                        onReject={() => {
                          setDisbursements((list) => patchById(list, dsbRequest.id, { status: "Rejected", approvedBy: staff!.id }));
                          update("Disbursement rejected", { disbursement: undefined }, "Rejected disbursement", "Pending approval", "Rejected");
                          toast("Disbursement rejected");
                        }}
                      />
                    </div>
                  )}
                </Card>
              </>
            )}
          </div>
          <div className="space-y-4">
            <StatTile
              tone="dark"
              label="Commission payable to Insuro"
              value={app.offer ? money(commissionFor(lenderById(app.offer.lenderId), app.disbursement?.amount ?? app.offer.amount)) : "—"}
              note={app.offer ? `${lenderById(app.offer.lenderId)?.commission} · ${app.disbursement?.approvedBy ? "earned" : "expected"}` : "Shown once an offer is recorded"}
            />
            <Card>
              <CardHeader title="Amounts" description="Stored separately." />
              <KeyValue
                columns={1}
                items={[
                  { label: "Requested", value: money(app.amount) },
                  { label: "Offered", value: app.offer ? money(app.offer.amount) : "—" },
                  { label: "Accepted", value: app.offer?.acceptedAt ? money(app.offer.amount) : "—" },
                  { label: "Disbursed", value: app.disbursement?.approvedBy ? money(app.disbursement.amount) : "—" },
                ]}
              />
            </Card>
            {app.status === "Declined" && (
              <Notice tone="danger" title="Declined">
                <Ban size={12} className="mr-1 inline" /> This application was declined.
              </Notice>
            )}
          </div>
        </div>
      )}

      {tab === "timeline" && (
        <Card>
          <CardHeader title="Timeline" description="Every action on this application, who did it and when." />
          <Timeline events={app.timeline} formatDate={dateTime} />
        </Card>
      )}

      {app.status === "KYC pending" && tab === "overview" && (
        <Notice tone="warning" className="mt-4" title="KYC pending">
          <AlertTriangle size={12} className="mr-1 inline" /> The customer&apos;s KYC isn&apos;t approved. The application can&apos;t progress until it is.
        </Notice>
      )}
    </ModuleGate>
  );
}
