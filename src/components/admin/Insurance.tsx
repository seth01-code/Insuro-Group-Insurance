"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, Plus, Send, Upload } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money, TODAY, daysBetween } from "@/lib/format";
import type { Quote } from "@/lib/mock/customer";
import type { AdminPolicy, AdminQuoteRequest } from "@/lib/mock/admin";
import { useStaff } from "./StaffProvider";
import { FilterBar, FilterSelect, inputCls, MiniField, ModuleGate, ReadOnlyBadge, SearchBox, SubHeading } from "./common";
import { useInsurers, usePolicies, useProducts, useQuotes } from "./data";
import { patchById } from "./store";

const expired = (q: Quote) => q.validUntil < TODAY;

/* ═══════════════ Quotes ═══════════════ */

export function QuotesQueue() {
  const [quotes] = useQuotes();
  const [products] = useProducts();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const rows = quotes
    .filter((r) => (!status || r.status === status) && (!q || `${r.reference} ${r.customerName} ${r.vehicle.registration}`.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return (
    <ModuleGate module="quotes">
      <PageHeader
        title="Quote requests"
        description="Send each request to insurers by their agreed route, record what was sent, and enter the quotes they return."
        actions={<ReadOnlyBadge />}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Reference, customer or registration" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={["Quotation requested", "Quotation available", "Awaiting payment", "Payment processing", "Expired"]} />
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="No quote requests" />
        ) : (
          <Table head={["Reference", "Customer", "Vehicle", "Cover", "Requested", "Sent to", "Quotes", "Status"]}>
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/quotes/${r.id}`} className="font-bold hover:text-brand">{r.reference}</Link>
                </Td>
                <Td>{r.customerName}</Td>
                <Td>
                  {r.vehicle.make} {r.vehicle.model} {r.vehicle.year}
                  <p className="text-[11px] text-muted">{r.vehicle.registration} · {money(r.vehicle.value)}</p>
                </Td>
                <Td>{r.coverType}<p className="text-[11px] text-muted">{products.find((p) => p.id === r.productId)?.name}</p></Td>
                <Td className="text-muted">{date(r.createdAt)}</Td>
                <Td>{r.sentTo.length ? `${r.sentTo.length} insurer${r.sentTo.length > 1 ? "s" : ""}` : <span className="text-amber-700">Not sent</span>}</Td>
                <Td>{r.quotes.length}</Td>
                <Td><StatusBadge status={r.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

export function QuoteDetail({ id }: { id: string }) {
  const { staff, readOnly, role, audit } = useStaff();
  const [quotes, setQuotes] = useQuotes();
  const [insurers] = useInsurers();
  const [products] = useProducts();
  const { toast, toastNode } = useToast();
  const [sendTo, setSendTo] = useState<string[]>([]);
  const [nq, setNq] = useState({ insurerId: "", productId: "", premium: "", cover: "", excess: "", validUntil: "" });
  const r = quotes.find((x) => x.id === id);
  if (!r) return null;
  const req = r;
  const canEdit = !readOnly && ["Super Administrator", "Insurance Operations Officer"].includes(role);
  const activeInsurers = insurers.filter((i) => i.active);

  function patch(p: Partial<AdminQuoteRequest>) {
    setQuotes((list) => patchById(list, req.id, p));
  }

  return (
    <ModuleGate module="quotes">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/quotes", label: "Quote requests" }}
        eyebrow={`Motor · ${req.coverType}`}
        title={req.reference}
        description={`${req.customerName} · requested ${dateTime(req.createdAt)}`}
        actions={<><StatusBadge status={req.status} /><ReadOnlyBadge /></>}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Risk information" />
            <KeyValue
              columns={3}
              items={[
                { label: "Vehicle", value: `${req.vehicle.make} ${req.vehicle.model}` },
                { label: "Year", value: req.vehicle.year },
                { label: "Registration", value: req.vehicle.registration },
                { label: "Value", value: money(req.vehicle.value) },
                { label: "Use", value: req.vehicle.use },
                { label: "Owner", value: req.owner },
                { label: "Cover type", value: req.coverType },
                { label: "Product requested", value: products.find((p) => p.id === req.productId)?.name },
              ]}
            />
            <div className="mt-5">
              <SubHeading>Documents</SubHeading>
              <ul className="flex flex-wrap gap-2">
                {req.documents.map((d) => (
                  <li key={d} className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[12px] font-semibold">
                    <FileText size={13} className="text-muted" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
          <Card>
            <CardHeader title="Quotes returned" description="Quotes expire on their validity date and can't be bought after it." />
            {req.quotes.length === 0 ? (
              <p className="text-[12.5px] text-muted">No quotes entered yet.</p>
            ) : (
              <Table head={["Insurer", "Product", "Premium", "Cover", "Excess", "Valid until", ""]}>
                {req.quotes.map((qt) => (
                  <tr key={qt.id}>
                    <Td className="font-bold">{insurers.find((i) => i.id === qt.insurerId)?.short}</Td>
                    <Td>{products.find((p) => p.id === qt.productId)?.name}</Td>
                    <Td className="font-bold">{money(qt.premium)}</Td>
                    <Td className="max-w-56">{qt.cover}</Td>
                    <Td>{qt.excess}</Td>
                    <Td className={expired(qt) ? "text-muted line-through" : ""}>{date(qt.validUntil)}</Td>
                    <Td>{expired(qt) ? <Badge tone="neutral">Expired</Badge> : <Badge tone="success">Valid</Badge>}</Td>
                  </tr>
                ))}
              </Table>
            )}
            {canEdit && (
              <div className="mt-5 rounded-2xl border border-line p-4">
                <SubHeading>Enter a returned quote</SubHeading>
                <div className="grid gap-3 sm:grid-cols-3">
                  <MiniField label="Insurer">
                    <select value={nq.insurerId} onChange={(e) => setNq({ ...nq, insurerId: e.target.value, productId: "" })} className={inputCls}>
                      <option value="">Choose…</option>
                      {activeInsurers.map((i) => <option key={i.id} value={i.id}>{i.short}</option>)}
                    </select>
                  </MiniField>
                  <MiniField label="Product">
                    <select value={nq.productId} onChange={(e) => setNq({ ...nq, productId: e.target.value })} className={inputCls}>
                      <option value="">Choose…</option>
                      {products.filter((p) => p.insurerId === nq.insurerId).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </MiniField>
                  <MiniField label="Premium (₦)"><input inputMode="numeric" value={nq.premium} onChange={(e) => setNq({ ...nq, premium: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
                  <MiniField label="Cover" className="sm:col-span-2"><input value={nq.cover} onChange={(e) => setNq({ ...nq, cover: e.target.value })} className={inputCls} /></MiniField>
                  <MiniField label="Excess"><input value={nq.excess} onChange={(e) => setNq({ ...nq, excess: e.target.value })} className={inputCls} /></MiniField>
                  <MiniField label="Valid until"><input type="date" value={nq.validUntil} onChange={(e) => setNq({ ...nq, validUntil: e.target.value })} className={inputCls} /></MiniField>
                </div>
                <Button
                  className="mt-3"
                  size="sm"
                  disabled={!nq.insurerId || !nq.productId || !nq.premium || !nq.validUntil}
                  onClick={() => {
                    const quote: Quote = {
                      id: `q-${Date.now()}`,
                      insurerId: nq.insurerId,
                      productId: nq.productId,
                      premium: Number(nq.premium),
                      cover: nq.cover || "As per product",
                      excess: nq.excess || "—",
                      validUntil: new Date(`${nq.validUntil}T23:59:00`).toISOString(),
                    };
                    patch({ quotes: [...req.quotes, quote], status: "Quotation available" });
                    audit("Entered insurer quote", req.reference, undefined, `${insurers.find((i) => i.id === nq.insurerId)?.short} · ${money(quote.premium)}`);
                    setNq({ insurerId: "", productId: "", premium: "", cover: "", excess: "", validUntil: "" });
                    toast("Quote added. The customer is notified that quotes are ready.");
                  }}
                >
                  <Plus size={13} /> Add quote
                </Button>
              </div>
            )}
          </Card>
        </div>
        <Card className="h-fit">
          <CardHeader title="Sent to insurers" />
          {req.sentTo.length === 0 ? (
            <p className="text-[12.5px] text-muted">Not sent yet.</p>
          ) : (
            <ul className="space-y-2">
              {req.sentTo.map((s) => (
                <li key={s.insurerId + s.sentAt} className="rounded-xl bg-canvas p-3 text-[12px]">
                  <p className="font-bold text-ink">{insurers.find((i) => i.id === s.insurerId)?.name}</p>
                  <p className="text-muted">By {s.route.toLowerCase()} · {dateTime(s.sentAt)} · {s.sentBy}</p>
                </li>
              ))}
            </ul>
          )}
          {canEdit && (
            <div className="mt-5">
              <SubHeading>Send request</SubHeading>
              <ul className="space-y-2">
                {activeInsurers.map((i) => (
                  <li key={i.id}>
                    <label className="flex items-center gap-2 text-[12.5px] font-semibold">
                      <input type="checkbox" checked={sendTo.includes(i.id)} onChange={(e) => setSendTo((p) => (e.target.checked ? [...p, i.id] : p.filter((x) => x !== i.id)))} className="accent-brand" />
                      {i.short} <span className="text-muted">· by {i.route.toLowerCase()}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <Button
                size="sm"
                className="mt-3"
                disabled={!sendTo.length}
                onClick={() => {
                  const now = new Date().toISOString();
                  patch({ sentTo: [...req.sentTo, ...sendTo.map((iid) => ({ insurerId: iid, route: insurers.find((i) => i.id === iid)!.route, sentAt: now, sentBy: staff!.name }))] });
                  audit("Sent quote request to insurers", req.reference, undefined, sendTo.map((iid) => insurers.find((i) => i.id === iid)?.short).join(", "));
                  setSendTo([]);
                  toast("Recorded as sent");
                }}
              >
                <Send size={13} /> Record as sent
              </Button>
            </div>
          )}
        </Card>
      </div>
    </ModuleGate>
  );
}

/* ═══════════════ Policies ═══════════════ */

type PTab = "all" | "confirm" | "renewals" | "expired";

export function PoliciesList() {
  const [policies] = usePolicies();
  const [insurers] = useInsurers();
  const [products] = useProducts();
  const [tab, setTab] = useState<PTab>("all");
  const [q, setQ] = useState("");
  const filtered = policies.filter((p) => {
    if (tab === "confirm" && p.status !== "Awaiting insurer confirmation") return false;
    if (tab === "renewals" && p.status !== "Renewal due") return false;
    if (tab === "expired" && p.status !== "Expired") return false;
    return !q || `${p.policyNumber ?? ""} ${p.customerName} ${p.vehicle}`.toLowerCase().includes(q.toLowerCase());
  });
  return (
    <ModuleGate module="policies">
      <PageHeader
        title="Policies"
        description="A policy only becomes Active after the insurer confirms issuance and the policy number and documents are uploaded."
        actions={<ReadOnlyBadge />}
      />
      <Tabs<PTab>
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "all", label: "All", count: policies.length },
          { value: "confirm", label: "Awaiting insurer confirmation", count: policies.filter((p) => p.status === "Awaiting insurer confirmation").length },
          { value: "renewals", label: "Renewals due", count: policies.filter((p) => p.status === "Renewal due").length },
          { value: "expired", label: "Expired", count: policies.filter((p) => p.status === "Expired").length },
        ]}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Policy number, customer or vehicle" />
        </FilterBar>
        {filtered.length === 0 ? (
          <EmptyState title="Nothing here" />
        ) : (
          <Table head={tab === "renewals" ? ["Policy", "Customer", "Expires", "Days left", "30 d", "14 d", "7 d", "Status"] : ["Policy", "Customer", "Product", "Insurer", "Premium", "Ends", "Status"]}>
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/policies/${p.id}`} className="font-bold hover:text-brand">{p.policyNumber ?? "Number pending"}</Link>
                  <p className="text-[11px] text-muted">{p.vehicle}</p>
                </Td>
                <Td>{p.customerName}</Td>
                {tab === "renewals" ? (
                  <>
                    <Td>{date(p.endDate)}</Td>
                    <Td className="font-bold">{daysBetween(TODAY, p.endDate)}</Td>
                    {[30, 14, 7].map((d) => {
                      const r = p.reminders.find((x) => x.days === d);
                      return (
                        <Td key={d}>
                          {r?.sentAt ? <Badge tone="success">Sent {date(r.sentAt)}</Badge> : <Badge tone="neutral">{daysBetween(TODAY, p.endDate) <= d ? "Due" : "Scheduled"}</Badge>}
                        </Td>
                      );
                    })}
                  </>
                ) : (
                  <>
                    <Td>{products.find((x) => x.id === p.productId)?.name}</Td>
                    <Td>{insurers.find((x) => x.id === p.insurerId)?.short}</Td>
                    <Td>{money(p.premiumPaid)}</Td>
                    <Td className="text-muted">{date(p.endDate)}</Td>
                  </>
                )}
                <Td><StatusBadge status={p.status} /></Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

export function PolicyDetail({ id }: { id: string }) {
  const router = useRouter();
  const { staff, readOnly, role, audit } = useStaff();
  const [policies, setPolicies] = usePolicies();
  const [quotes, setQuotes] = useQuotes();
  const [insurers] = useInsurers();
  const [products] = useProducts();
  const { toast, toastNode } = useToast();
  const [rem, setRem] = useState({ amount: "", date: "", reference: "" });
  const [conf, setConf] = useState({ reference: "", date: "" });
  const [num, setNum] = useState("");
  const [docName, setDocName] = useState("");
  const found = policies.find((x) => x.id === id);
  if (!found) return null;
  const p = found;
  const canEdit = !readOnly && ["Super Administrator", "Insurance Operations Officer"].includes(role);
  const canRemit = !readOnly && ["Super Administrator", "Finance Officer", "Insurance Operations Officer"].includes(role);
  const insurer = insurers.find((i) => i.id === p.insurerId);
  const product = products.find((x) => x.id === p.productId);
  const canActivate = !!p.insurerConfirmation && !!p.policyNumber && p.documents.length > 0;

  function update(title: string, patch: Partial<AdminPolicy>, action: string, before?: string, after?: string) {
    setPolicies((list) =>
      patchById(list, p.id, (x) => ({ ...patch, timeline: [{ title, at: new Date().toISOString(), by: staff!.name }, ...x.timeline] })),
    );
    audit(action, p.policyNumber ?? p.id, before, after);
  }

  return (
    <ModuleGate module="policies">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/policies", label: "Policies" }}
        eyebrow={`${product?.name} · ${insurer?.short}`}
        title={p.policyNumber ?? "Policy number pending"}
        description={`${p.customerName} · ${p.vehicle}`}
        actions={<><StatusBadge status={p.status} /><ReadOnlyBadge /></>}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Policy record" />
            <KeyValue
              columns={3}
              items={[
                { label: "Insurer", value: insurer?.name },
                { label: "Product", value: product?.name },
                { label: "Premium paid", value: money(p.premiumPaid) },
                { label: "Start", value: date(p.startDate) },
                { label: "End", value: date(p.endDate) },
                { label: "Renewal date", value: date(p.endDate) },
                { label: "Coverage", value: p.coverage.join("; ") },
                { label: "Claims", value: p.claimIds.length ? p.claimIds.join(", ") : "None" },
                { label: "Payments", value: p.payments.map((x) => `${money(x.amount)} · ${x.ref}`).join("; ") },
              ]}
            />
          </Card>

          <Card>
            <CardHeader title="Issuance steps" description="Premium remittance → insurer confirmation (BR-011) → policy number and documents (BR-012) → Active." />
            <ol className="space-y-4">
              <li className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-extrabold">1 · Premium remitted to insurer</p>
                  {p.remittance ? <Badge tone="success">Recorded</Badge> : <Badge tone="warning">Outstanding</Badge>}
                </div>
                {p.remittance ? (
                  <p className="mt-1 text-[12px] text-muted">{money(p.remittance.amount)} · {date(p.remittance.date)} · {p.remittance.reference} · {p.remittance.by}</p>
                ) : canRemit ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-4">
                    <input placeholder="Amount (₦)" inputMode="numeric" value={rem.amount} onChange={(e) => setRem({ ...rem, amount: e.target.value.replace(/\D/g, "") })} className={inputCls} />
                    <input type="date" value={rem.date} onChange={(e) => setRem({ ...rem, date: e.target.value })} className={inputCls} />
                    <input placeholder="Reference" value={rem.reference} onChange={(e) => setRem({ ...rem, reference: e.target.value })} className={inputCls} />
                    <Button
                      disabled={!rem.amount || !rem.date || !rem.reference}
                      onClick={() => {
                        update("Premium remitted to insurer", { remittance: { amount: Number(rem.amount), date: new Date(rem.date).toISOString(), reference: rem.reference, by: staff!.name } }, "Recorded premium remittance", undefined, `${rem.reference} · ${money(Number(rem.amount))}`);
                        toast("Remittance recorded");
                      }}
                    >
                      Record
                    </Button>
                  </div>
                ) : null}
              </li>
              <li className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-extrabold">2 · Insurer confirmation</p>
                  {p.insurerConfirmation ? <Badge tone="success">Confirmed</Badge> : <Badge tone="warning">Waiting</Badge>}
                </div>
                {p.insurerConfirmation ? (
                  <p className="mt-1 text-[12px] text-muted">Ref {p.insurerConfirmation.reference} · {dateTime(p.insurerConfirmation.at)} · {p.insurerConfirmation.by}</p>
                ) : canEdit ? (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    <input placeholder="Insurer's confirmation reference" value={conf.reference} onChange={(e) => setConf({ ...conf, reference: e.target.value })} className={inputCls} />
                    <input type="date" value={conf.date} onChange={(e) => setConf({ ...conf, date: e.target.value })} className={inputCls} />
                    <Button
                      disabled={!conf.reference || !conf.date || !p.remittance}
                      onClick={() => {
                        update("Insurer confirmed issuance", { insurerConfirmation: { at: new Date(conf.date).toISOString(), reference: conf.reference, by: staff!.name } }, "Recorded insurer confirmation", undefined, conf.reference);
                        toast("Confirmation recorded");
                      }}
                    >
                      Record
                    </Button>
                    {!p.remittance && <p className="text-[11.5px] font-semibold text-muted sm:col-span-3">Record the remittance first.</p>}
                  </div>
                ) : null}
              </li>
              <li className="rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13px] font-extrabold">3 · Policy number and documents</p>
                  {p.policyNumber && p.documents.length ? <Badge tone="success">Uploaded</Badge> : <Badge tone="warning">Outstanding</Badge>}
                </div>
                {canEdit && !p.policyNumber && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input placeholder="Policy number from the insurer" value={num} onChange={(e) => setNum(e.target.value)} className={`${inputCls} max-w-xs`} />
                    <Button
                      variant="outline"
                      disabled={!num.trim()}
                      onClick={() => {
                        update(`Policy number recorded: ${num.trim()}`, { policyNumber: num.trim() }, "Recorded policy number", undefined, num.trim());
                        toast("Policy number saved");
                      }}
                    >
                      Save number
                    </Button>
                  </div>
                )}
                <ul className="mt-3 space-y-1.5">
                  {p.documents.map((d) => (
                    <li key={d.name} className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2 text-[12px]">
                      <FileText size={13} className="text-muted" /> <span className="flex-1 font-semibold">{d.name}</span>
                      <span className="text-muted">{date(d.uploadedAt)}</span>
                    </li>
                  ))}
                </ul>
                {canEdit && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <select value={docName} onChange={(e) => setDocName(e.target.value)} className={`${inputCls} max-w-xs`}>
                      <option value="">Document type…</option>
                      <option>Certificate of insurance.pdf</option>
                      <option>Policy schedule.pdf</option>
                      <option>Policy wording.pdf</option>
                    </select>
                    <Button
                      variant="outline"
                      disabled={!docName}
                      onClick={() => {
                        setPolicies((list) => patchById(list, p.id, (x) => ({ documents: [...x.documents.filter((d) => d.name !== docName), { name: docName, uploadedAt: new Date().toISOString() }] })));
                        audit("Uploaded policy document", p.policyNumber ?? p.id, undefined, docName);
                        setDocName("");
                        toast("Document uploaded. The customer can download it.");
                      }}
                    >
                      <Upload size={13} /> Upload
                    </Button>
                  </div>
                )}
              </li>
            </ol>
            {canEdit && p.status === "Awaiting insurer confirmation" && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  disabled={!canActivate}
                  onClick={() => {
                    update("Policy activated", { status: "Active" }, "Activated policy", "Awaiting insurer confirmation", "Active");
                    toast("Policy is now Active and visible on the customer's dashboard");
                  }}
                >
                  Activate policy
                </Button>
                {!canActivate && <p className="text-[12px] font-semibold text-muted">Needs insurer confirmation, a policy number and at least one document.</p>}
              </div>
            )}
          </Card>
        </div>
        <div className="space-y-4">
          {p.reminders.length > 0 && (
            <Card>
              <CardHeader title="Renewal reminders" description="Email and in-app; SMS at the final stage. Each goes once." />
              <ul className="space-y-2">
                {p.reminders.map((r) => (
                  <li key={r.days} className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-[12px]">
                    <span className="font-semibold">{r.days} days before</span>
                    {r.sentAt ? <Badge tone="success">Sent {date(r.sentAt)}</Badge> : <Badge tone="neutral">Not sent</Badge>}
                  </li>
                ))}
              </ul>
            </Card>
          )}
          {canEdit && ["Renewal due", "Expired", "Active"].includes(p.status) && (
            <Card>
              <CardHeader title="Renewal" description="Starts a fresh quote request pre-filled from this policy." />
              <Button
                variant="dark"
                onClick={() => {
                  const [model, reg] = p.vehicle.split(" · ");
                  const parts = model.split(" ");
                  const nid = `qr-${Date.now()}`;
                  const newReq: AdminQuoteRequest = {
                    id: nid,
                    reference: `QT-2026-${String(600 + quotes.length).padStart(4, "0")}`,
                    customerRef: p.customerRef,
                    customerName: p.customerName,
                    productId: p.productId,
                    coverType: product?.coverType ?? "Comprehensive",
                    status: "Quotation requested",
                    createdAt: new Date().toISOString(),
                    vehicle: { make: parts[0], model: parts.slice(1, -1).join(" "), year: Number(parts.at(-1)) || 0, registration: reg ?? "", value: 0, use: "Private" },
                    owner: p.customerName,
                    documents: ["Previous policy schedule.pdf"],
                    sentTo: [],
                    quotes: [],
                  };
                  setQuotes((list) => [newReq, ...list]);
                  audit("Started renewal quote", p.policyNumber ?? p.id, undefined, newReq.reference);
                  router.push(`/admin/quotes/${nid}`);
                }}
              >
                Start renewal quote
              </Button>
              <p className="mt-2 text-[11.5px] text-muted">Note: renewal requests created in this demo only exist for the session.</p>
            </Card>
          )}
          <Card>
            <CardHeader title="Timeline" />
            <Timeline events={p.timeline} formatDate={dateTime} />
          </Card>
          {p.status === "Expired" && <Notice tone="warning">This policy has expired. Claims can&apos;t be filed against it.</Notice>}
        </div>
      </div>
    </ModuleGate>
  );
}
