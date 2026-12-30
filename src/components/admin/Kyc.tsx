"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Check, FileImage, MessageSquare, ShieldQuestion, X } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td, Timeline } from "@/components/ui/Layout";
import { Dialog, useToast } from "@/components/ui/Interactive";
import { date, dateTime } from "@/lib/format";
import { KYC_STATUSES } from "@/lib/statuses";
import { STAFF_DIRECTORY } from "@/lib/staff-auth";
import { useStaff } from "./StaffProvider";
import { ageDays, FilterBar, FilterSelect, IdentityValue, ModuleGate, ReadOnlyBadge, SearchBox, SubHeading } from "./common";
import { useAccounts, useCustomers, useKyc } from "./data";
import { patchById } from "./store";

const OFFICERS = STAFF_DIRECTORY.filter((s) => ["Compliance Officer", "Super Administrator"].includes(s.role)).map((s) => s.name);

export function KycQueue() {
  const [kyc] = useKyc();
  const [customers] = useCustomers();
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [officer, setOfficer] = useState("");
  const [since, setSince] = useState("");

  const rows = kyc
    .map((k) => ({ k, c: customers.find((c) => c.id === k.customerRef)! }))
    .filter(
      ({ k, c }) =>
        (!type || c.type === type) &&
        (!status || k.status === status) &&
        (!officer || (officer === "Unassigned" ? !k.assignedTo : k.assignedTo === officer)) &&
        (!since || k.submittedAt >= since) &&
        (!q || `${c.name} ${c.customerId}`.toLowerCase().includes(q.toLowerCase())),
    )
    .sort((a, b) => a.k.submittedAt.localeCompare(b.k.submittedAt));

  const waiting = kyc.filter((k) => ["Submitted", "Under review"].includes(k.status)).length;

  return (
    <ModuleGate module="kyc">
      <PageHeader
        title="KYC review"
        description={`${waiting} profiles waiting. Oldest first. Approving a profile requests its virtual account and notifies the customer.`}
        actions={<ReadOnlyBadge />}
      />
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Name or customer ID" />
          <FilterSelect label="Type" value={type} onChange={setType} options={["Individual", "Business"]} />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={KYC_STATUSES.filter((s) => s !== "Not started" && s !== "In progress")} />
          <FilterSelect label="Officer" value={officer} onChange={setOfficer} options={[...OFFICERS, "Unassigned"]} />
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted">
            Since
            <input
              type="date"
              value={since}
              onChange={(e) => setSince(e.target.value)}
              className="h-10 rounded-full border border-line bg-surface px-3 text-[12px] text-ink outline-none"
            />
          </label>
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="Nothing in this view" description="Clear the filters to see the whole queue." />
        ) : (
          <Table head={["Customer", "Type", "Submitted", "Waiting", "Officer", "Checks", "Status", ""]}>
            {rows.map(({ k, c }) => (
              <tr key={k.id} className="hover:bg-canvas/50">
                <Td>
                  <Link href={`/admin/kyc/${k.id}`} className="font-bold hover:text-brand">
                    {c.name}
                  </Link>
                  <p className="font-mono text-[11px] text-muted">{c.customerId}</p>
                </Td>
                <Td>{c.type}</Td>
                <Td className="text-muted">{date(k.submittedAt)}</Td>
                <Td>{ageDays(k.submittedAt)} d</Td>
                <Td className={k.assignedTo ? "" : "text-muted"}>{k.assignedTo ?? "Unassigned"}</Td>
                <Td>
                  <div className="flex flex-wrap gap-1">
                    {c.duplicates.length > 0 && (
                      <Badge tone="danger">
                        <AlertTriangle size={11} /> Duplicate
                      </Badge>
                    )}
                    <Badge tone={k.providerResult ? "info" : "neutral"}>
                      {k.providerResult ? "Provider checked" : "Manual"}
                    </Badge>
                  </div>
                </Td>
                <Td><StatusBadge status={k.status} /></Td>
                <Td>
                  <Link href={`/admin/kyc/${k.id}`} className="text-[12px] font-bold hover:text-brand">
                    Review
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

function CheckRow({ label, value }: { label: string; value: string }) {
  const ok = value === "Match";
  return (
    <li className="flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-[12.5px]">
      <span className="font-semibold text-ink">{label}</span>
      <Badge tone={ok ? "success" : value === "Partial" ? "warning" : "danger"}>
        {ok ? <Check size={11} /> : <X size={11} />} {value}
      </Badge>
    </li>
  );
}

export function KycReview({ id }: { id: string }) {
  const { staff, readOnly, audit } = useStaff();
  const [kyc, setKyc] = useKyc();
  const [customers, setCustomers] = useCustomers();
  const [, setAccounts] = useAccounts();
  const [dialog, setDialog] = useState<null | "approve" | "reject" | "info">(null);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState(0);
  const { toast, toastNode } = useToast();

  const k = kyc.find((x) => x.id === id);
  const c = k ? customers.find((x) => x.id === k.customerRef) : undefined;
  if (!k || !c) return null;

  const decided = ["Approved", "Rejected"].includes(k.status);
  const record = `${c.customerId} ${c.name}`;
  const rep = c.business ? customers.find((x) => x.id === c.business!.representativeId) : null;

  function decide(status: "Approved" | "Rejected" | "More information needed", title: string, note?: string) {
    const now = new Date().toISOString();
    setKyc((list) => patchById(list, k!.id, { status, assignedTo: k!.assignedTo ?? staff!.name }));
    setCustomers((list) =>
      patchById(list, c!.id, (x) => ({
        kycStatus: status,
        virtualAccount:
          status === "Approved"
            ? { bankName: "Ardent Microfinance Bank", accountNumber: "Requested", status: "Pending" as const }
            : x.virtualAccount,
        timeline: [{ title, at: now, by: staff!.name, note }, ...x.timeline],
      })),
    );
    if (status === "Approved") {
      setAccounts((list) => [
        {
          id: `va-${Date.now()}`,
          customerRef: c!.id,
          bankName: "Ardent Microfinance Bank",
          accountNumber: "Requested",
          accountName: `Insuro / ${c!.name}`,
          type: c!.type,
          providerRef: "Awaiting provider",
          createdAt: now,
          status: "Pending",
        },
        ...list,
      ]);
    }
    audit(
      status === "Approved" ? "Approved KYC" : status === "Rejected" ? "Rejected KYC" : "Requested more information",
      record,
      k!.status,
      note ? `${status} · ${note}` : status,
    );
    setDialog(null);
    setText("");
    toast(
      status === "Approved"
        ? `Approved. Virtual account requested for ${c!.name}${c!.type === "Business" ? " — not for the director" : ""}.`
        : status === "Rejected"
          ? "Rejected. The customer sees the reason and can resubmit."
          : "Request sent to the customer by email and in-app.",
    );
  }

  return (
    <ModuleGate module="kyc">
      {toastNode}
      <PageHeader
        back={{ href: "/admin/kyc", label: "KYC queue" }}
        eyebrow={`${c.type} KYC · ${c.customerId}`}
        title={c.name}
        actions={
          <>
            <StatusBadge status={k.status} />
            <ReadOnlyBadge />
          </>
        }
      />

      {c.duplicates.length > 0 && (
        <Notice tone="danger" title="Duplicate warning" className="mb-4">
          {c.duplicates.map((d) => {
            const other = customers.find((x) => x.id === d.otherId);
            return (
              <span key={d.field + d.otherId} className="mr-3 inline-block">
                {d.field} also used by{" "}
                <Link href={`/admin/customers/${d.otherId}`} className="font-bold underline">
                  {other?.name} ({other?.customerId}, {other?.kycStatus})
                </Link>
              </span>
            );
          })}
          <span className="block">Duplicates are never accepted silently. Resolve before approving.</span>
        </Notice>
      )}

      {!readOnly && !decided && (
        <div className="mb-5 flex flex-wrap gap-2 rounded-3xl bg-night p-4">
          <p className="mr-auto self-center text-[12.5px] font-semibold text-white/80">
            Decision is logged with your name and the time.
          </p>
          <Button onClick={() => setDialog("approve")}>
            <Check size={14} /> Approve
          </Button>
          <Button variant="light" onClick={() => setDialog("info")}>
            <MessageSquare size={14} /> Request information
          </Button>
          <Button variant="danger" onClick={() => setDialog("reject")}>
            <X size={14} /> Reject
          </Button>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: submitted data */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Submitted data" description={`Submitted ${dateTime(k.submittedAt)} · ${k.assignedTo ?? "Unassigned"}`} />
            <KeyValue
              items={[
                { label: "Email", value: c.email },
                { label: "Phone", value: c.phone },
                ...(c.dob ? [{ label: "Date of birth", value: date(c.dob) }] : []),
                { label: "Address", value: c.address },
                { label: "ID type", value: k.idType },
                { label: "ID number", value: <span className="font-mono">{k.idNumber}</span> },
                ...(c.type === "Individual"
                  ? [
                      { label: "BVN", value: <IdentityValue label="BVN" value={c.bvn} record={record} /> },
                      { label: "NIN", value: <IdentityValue label="NIN" value={c.nin} record={record} /> },
                    ]
                  : []),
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
                  { label: "Income", value: c.employment.income },
                  { label: "Source of funds", value: c.employment.sourceOfFunds },
                  { label: "Bank", value: c.employment.bank },
                  { label: "Obligations", value: c.employment.obligations },
                ]}
              />
            </Card>
          )}
          {c.business && (
            <Card>
              <CardHeader title="Business information" />
              <KeyValue
                items={[
                  { label: "CAC number", value: c.business.cac },
                  { label: "Type", value: c.business.businessType },
                  { label: "Industry", value: c.business.industry },
                  { label: "Incorporated", value: date(c.business.incorporated) },
                  { label: "TIN", value: c.business.tin },
                  { label: "Turnover", value: c.business.turnover },
                ]}
              />
              <div className="mt-5">
                <SubHeading>Directors and owners ({c.business.directors.length})</SubHeading>
                <ul className="space-y-2">
                  {c.business.directors.map((d) => (
                    <li key={d.name} className="rounded-2xl bg-canvas p-3 text-[12.5px]">
                      <p className="font-bold text-ink">
                        {d.name} <span className="font-semibold text-muted">· {d.position} · {d.shareholding}</span>
                      </p>
                      <div className="mt-1 text-muted">
                        BVN <IdentityValue label="BVN" value={d.bvn} record={`${c.customerId} director ${d.name}`} /> · DOB {date(d.dob)} · {d.phone}
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[11.5px] text-muted">Directors are reviewed by staff in the MVP; automatic director checks come later.</p>
              </div>
              <div className="mt-5">
                <SubHeading>Authorised representative</SubHeading>
                {rep ? (
                  <p className="text-[13px]">
                    <Link href={`/admin/customers/${rep.id}`} className="font-bold underline hover:text-brand">
                      {rep.name}
                    </Link>{" "}
                    <StatusBadge status={rep.kycStatus} />
                    {rep.kycStatus !== "Approved" && (
                      <span className="mt-1 block text-[12px] font-semibold text-amber-700">
                        The representative must be a verified individual before this business can be approved.
                      </span>
                    )}
                  </p>
                ) : (
                  <p className="text-[12.5px] text-muted">None nominated</p>
                )}
              </div>
            </Card>
          )}
          <Card>
            <CardHeader title="Consents" />
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {c.consents.map((x) => (
                <li key={x.purpose} className="flex justify-between rounded-xl bg-canvas px-3 py-2 text-[12px]">
                  <span>{x.purpose} <span className="text-muted">{x.version}</span></span>
                  <span className={x.given ? "font-bold text-emerald-700" : "text-muted"}>{x.given ? "Given" : "No"}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Right: documents and checks */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="Documents" description={`${k.documents.length} files`} />
            <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border border-line bg-canvas text-center">
              <FileImage size={36} className="text-muted" />
              <p className="mt-3 text-[13px] font-bold text-ink">{k.documents[preview]?.name}</p>
              <p className="text-[11.5px] text-muted">{k.documents[preview]?.kind} · preview opens through a short-lived signed link</p>
            </div>
            <ul className="mt-3 flex flex-wrap gap-2">
              {k.documents.map((d, i) => (
                <li key={d.name}>
                  <button
                    type="button"
                    onClick={() => setPreview(i)}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold ${i === preview ? "bg-night text-white dark:bg-ink dark:text-page" : "bg-canvas text-ink hover:bg-line"}`}
                  >
                    {d.kind}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Provider check" />
            {k.providerResult ? (
              <>
                <p className="mb-3 text-[12px] text-muted">
                  {k.providerResult.provider} · {dateTime(k.providerResult.checkedAt)}
                </p>
                <ul className="space-y-1.5">
                  <CheckRow label="BVN" value={k.providerResult.bvn} />
                  <CheckRow label="NIN" value={k.providerResult.nin} />
                  <CheckRow label="Name" value={k.providerResult.name} />
                  <CheckRow label="Date of birth" value={k.providerResult.dob} />
                </ul>
              </>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl bg-canvas p-4 text-[12.5px]">
                <ShieldQuestion size={18} className="shrink-0 text-muted" />
                <p>
                  <span className="font-bold text-ink">No provider connected — manual review.</span>{" "}
                  <span className="text-muted">Check the ID document, date of birth and address against the submitted data.</span>
                </p>
              </div>
            )}
          </Card>
          <Card>
            <CardHeader title="History" />
            <Timeline events={c.timeline} formatDate={dateTime} />
          </Card>
        </div>
      </div>

      <Dialog
        open={dialog === "approve"}
        onClose={() => setDialog(null)}
        title={`Approve ${c.name}?`}
        description={`This requests a dedicated virtual account for ${c.type === "Business" ? "the business profile, not for a director" : "this customer"} and unlocks credit and insurance.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button onClick={() => decide("Approved", "KYC approved")}>Approve</Button>
          </>
        }
      >
        {c.duplicates.length > 0 && (
          <Notice tone="warning">This profile has unresolved duplicate warnings.</Notice>
        )}
      </Dialog>
      <Dialog
        open={dialog === "reject"}
        onClose={() => setDialog(null)}
        title="Reject KYC"
        description="The customer sees this reason with next steps and can resubmit."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant="danger" disabled={text.trim().length < 5} onClick={() => decide("Rejected", "KYC rejected", text.trim())}>
              Reject
            </Button>
          </>
        }
      >
        <label className="block text-[12.5px] font-bold">
          Reason (required)
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="mt-1.5 w-full rounded-2xl border border-line bg-surface p-3 text-[13px] font-normal outline-none focus:border-ink" />
        </label>
      </Dialog>
      <Dialog
        open={dialog === "info"}
        onClose={() => setDialog(null)}
        title="Request more information"
        description="Sent to the customer by email and in-app. Status becomes More information needed."
        footer={
          <>
            <Button variant="outline" onClick={() => setDialog(null)}>Cancel</Button>
            <Button disabled={text.trim().length < 5} onClick={() => decide("More information needed", "More information requested", text.trim())}>
              Send request
            </Button>
          </>
        }
      >
        <label className="block text-[12.5px] font-bold">
          Message to the customer
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="e.g. Please upload a clear photo of the front of your ID." className="mt-1.5 w-full rounded-2xl border border-line bg-surface p-3 text-[13px] font-normal outline-none focus:border-ink" />
        </label>
      </Dialog>
    </ModuleGate>
  );
}
