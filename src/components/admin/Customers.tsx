"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Bell, Send } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money } from "@/lib/format";
import { KYC_STATUSES } from "@/lib/statuses";
import { TRANSACTIONS } from "@/lib/mock/customer";
import { insurerById, productById } from "@/lib/mock/catalogue";
import { useStaff } from "./StaffProvider";
import { FilterBar, FilterSelect, IdentityValue, ModuleGate, ReadOnlyBadge, SearchBox, SubHeading } from "./common";
import { useApplications, useClaims, useCustomers, usePolicies } from "./data";
import { patchById } from "./store";

export function CustomersList() {
  const [customers] = useCustomers();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const rows = customers.filter(
    (c) =>
      (!type || c.type === type) &&
      (!status || c.kycStatus === status) &&
      (!q ||
        `${c.name} ${c.customerId} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <ModuleGate module="customers">
      <PageHeader
        title="Customers"
        description="Individuals and businesses. Business profiles are separate records from the person who manages them."
        actions={<ReadOnlyBadge />}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Name, customer ID, email or phone" />
          <FilterSelect label="Type" value={type} onChange={setType} options={["Individual", "Business"]} />
          <FilterSelect label="KYC" value={status} onChange={setStatus} options={KYC_STATUSES} />
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="No customers match" description="Try a different search or clear the filters." />
        ) : (
          <Table head={["Customer", "Customer ID", "Type", "KYC", "Contact", "Registered", ""]}>
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/customers/${c.id}`} className="font-bold hover:text-brand">
                    {c.name}
                  </Link>
                  {c.duplicates.length > 0 && (
                    <Badge tone="danger" className="ml-2">
                      <AlertTriangle size={11} /> Duplicate
                    </Badge>
                  )}
                </Td>
                <Td className="font-mono text-[12px]">{c.customerId}</Td>
                <Td>{c.type}</Td>
                <Td>
                  <StatusBadge status={c.kycStatus} />
                </Td>
                <Td className="text-muted">
                  {c.email}
                  <br />
                  {c.phone}
                </Td>
                <Td className="text-muted">{date(c.registeredAt)}</Td>
                <Td>
                  <Link href={`/admin/customers/${c.id}`} className="text-[12px] font-bold hover:text-brand">
                    Open
                  </Link>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

type Tab = "profile" | "products" | "transactions" | "timeline";

export function CustomerDetail({ id }: { id: string }) {
  const { staff, role, audit } = useStaff();
  const [customers, setCustomers] = useCustomers();
  const [apps] = useApplications();
  const [policies] = usePolicies();
  const [claims] = useClaims();
  const [tab, setTab] = useState<Tab>("profile");
  const [note, setNote] = useState("");
  const { toast, toastNode } = useToast();
  const c = customers.find((x) => x.id === id);
  if (!c) return null;

  const myApps = apps.filter((a) => a.customerRef === c.id);
  const myPolicies = policies.filter((p) => p.customerRef === c.id);
  const myClaims = claims.filter((x) => x.customerRef === c.id);
  const isDemoPair = c.id === "cus-001" || c.id === "cus-002";
  const myTxns = isDemoPair
    ? TRANSACTIONS.filter((t) => t.profile === (c.id === "cus-001" ? "individual" : "business"))
    : [];
  const canNote = role !== "Auditor";
  const rep = c.business ? customers.find((x) => x.id === c.business!.representativeId) : null;

  function addNote() {
    if (!note.trim() || !staff) return;
    setCustomers((list) =>
      patchById(list, c!.id, (x) => ({
        notes: [{ by: staff.name, at: new Date().toISOString(), text: note.trim() }, ...x.notes],
      })),
    );
    audit("Added customer note", `${c!.customerId} ${c!.name}`);
    setNote("");
    toast("Note added");
  }

  return (
    <ModuleGate module="customers">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/customers", label: "Customers" }}
        eyebrow={`${c.type} · ${c.customerId}`}
        title={c.name}
        actions={
          <>
            <StatusBadge status={c.kycStatus} />
            <ReadOnlyBadge />
          </>
        }
      />

      {c.duplicates.length > 0 && (
        <Notice tone="danger" title="Possible duplicate identity" className="mb-4">
          {c.duplicates.map((d) => {
            const other = customers.find((x) => x.id === d.otherId);
            return (
              <span key={d.field + d.otherId} className="mr-3 inline-block">
                {d.field} matches{" "}
                <Link href={`/admin/customers/${d.otherId}`} className="font-bold underline">
                  {other?.name} ({other?.customerId})
                </Link>
              </span>
            );
          })}
        </Notice>
      )}

      <Tabs<Tab>
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "profile", label: "Profile" },
          { value: "products", label: "Credit & insurance", count: myApps.length + myPolicies.length + myClaims.length },
          { value: "transactions", label: "Transactions", count: myTxns.length },
          { value: "timeline", label: "Timeline" },
        ]}
      />

      {tab === "profile" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader title="Details" />
              <KeyValue
                items={[
                  { label: "Email", value: c.email },
                  { label: "Phone", value: c.phone },
                  ...(c.dob ? [{ label: "Date of birth", value: date(c.dob) }] : []),
                  { label: c.type === "Business" ? "Registered address" : "Address", value: c.address },
                  ...(c.type === "Individual"
                    ? [
                        { label: "BVN", value: <IdentityValue label="BVN" value={c.bvn} record={`${c.customerId} ${c.name}`} /> },
                        { label: "NIN", value: <IdentityValue label="NIN" value={c.nin} record={`${c.customerId} ${c.name}`} /> },
                      ]
                    : []),
                  { label: "Registered", value: dateTime(c.registeredAt) },
                ]}
              />
            </Card>
            {c.employment && (
              <Card>
                <CardHeader title="Employment and finances" />
                <KeyValue
                  items={[
                    { label: "Status", value: c.employment.status },
                    { label: "Employer", value: c.employment.employer },
                    { label: "Occupation", value: c.employment.occupation },
                    { label: "Income", value: c.employment.income },
                    { label: "Monthly expenses", value: c.employment.expenses },
                    { label: "Source of funds", value: c.employment.sourceOfFunds },
                    { label: "Bank account", value: c.employment.bank },
                    { label: "Credit obligations", value: c.employment.obligations },
                  ]}
                />
              </Card>
            )}
            {c.business && (
              <Card>
                <CardHeader title="Business" />
                <KeyValue
                  items={[
                    { label: "CAC number", value: c.business.cac },
                    { label: "Business type", value: c.business.businessType },
                    { label: "Industry", value: c.business.industry },
                    { label: "Incorporated", value: date(c.business.incorporated) },
                    { label: "TIN", value: c.business.tin },
                    { label: "Turnover", value: c.business.turnover },
                    { label: "Nature of business", value: c.business.nature },
                    {
                      label: "Authorised representative",
                      value: rep ? (
                        <Link href={`/admin/customers/${rep.id}`} className="underline hover:text-brand">
                          {rep.name}
                        </Link>
                      ) : (
                        "—"
                      ),
                    },
                  ]}
                />
                <div className="mt-6">
                  <SubHeading>Directors and beneficial owners</SubHeading>
                  <Table head={["Name", "Position", "Shares", "BVN", "Phone"]}>
                    {c.business.directors.map((d) => (
                      <tr key={d.name}>
                        <Td className="font-bold">{d.name}</Td>
                        <Td>{d.position}</Td>
                        <Td>{d.shareholding}</Td>
                        <Td>
                          <IdentityValue label="BVN" value={d.bvn} record={`${c.customerId} director ${d.name}`} />
                        </Td>
                        <Td className="text-muted">{d.phone}</Td>
                      </tr>
                    ))}
                  </Table>
                </div>
              </Card>
            )}
            <Card>
              <CardHeader title="Consents" description="Stored with the wording version and time." />
              <ul className="grid gap-2 sm:grid-cols-2">
                {c.consents.length === 0 && <li className="text-[12.5px] text-muted">No consents recorded yet.</li>}
                {c.consents.map((x) => (
                  <li key={x.purpose} className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-[12px]">
                    <span className="font-semibold text-ink">
                      {x.purpose} <span className="text-muted">{x.version}</span>
                    </span>
                    <Badge tone={x.given ? "success" : "neutral"}>{x.given ? "Given" : "Not given"}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <CardHeader title="Virtual account" />
              {c.virtualAccount ? (
                <KeyValue
                  columns={1}
                  items={[
                    { label: "Bank", value: c.virtualAccount.bankName },
                    { label: "Account number", value: <span className="font-mono">{c.virtualAccount.accountNumber}</span> },
                    { label: "Status", value: <StatusBadge status={c.virtualAccount.status} /> },
                  ]}
                />
              ) : (
                <p className="text-[12.5px] text-muted">Created automatically once KYC is approved.</p>
              )}
            </Card>
            <Card>
              <CardHeader title="Support" description="Support officers can add notes and resend notifications but can't change records." />
              {canNote && (
                <>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder="Add a note to the customer's timeline"
                    className="w-full rounded-2xl border border-line bg-surface p-3 text-[12.5px] outline-none focus:border-ink"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button size="sm" onClick={addNote} disabled={!note.trim()}>
                      <Send size={13} /> Add note
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        audit("Resent last notification", `${c.customerId} ${c.name}`);
                        toast("Last notification resent");
                      }}
                    >
                      <Bell size={13} /> Resend last notification
                    </Button>
                  </div>
                </>
              )}
              <ul className="mt-4 space-y-2">
                {c.notes.map((n, i) => (
                  <li key={i} className="rounded-xl bg-canvas p-3 text-[12px]">
                    <p className="text-ink">{n.text}</p>
                    <p className="mt-1 text-[11px] text-muted">
                      {n.by} · {dateTime(n.at)}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Credit applications" />
            {myApps.length === 0 ? (
              <p className="text-[12.5px] text-muted">No applications.</p>
            ) : (
              <Table head={["Reference", "Product", "Amount", "Status", "Submitted"]}>
                {myApps.map((a) => (
                  <tr key={a.id}>
                    <Td>
                      <Link href={`/admin/credit/${a.id}`} className="font-bold hover:text-brand">
                        {a.reference}
                      </Link>
                    </Td>
                    <Td>{a.product}</Td>
                    <Td>{money(a.amount)}</Td>
                    <Td><StatusBadge status={a.status} /></Td>
                    <Td className="text-muted">{date(a.submittedAt)}</Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
          <Card>
            <CardHeader title="Policies" />
            {myPolicies.length === 0 ? (
              <p className="text-[12.5px] text-muted">No policies.</p>
            ) : (
              <Table head={["Policy", "Product", "Insurer", "Status", "Ends"]}>
                {myPolicies.map((p) => (
                  <tr key={p.id}>
                    <Td>
                      <Link href={`/admin/policies/${p.id}`} className="font-bold hover:text-brand">
                        {p.policyNumber ?? "Pending number"}
                      </Link>
                    </Td>
                    <Td>{productById(p.productId)?.name}</Td>
                    <Td>{insurerById(p.insurerId)?.short}</Td>
                    <Td><StatusBadge status={p.status} /></Td>
                    <Td className="text-muted">{date(p.endDate)}</Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
          <Card>
            <CardHeader title="Claims" />
            {myClaims.length === 0 ? (
              <p className="text-[12.5px] text-muted">No claims.</p>
            ) : (
              <Table head={["Reference", "Category", "Amount", "Status"]}>
                {myClaims.map((x) => (
                  <tr key={x.id}>
                    <Td>
                      <Link href={`/admin/claims/${x.id}`} className="font-bold hover:text-brand">
                        {x.reference}
                      </Link>
                    </Td>
                    <Td>{x.category}</Td>
                    <Td>{money(x.amount)}</Td>
                    <Td><StatusBadge status={x.status} /></Td>
                  </tr>
                ))}
              </Table>
            )}
          </Card>
        </div>
      )}

      {tab === "transactions" && (
        <Card>
          <CardHeader title="Transactions" description="Records are never edited or deleted; mistakes are fixed with linked reversals." />
          {myTxns.length === 0 ? (
            <p className="text-[12.5px] text-muted">No transactions.</p>
          ) : (
            <Table head={["Reference", "Type", "Amount", "Date", "Provider ref", "Status"]}>
              {myTxns.map((t) => (
                <tr key={t.id}>
                  <Td className="font-mono text-[12px]">{t.reference}</Td>
                  <Td>{t.type}</Td>
                  <Td className={t.direction === "Debit" ? "text-muted" : "font-bold"}>
                    {t.direction === "Debit" ? "−" : "+"}
                    {money(t.amount)}
                  </Td>
                  <Td className="text-muted">{dateTime(t.date)}</Td>
                  <Td className="font-mono text-[11.5px] text-muted">{t.providerRef}</Td>
                  <Td><StatusBadge status={t.status} /></Td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      )}

      {tab === "timeline" && (
        <Card>
          <CardHeader title="Full timeline" />
          <Timeline events={c.timeline} formatDate={dateTime} />
        </Card>
      )}
    </ModuleGate>
  );
}
