"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td } from "@/components/ui/Layout";
import { useToast } from "@/components/ui/Interactive";
import { money } from "@/lib/format";
import { INSURANCE_LINES } from "@/lib/insurance-lines";
import type { InsuranceProduct, Insurer, Lender } from "@/lib/mock/catalogue";
import { useStaff } from "./StaffProvider";
import { FilterBar, FilterSelect, inputCls, MiniField, ModuleGate, ReadOnlyBadge, SearchBox } from "./common";
import { useInsurers, useLenders, useProducts } from "./data";
import { patchById } from "./store";

/* ═══════════════ Lending partners ═══════════════ */

export function LendersList() {
  const [lenders] = useLenders();
  const { readOnly, role } = useStaff();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const canEdit = !readOnly && ["Super Administrator", "Credit Operations Officer", "Credit Risk Manager"].includes(role);
  const rows = lenders.filter(
    (l) => (!status || (status === "Active") === l.active) && (!q || l.name.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <ModuleGate module="lenders">
      <PageHeader
        title="Lending partners"
        description="Lenders make credit decisions and disburse. Their criteria drive which applications can be routed to them."
        actions={
          <>
            <ReadOnlyBadge />
            {canEdit && (
              <ButtonLink href="/admin/lenders/new">
                <Plus size={14} /> Add lender
              </ButtonLink>
            )}
          </>
        }
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Lender name" />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={["Active", "Inactive"]} />
        </FilterBar>
        <Table head={["Lender", "Products", "Amount range", "Customers", "Interest", "Turnaround", "Status"]}>
          {rows.map((l) => (
            <tr key={l.id} className="hover:bg-canvas/50">
              <Td>
                <Link href={`/admin/lenders/${l.id}`} className="font-bold hover:text-brand">
                  {l.name}
                </Link>
                <p className="text-[11px] text-muted">{l.type}</p>
              </Td>
              <Td>{l.products.join(", ")}</Td>
              <Td>{money(l.minAmount)} – {money(l.maxAmount)}</Td>
              <Td>{l.customerTypes.join(", ")}</Td>
              <Td>{l.interestRange}</Td>
              <Td className="text-muted">{l.turnaround}</Td>
              <Td><StatusBadge status={l.active ? "Active" : "Inactive"} /></Td>
            </tr>
          ))}
        </Table>
      </Card>
    </ModuleGate>
  );
}

const EMPTY_LENDER: Lender = {
  id: "",
  name: "",
  type: "Microfinance bank",
  contactName: "",
  contactEmail: "",
  products: ["Personal loan"],
  minAmount: 100000,
  maxAmount: 1000000,
  customerTypes: ["Individual"],
  interestRange: "",
  tenorRange: "",
  documents: [],
  collateral: "",
  geography: "",
  turnaround: "",
  commission: "",
  agreementRef: "",
  active: true,
};

export function LenderForm({ id }: { id?: string }) {
  const router = useRouter();
  const { readOnly, role, audit } = useStaff();
  const [lenders, setLenders] = useLenders();
  const existing = id ? lenders.find((l) => l.id === id) : undefined;
  const [f, setF] = useState<Lender>(existing ?? EMPTY_LENDER);
  const [docs, setDocs] = useState((existing ?? EMPTY_LENDER).documents.join("\n"));
  const { toast, toastNode } = useToast();
  const canEdit = !readOnly && ["Super Administrator", "Credit Operations Officer", "Credit Risk Manager"].includes(role);
  const set = <K extends keyof Lender>(k: K, v: Lender[K]) => setF((p) => ({ ...p, [k]: v }));
  const toggle = <T extends string>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  function save() {
    const record = { ...f, documents: docs.split("\n").map((s) => s.trim()).filter(Boolean) };
    if (existing) {
      setLenders((list) => patchById(list, existing.id, record));
      audit("Updated lender record", record.name, existing.active ? "Active" : "Inactive", record.active ? "Active" : "Inactive");
      toast("Lender saved");
    } else {
      const newId = `lnd-${Date.now()}`;
      setLenders((list) => [...list, { ...record, id: newId }]);
      audit("Added lending partner", record.name);
      router.push(`/admin/lenders/${newId}`);
    }
  }

  const valid = f.name.trim() && f.contactEmail.trim() && f.products.length && f.customerTypes.length && f.maxAmount >= f.minAmount;

  return (
    <ModuleGate module="lenders">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/lenders", label: "Lending partners" }}
        eyebrow={existing ? existing.agreementRef : "New partner"}
        title={existing ? existing.name : "Add lending partner"}
        actions={
          <>
            {existing && <StatusBadge status={existing.active ? "Active" : "Inactive"} />}
            <ReadOnlyBadge />
          </>
        }
      />
      {!canEdit && <Notice className="mb-4">Your role can view lender records but not change them.</Notice>}
      <fieldset disabled={!canEdit} className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Company profile" />
          <div className="grid gap-3 sm:grid-cols-2">
            <MiniField label="Name" className="sm:col-span-2"><input value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Type">
              <select value={f.type} onChange={(e) => set("type", e.target.value as Lender["type"])} className={inputCls}>
                <option>Microfinance bank</option>
                <option>Finance company</option>
                <option>Commercial bank</option>
              </select>
            </MiniField>
            <MiniField label="Agreement reference"><input value={f.agreementRef} onChange={(e) => set("agreementRef", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Contact name"><input value={f.contactName} onChange={(e) => set("contactName", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Contact email"><input type="email" value={f.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Geography"><input value={f.geography} onChange={(e) => set("geography", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Turnaround"><input value={f.turnaround} onChange={(e) => set("turnaround", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Commission terms"><input value={f.commission} onChange={(e) => set("commission", e.target.value)} placeholder="1.5% of disbursed amount" className={inputCls} /></MiniField>
            <label className="flex items-center gap-2 self-end pb-2 text-[13px] font-bold">
              <input type="checkbox" checked={f.active} onChange={(e) => set("active", e.target.checked)} className="h-4 w-4 accent-brand" /> Active partner
            </label>
          </div>
        </Card>
        <Card>
          <CardHeader title="Lending criteria" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="mb-1 text-[11.5px] font-bold text-muted">Products</p>
              <div className="flex gap-2">
                {(["Personal loan", "Business loan"] as const).map((p) => (
                  <label key={p} className="flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-[12px] font-bold">
                    <input type="checkbox" checked={f.products.includes(p)} onChange={() => set("products", toggle(f.products, p))} className="accent-brand" /> {p}
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <p className="mb-1 text-[11.5px] font-bold text-muted">Accepted customer types</p>
              <div className="flex gap-2">
                {(["Individual", "Business"] as const).map((p) => (
                  <label key={p} className="flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-[12px] font-bold">
                    <input type="checkbox" checked={f.customerTypes.includes(p)} onChange={() => set("customerTypes", toggle(f.customerTypes, p))} className="accent-brand" /> {p}
                  </label>
                ))}
              </div>
            </div>
            <MiniField label="Minimum amount (₦)"><input inputMode="numeric" value={f.minAmount} onChange={(e) => set("minAmount", Number(e.target.value.replace(/\D/g, "")))} className={inputCls} /></MiniField>
            <MiniField label="Maximum amount (₦)"><input inputMode="numeric" value={f.maxAmount} onChange={(e) => set("maxAmount", Number(e.target.value.replace(/\D/g, "")))} className={inputCls} /></MiniField>
            <MiniField label="Interest range"><input value={f.interestRange} onChange={(e) => set("interestRange", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Tenor range"><input value={f.tenorRange} onChange={(e) => set("tenorRange", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Collateral" className="sm:col-span-2"><input value={f.collateral} onChange={(e) => set("collateral", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Required documents (one per line)" className="sm:col-span-2">
              <textarea rows={4} value={docs} onChange={(e) => setDocs(e.target.value)} className={`${inputCls} h-auto py-2`} />
            </MiniField>
          </div>
        </Card>
      </fieldset>
      {canEdit && (
        <div className="mt-5 flex gap-2">
          <Button onClick={save} disabled={!valid}>{existing ? "Save changes" : "Add lender"}</Button>
          {!valid && <p className="self-center text-[12px] text-muted">Name, contact email, at least one product and customer type, and a valid amount range are required.</p>}
        </div>
      )}
    </ModuleGate>
  );
}

/* ═══════════════ Insurance products ═══════════════ */

export function ProductsList() {
  const [products, setProducts] = useProducts();
  const [insurers] = useInsurers();
  const { readOnly, role, audit } = useStaff();
  const { toast, toastNode } = useToast();
  const canEdit = !readOnly && ["Super Administrator", "Insurance Operations Officer"].includes(role);
  return (
    <ModuleGate module="products">
      {toastNode}
      <PageHeader
        title="Insurance catalogue"
        description="Customers only see active products from active insurers authorised for distribution. A category goes live on the site and dashboard as soon as it has one; until then customers see Coming soon."
        actions={<ReadOnlyBadge />}
      />
      <Card className="mb-4">
        <CardHeader title="Categories" />
        <ul className="flex flex-wrap gap-2">
          {INSURANCE_LINES.map((l) => {
            const count = products.filter(
              (p) => p.line === l.key && p.status === "Active" && insurers.find((i) => i.id === p.insurerId)?.active,
            ).length;
            return (
              <li key={l.key}>
                <Badge tone={count ? "success" : "neutral"}>
                  {l.short} · {count ? `Live (${count})` : "Coming soon"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>
      <Card>
        <Table head={["Product", "Insurer", "Category", "Cover", "From", "Status", "Shown to customers", ""]}>
          {products.map((p) => {
            const ins = insurers.find((i) => i.id === p.insurerId);
            const shown = p.status === "Active" && !!ins?.active;
            return (
              <tr key={p.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/products/${p.id}`} className="font-bold hover:text-brand">{p.name}</Link>
                </Td>
                <Td>{ins?.short}{!ins?.active && <Badge tone="neutral" className="ml-1.5">Insurer inactive</Badge>}</Td>
                <Td>{p.category}</Td>
                <Td>{p.coverType}</Td>
                <Td>{money(p.fromPremium)}</Td>
                <Td><StatusBadge status={p.status} /></Td>
                <Td>{shown ? <Badge tone="success">Yes</Badge> : <Badge tone="neutral">No</Badge>}</Td>
                <Td>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const next = p.status === "Active" ? "Unavailable" : "Active";
                        setProducts((list) => patchById(list, p.id, { status: next }));
                        audit("Changed product status", p.name, p.status, next);
                        toast(`${p.name} is now ${next.toLowerCase()}`);
                      }}
                    >
                      {p.status === "Active" ? "Deactivate" : "Activate"}
                    </Button>
                  )}
                </Td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </ModuleGate>
  );
}

function ListEditor({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <MiniField label={`${label} (one per line)`} className="sm:col-span-2">
      <textarea rows={4} value={value.join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} className={`${inputCls} h-auto py-2`} />
    </MiniField>
  );
}

export function ProductForm({ id }: { id: string }) {
  const [products, setProducts] = useProducts();
  const [insurers] = useInsurers();
  const { readOnly, role, audit } = useStaff();
  const { toast, toastNode } = useToast();
  const existing = products.find((p) => p.id === id);
  const [f, setF] = useState<InsuranceProduct | undefined>(existing);
  if (!f || !existing) return null;
  const canEdit = !readOnly && ["Super Administrator", "Insurance Operations Officer"].includes(role);
  const set = <K extends keyof InsuranceProduct>(k: K, v: InsuranceProduct[K]) => setF((p) => (p ? { ...p, [k]: v } : p));
  const clean = (l: string[]) => l.map((s) => s.trim()).filter(Boolean);

  return (
    <ModuleGate module="products">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/products", label: "Catalogue" }}
        eyebrow={`${f.category} · ${insurers.find((i) => i.id === f.insurerId)?.short}`}
        title={existing.name}
        actions={<><StatusBadge status={existing.status} /><ReadOnlyBadge /></>}
      />
      <fieldset disabled={!canEdit} className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Product" />
          <div className="grid gap-3 sm:grid-cols-2">
            <MiniField label="Product name" className="sm:col-span-2"><input value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Insurer">
              <select value={f.insurerId} onChange={(e) => set("insurerId", e.target.value)} className={inputCls}>
                {insurers.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </MiniField>
            <MiniField label="Category"><input value={f.category} disabled className={inputCls} /></MiniField>
            <MiniField label="Cover type">
              <select value={f.coverType} onChange={(e) => set("coverType", e.target.value as InsuranceProduct["coverType"])} className={inputCls}>
                <option>Comprehensive</option>
                <option>Third party, fire & theft</option>
                <option>Third party</option>
              </select>
            </MiniField>
            <MiniField label="Status">
              <select value={f.status} onChange={(e) => set("status", e.target.value as InsuranceProduct["status"])} className={inputCls}>
                <option>Active</option>
                <option>Unavailable</option>
              </select>
            </MiniField>
            <MiniField label="Premium basis" className="sm:col-span-2"><input value={f.premiumBasis} onChange={(e) => set("premiumBasis", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Indicative from (₦)"><input inputMode="numeric" value={f.fromPremium} onChange={(e) => set("fromPremium", Number(e.target.value.replace(/\D/g, "")))} className={inputCls} /></MiniField>
            <MiniField label="Policy duration"><input value={f.duration} onChange={(e) => set("duration", e.target.value)} className={inputCls} /></MiniField>
            <MiniField label="Summary" className="sm:col-span-2"><textarea rows={3} value={f.summary} onChange={(e) => set("summary", e.target.value)} className={`${inputCls} h-auto py-2`} /></MiniField>
            <MiniField label="Renewal terms" className="sm:col-span-2"><textarea rows={2} value={f.renewalTerms} onChange={(e) => set("renewalTerms", e.target.value)} className={`${inputCls} h-auto py-2`} /></MiniField>
          </div>
        </Card>
        <Card>
          <CardHeader title="Cover details" />
          <div className="grid gap-3 sm:grid-cols-2">
            <ListEditor label="Coverage" value={f.coverage} onChange={(v) => set("coverage", v)} />
            <ListEditor label="Benefits" value={f.benefits} onChange={(v) => set("benefits", v)} />
            <ListEditor label="Exclusions" value={f.exclusions} onChange={(v) => set("exclusions", v)} />
            <ListEditor label="Claim requirements" value={f.claimRequirements} onChange={(v) => set("claimRequirements", v)} />
          </div>
        </Card>
      </fieldset>
      {canEdit && (
        <Button
          className="mt-5"
          onClick={() => {
            const rec = { ...f, coverage: clean(f.coverage), benefits: clean(f.benefits), exclusions: clean(f.exclusions), claimRequirements: clean(f.claimRequirements) };
            setProducts((list) => patchById(list, f.id, rec));
            audit("Updated insurance product", f.name, existing.status, rec.status);
            toast("Product saved");
          }}
        >
          Save product
        </Button>
      )}
    </ModuleGate>
  );
}

/* ═══════════════ Insurers ═══════════════ */

export function InsurersPage() {
  const [insurers, setInsurers] = useInsurers();
  const { readOnly, role, audit } = useStaff();
  const { toast, toastNode } = useToast();
  const [editing, setEditing] = useState<Insurer | null>(null);
  const canEdit = !readOnly && ["Super Administrator", "Insurance Operations Officer"].includes(role);
  return (
    <ModuleGate module="insurers">
      {toastNode}
      <PageHeader
        title="Insurers"
        description="Insurers underwrite, issue policies and decide claims. Those without APIs are handled by staff through email or their portal."
        actions={<ReadOnlyBadge />}
      />
      {insurers.length === 0 && <EmptyState title="No insurers" />}
      <div className="grid gap-4 lg:grid-cols-2">
        {insurers.map((i) => {
          const isEditing = editing?.id === i.id;
          const f = isEditing ? editing! : i;
          return (
            <Card key={i.id}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[15px] font-extrabold text-ink">{i.name}</p>
                  <p className="text-[12px] text-muted">{i.agreementRef} · route: {i.route}</p>
                </div>
                <StatusBadge status={i.active ? "Active" : "Inactive"} />
              </div>
              <fieldset disabled={!isEditing} className="grid gap-3 sm:grid-cols-2">
                <MiniField label="Contact name"><input value={f.contactName} onChange={(e) => setEditing({ ...f, contactName: e.target.value })} className={inputCls} /></MiniField>
                <MiniField label="Contact email"><input value={f.contactEmail} onChange={(e) => setEditing({ ...f, contactEmail: e.target.value })} className={inputCls} /></MiniField>
                <MiniField label="Phone"><input value={f.phone} onChange={(e) => setEditing({ ...f, phone: e.target.value })} className={inputCls} /></MiniField>
                <MiniField label="Agreed route">
                  <select value={f.route} onChange={(e) => setEditing({ ...f, route: e.target.value as Insurer["route"] })} className={inputCls}>
                    <option>Email</option>
                    <option>Portal</option>
                  </select>
                </MiniField>
                <MiniField label="Agreement reference"><input value={f.agreementRef} onChange={(e) => setEditing({ ...f, agreementRef: e.target.value })} className={inputCls} /></MiniField>
                <label className="flex items-center gap-2 self-end pb-2 text-[13px] font-bold">
                  <input type="checkbox" checked={f.active} onChange={(e) => setEditing({ ...f, active: e.target.checked })} className="h-4 w-4 accent-brand" /> Active
                </label>
                <MiniField label="Authorisation details" className="sm:col-span-2"><input value={f.authorisation} onChange={(e) => setEditing({ ...f, authorisation: e.target.value })} className={inputCls} /></MiniField>
              </fieldset>
              {canEdit && (
                <div className="mt-4 flex gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() => {
                          setInsurers((list) => patchById(list, i.id, editing!));
                          audit("Updated insurer record", i.name, i.active ? "Active" : "Inactive", editing!.active ? "Active" : "Inactive");
                          setEditing(null);
                          toast("Insurer saved");
                        }}
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                    </>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => setEditing(i)}>Edit</Button>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </ModuleGate>
  );
}
