"use client";

import { useMemo, useState } from "react";
import { Lock, Plus } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, Notice, PageHeader, Table, Td } from "@/components/ui/Layout";
import { Tabs, useToast } from "@/components/ui/Interactive";
import { date, dateTime, money } from "@/lib/format";
import { ROLE_SUMMARY, STAFF_ROLES, type StaffRole } from "@/lib/roles";
import { AUDIT_SEED } from "@/lib/mock/admin";
import { useStaff } from "./StaffProvider";
import { FilterBar, FilterSelect, inputCls, MakerChecker, MiniField, ModuleGate, ReadOnlyBadge, SearchBox, staffName, SubHeading } from "./common";
import {
  useConsents,
  useReminders,
  useRequiredDocs,
  useRoleRequests,
  useSettlement,
  useStaffList,
  useTemplates,
  useThresholds,
} from "./data";
import { patchById, useSessionAudit } from "./store";

/* ═══════════════ Staff & roles ═══════════════ */

export function StaffPage() {
  const { staff, role, readOnly, audit } = useStaff();
  const [list, setList] = useStaffList();
  const [requests, setRequests] = useRoleRequests();
  const { toast, toastNode } = useToast();
  const [nu, setNu] = useState({ name: "", email: "", role: "" as StaffRole | "" });
  const [changing, setChanging] = useState<{ id: string; role: StaffRole | ""; reason: string } | null>(null);
  const canEdit = !readOnly && role === "Super Administrator";
  const nameOf = (id: string) => list.find((s) => s.id === id)?.name ?? staffName(id);

  return (
    <ModuleGate module="staff">
      {toastNode}
      <PageHeader
        title="Staff & roles"
        description="Least privilege: each role only opens the modules it needs. Role changes and new staff roles need a second Super Administrator to approve."
        actions={<ReadOnlyBadge />}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Staff users" description="All staff sign in with an authenticator app (MFA)." />
          <Table head={["Name", "Email", "Role", "Status", ""]}>
            {list.map((s) => (
              <tr key={s.id}>
                <Td className="font-bold">{s.name}{s.id === staff?.id && <Badge tone="dark" className="ml-2">You</Badge>}</Td>
                <Td className="text-muted">{s.email}</Td>
                <Td>{s.role}</Td>
                <Td><StatusBadge status={s.status === "Deactivated" ? "Inactive" : s.status} /></Td>
                <Td>
                  {canEdit && s.status !== "Pending approval" && (
                    <div className="flex flex-wrap gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setChanging({ id: s.id, role: "", reason: "" })} disabled={s.status === "Deactivated"}>Change role</Button>
                      {s.id !== staff?.id && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            const next = s.status === "Active" ? "Deactivated" : "Active";
                            setList((l) => patchById(l, s.id, { status: next }));
                            audit(next === "Active" ? "Reactivated staff user" : "Deactivated staff user", s.name, s.status, next);
                            toast(`${s.name} ${next === "Active" ? "reactivated" : "deactivated"}`);
                          }}
                        >
                          {s.status === "Active" ? "Deactivate" : "Reactivate"}
                        </Button>
                      )}
                    </div>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
          {changing && (
            <div className="mt-4 rounded-2xl border border-line p-4">
              <SubHeading>Request role change for {nameOf(changing.id)}</SubHeading>
              <div className="grid gap-3 sm:grid-cols-2">
                <MiniField label="New role">
                  <select value={changing.role} onChange={(e) => setChanging({ ...changing, role: e.target.value as StaffRole })} className={inputCls}>
                    <option value="">Choose…</option>
                    {STAFF_ROLES.filter((r) => r !== list.find((s) => s.id === changing.id)?.role).map((r) => <option key={r}>{r}</option>)}
                  </select>
                </MiniField>
                <MiniField label="Reason"><input value={changing.reason} onChange={(e) => setChanging({ ...changing, reason: e.target.value })} className={inputCls} /></MiniField>
              </div>
              {changing.role && <p className="mt-2 text-[11.5px] text-muted">{ROLE_SUMMARY[changing.role]}</p>}
              <div className="mt-3 flex gap-2">
                <Button
                  size="sm"
                  disabled={!changing.role || !changing.reason.trim()}
                  onClick={() => {
                    const s = list.find((x) => x.id === changing.id)!;
                    setRequests((r) => [{ id: `rc-${Date.now()}`, staffId: s.id, fromRole: s.role, toRole: changing.role as StaffRole, requestedBy: staff!.id, requestedAt: new Date().toISOString(), reason: changing.reason.trim(), status: "Pending approval" }, ...r]);
                    audit("Requested role change", s.name, s.role, changing.role);
                    setChanging(null);
                    toast("Role change requested. Another Super Administrator must approve it.");
                  }}
                >
                  Submit for approval
                </Button>
                <Button size="sm" variant="outline" onClick={() => setChanging(null)}>Cancel</Button>
              </div>
            </div>
          )}
        </Card>
        {canEdit && (
          <Card className="h-fit">
            <CardHeader title="Add staff user" description="The account stays inactive until the role is approved by a second Super Administrator." />
            <div className="space-y-3">
              <MiniField label="Full name"><input value={nu.name} onChange={(e) => setNu({ ...nu, name: e.target.value })} className={inputCls} /></MiniField>
              <MiniField label="Work email"><input type="email" value={nu.email} onChange={(e) => setNu({ ...nu, email: e.target.value })} placeholder="name@insuro.africa" className={inputCls} /></MiniField>
              <MiniField label="Role">
                <select value={nu.role} onChange={(e) => setNu({ ...nu, role: e.target.value as StaffRole })} className={inputCls}>
                  <option value="">Choose…</option>
                  {STAFF_ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </MiniField>
              <Button
                disabled={!nu.name.trim() || !/^\S+@\S+\.\S+$/.test(nu.email) || !nu.role}
                onClick={() => {
                  const id = `stf-${Date.now()}`;
                  setList((l) => [...l, { id, name: nu.name.trim(), email: nu.email.trim().toLowerCase(), role: nu.role as StaffRole, status: "Pending approval" }]);
                  setRequests((r) => [{ id: `rc-${Date.now()}`, staffId: id, fromRole: null, toRole: nu.role as StaffRole, requestedBy: staff!.id, requestedAt: new Date().toISOString(), reason: "New staff user", status: "Pending approval" }, ...r]);
                  audit("Created staff user", nu.name.trim(), undefined, `${nu.role} · pending approval`);
                  setNu({ name: "", email: "", role: "" });
                  toast("Staff user created, pending role approval");
                }}
              >
                <Plus size={14} /> Create user
              </Button>
            </div>
          </Card>
        )}
      </div>

      <Card className="mt-4">
        <CardHeader title="Role change requests" description="The person who requested a change can't approve it." />
        {requests.length === 0 ? (
          <p className="text-[12.5px] text-muted">No requests.</p>
        ) : (
          <Table head={["Staff", "From", "To", "Reason", "Requested by", "Approval"]}>
            {requests.map((r) => (
              <tr key={r.id}>
                <Td className="font-bold">{nameOf(r.staffId)}</Td>
                <Td>{r.fromRole ?? <span className="text-muted">New user</span>}</Td>
                <Td>{r.toRole}</Td>
                <Td className="max-w-56 text-[12px]">{r.reason}</Td>
                <Td>{nameOf(r.requestedBy)}<p className="text-[11px] text-muted">{dateTime(r.requestedAt)}</p></Td>
                <Td>
                  {r.status === "Pending approval" ? (
                    <MakerChecker
                      status={r.status}
                      requestedBy={r.requestedBy}
                      approverRoles={["Super Administrator"]}
                      onApprove={() => {
                        setRequests((l) => patchById(l, r.id, { status: "Approved", approvedBy: staff!.id }));
                        setList((l) => patchById(l, r.staffId, { role: r.toRole, status: "Active" }));
                        audit("Approved role change", nameOf(r.staffId), r.fromRole ?? "None", r.toRole);
                        toast("Role change approved");
                      }}
                      onReject={() => {
                        setRequests((l) => patchById(l, r.id, { status: "Rejected", approvedBy: staff!.id }));
                        if (!r.fromRole) setList((l) => patchById(l, r.staffId, { status: "Deactivated" }));
                        audit("Rejected role change", nameOf(r.staffId), r.fromRole ?? "None", r.toRole);
                      }}
                    />
                  ) : (
                    <span><StatusBadge status={r.status} />{r.approvedBy && <span className="mt-1 block text-[11px] text-muted">by {nameOf(r.approvedBy)}</span>}</span>
                  )}
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

/* ═══════════════ Audit log ═══════════════ */

export function AuditPage() {
  const session = useSessionAudit();
  const entries = useMemo(() => [...session, ...AUDIT_SEED].sort((a, b) => b.at.localeCompare(a.at)), [session]);
  const [q, setQ] = useState("");
  const [user, setUser] = useState("");
  const [action, setAction] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const users = Array.from(new Set(entries.map((e) => e.user))).sort();
  const actions = Array.from(new Set(entries.map((e) => e.action))).sort();
  const rows = entries.filter(
    (e) =>
      (!user || e.user === user) &&
      (!action || e.action === action) &&
      (!from || e.at.slice(0, 10) >= from) &&
      (!to || e.at.slice(0, 10) <= to) &&
      (!q || `${e.record} ${e.before ?? ""} ${e.after ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <ModuleGate module="audit">
      <PageHeader
        title="Audit log"
        description="KYC decisions, status changes, routing, offers, disbursement approvals, finance actions, role and setting changes, and every view of a full BVN or NIN."
      />
      <Notice className="mb-4" title="Append-only">
        <Lock size={12} className="mr-1 inline" /> Audit records can&apos;t be edited or deleted by anyone, from any screen or API. Actions you take in this session appear at the top.
      </Notice>
      <Card>
        <FilterBar>
          <SearchBox value={q} onChange={setQ} placeholder="Record or value" />
          <FilterSelect label="User" value={user} onChange={setUser} options={users} />
          <FilterSelect label="Action" value={action} onChange={setAction} options={actions} />
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted">
            From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-10 rounded-full border border-line bg-surface px-3 text-[12px] text-ink outline-none" />
          </label>
          <label className="inline-flex items-center gap-2 text-[12px] font-semibold text-muted">
            To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-10 rounded-full border border-line bg-surface px-3 text-[12px] text-ink outline-none" />
          </label>
        </FilterBar>
        {rows.length === 0 ? (
          <EmptyState title="No entries match" />
        ) : (
          <Table head={["Time", "User", "Action", "Record", "Before → after", "IP"]}>
            {rows.map((e) => (
              <tr key={e.id} className={e.id.startsWith("s-") ? "bg-brand-soft/40" : ""}>
                <Td className="whitespace-nowrap text-muted">{dateTime(e.at)}</Td>
                <Td>
                  <span className="font-bold">{e.user}</span>
                  <p className="text-[11px] text-muted">{e.role}</p>
                </Td>
                <Td className="font-semibold">{e.action}</Td>
                <Td>{e.record}</Td>
                <Td className="text-[12px]">
                  {e.before || e.after ? (
                    <>
                      <span className="text-muted">{e.before ?? "—"}</span> → <span className="font-semibold">{e.after ?? "—"}</span>
                    </>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </Td>
                <Td className="font-mono text-[11.5px] text-muted">{e.ip}</Td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </ModuleGate>
  );
}

/* ═══════════════ Settings ═══════════════ */

type STab = "documents" | "templates" | "reminders" | "thresholds" | "consents" | "settlement";

export function SettingsPage() {
  const { staff, role, readOnly, audit } = useStaff();
  const canEdit = !readOnly && role === "Super Administrator";
  const [tab, setTab] = useState<STab>("documents");
  const [docs, setDocs] = useRequiredDocs();
  const [templates, setTemplates] = useTemplates();
  const [reminders, setReminders] = useReminders();
  const [thresholds, setThresholds] = useThresholds();
  const [consents, setConsents] = useConsents();
  const [settlement, setSettlement] = useSettlement();
  const { toast, toastNode } = useToast();
  const [docDraft, setDocDraft] = useState<Record<string, string>>({});
  const [tplId, setTplId] = useState(templates[0]?.id ?? "");
  const [tplDraft, setTplDraft] = useState<{ subject: string; body: string } | null>(null);
  const [remDraft, setRemDraft] = useState(reminders.join(", "));
  const [thrDraft, setThrDraft] = useState({ manualAllocation: String(thresholds.manualAllocation), highValueCredit: String(thresholds.highValueCredit), claimNoUpdateDays: String(thresholds.claimNoUpdateDays) });
  const [consentDraft, setConsentDraft] = useState<{ purpose: string; text: string } | null>(null);
  const [siDraft, setSiDraft] = useState<{ id: string; value: string } | null>(null);
  const tpl = templates.find((t) => t.id === tplId);
  const tplEdit = tplDraft ?? (tpl ? { subject: tpl.subject, body: tpl.body } : { subject: "", body: "" });

  return (
    <ModuleGate module="settings">
      {toastNode}
      <PageHeader
        title="Settings"
        description="Configuration staff can change without a code release. Every change is logged with before and after values."
        actions={<ReadOnlyBadge />}
      />
      {!canEdit && <Notice className="mb-4">Only a Super Administrator can change settings. You can view them.</Notice>}
      <Tabs<STab>
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "documents", label: "Required documents" },
          { value: "templates", label: "Notification templates" },
          { value: "reminders", label: "Reminder intervals" },
          { value: "thresholds", label: "Approval thresholds" },
          { value: "consents", label: "Consent wording" },
          { value: "settlement", label: "Settlement instructions" },
        ]}
      />

      {tab === "documents" && (
        <div className="grid gap-4 md:grid-cols-2">
          {docs.map((d) => {
            const draft = docDraft[d.product] ?? d.docs.join("\n");
            return (
              <Card key={d.product}>
                <CardHeader title={d.product} />
                <textarea disabled={!canEdit} rows={5} value={draft} onChange={(e) => setDocDraft({ ...docDraft, [d.product]: e.target.value })} className={`${inputCls} h-auto py-2`} />
                {canEdit && (
                  <Button
                    size="sm"
                    className="mt-3"
                    disabled={draft === d.docs.join("\n")}
                    onClick={() => {
                      const next = draft.split("\n").map((s) => s.trim()).filter(Boolean);
                      setDocs((l) => l.map((x) => (x.product === d.product ? { ...x, docs: next } : x)));
                      audit("Changed setting", `Required documents · ${d.product}`, d.docs.join("; "), next.join("; "));
                      toast("Saved");
                    }}
                  >
                    Save
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {tab === "templates" && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader title="Events" />
            <ul className="space-y-1">
              {templates.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => { setTplId(t.id); setTplDraft(null); }} className={`w-full rounded-xl px-3 py-2 text-left text-[12.5px] font-bold ${t.id === tplId ? "bg-night text-white dark:bg-ink dark:text-page" : "hover:bg-canvas"}`}>
                    {t.event}
                    <span className={`block text-[11px] font-semibold ${t.id === tplId ? "text-white/60 dark:text-page/60" : "text-muted"}`}>{t.channel}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          {tpl && (
            <Card className="lg:col-span-2">
              <CardHeader title={tpl.event} description="Variables in {{double braces}} are filled in when the message is sent." />
              <div className="space-y-3">
                <MiniField label="Subject"><input disabled={!canEdit} value={tplEdit.subject} onChange={(e) => setTplDraft({ ...tplEdit, subject: e.target.value })} className={inputCls} /></MiniField>
                <MiniField label="Body"><textarea disabled={!canEdit} rows={5} value={tplEdit.body} onChange={(e) => setTplDraft({ ...tplEdit, body: e.target.value })} className={`${inputCls} h-auto py-2`} /></MiniField>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set(`${tplEdit.subject} ${tplEdit.body}`.match(/\{\{\w+\}\}/g) ?? [])).map((v) => (
                    <code key={v} className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-bold">{v}</code>
                  ))}
                </div>
                {canEdit && (
                  <Button
                    size="sm"
                    disabled={!tplDraft}
                    onClick={() => {
                      setTemplates((l) => patchById(l, tpl.id, tplEdit));
                      audit("Changed notification template", tpl.event, tpl.subject, tplEdit.subject);
                      setTplDraft(null);
                      toast("Template saved — no code change needed");
                    }}
                  >
                    Save template
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "reminders" && (
        <Card className="max-w-xl">
          <CardHeader title="Renewal reminder intervals" description="Days before expiry. Email and in-app at each interval; SMS at the last one." />
          <MiniField label="Days (comma separated)"><input disabled={!canEdit} value={remDraft} onChange={(e) => setRemDraft(e.target.value)} className={inputCls} /></MiniField>
          {canEdit && (
            <Button
              size="sm"
              className="mt-3"
              onClick={() => {
                const next = remDraft.split(",").map((s) => Number(s.trim())).filter((n) => n > 0).sort((a, b) => b - a);
                if (!next.length) return;
                setReminders(next);
                setRemDraft(next.join(", "));
                audit("Changed setting", "Renewal reminder intervals", reminders.join(", "), next.join(", "));
                toast("Saved");
              }}
            >
              Save
            </Button>
          )}
        </Card>
      )}

      {tab === "thresholds" && (
        <Card className="max-w-xl">
          <CardHeader title="Approval thresholds" />
          <div className="space-y-3">
            <MiniField label="Manual allocation needing a second approver (₦)"><input disabled={!canEdit} inputMode="numeric" value={thrDraft.manualAllocation} onChange={(e) => setThrDraft({ ...thrDraft, manualAllocation: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
            <MiniField label="High-value credit needing Credit Risk Manager confirmation (₦)"><input disabled={!canEdit} inputMode="numeric" value={thrDraft.highValueCredit} onChange={(e) => setThrDraft({ ...thrDraft, highValueCredit: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
            <MiniField label="Claims flagged after N days without an insurer update"><input disabled={!canEdit} inputMode="numeric" value={thrDraft.claimNoUpdateDays} onChange={(e) => setThrDraft({ ...thrDraft, claimNoUpdateDays: e.target.value.replace(/\D/g, "") })} className={inputCls} /></MiniField>
          </div>
          {canEdit && (
            <Button
              size="sm"
              className="mt-3"
              onClick={() => {
                const next = { manualAllocation: Number(thrDraft.manualAllocation) || 0, highValueCredit: Number(thrDraft.highValueCredit) || 0, claimNoUpdateDays: Number(thrDraft.claimNoUpdateDays) || 1 };
                setThresholds(next);
                audit("Changed setting", "Approval thresholds", `${money(thresholds.manualAllocation)} / ${money(thresholds.highValueCredit)} / ${thresholds.claimNoUpdateDays} d`, `${money(next.manualAllocation)} / ${money(next.highValueCredit)} / ${next.claimNoUpdateDays} d`);
                toast("Saved");
              }}
            >
              Save
            </Button>
          )}
        </Card>
      )}

      {tab === "consents" && (
        <div className="grid gap-4 md:grid-cols-2">
          {consents.map((c) => (
            <Card key={c.purpose}>
              <CardHeader title={c.purpose} description={`${c.version} · published ${date(c.publishedAt)}`} />
              {consentDraft?.purpose === c.purpose ? (
                <>
                  <textarea rows={4} value={consentDraft.text} onChange={(e) => setConsentDraft({ ...consentDraft, text: e.target.value })} className={`${inputCls} h-auto py-2`} />
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      disabled={consentDraft.text.trim() === c.text}
                      onClick={() => {
                        const [maj, min] = c.version.replace("v", "").split(".").map(Number);
                        const version = `v${maj}.${(min || 0) + 1}`;
                        setConsents((l) => l.map((x) => (x.purpose === c.purpose ? { ...x, version, text: consentDraft.text.trim(), publishedAt: new Date().toISOString() } : x)));
                        audit("Published consent wording", c.purpose, c.version, version);
                        setConsentDraft(null);
                        toast(`${c.purpose} ${version} published. New consents record this version.`);
                      }}
                    >
                      Publish new version
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setConsentDraft(null)}>Cancel</Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="rounded-2xl bg-canvas p-3 text-[12.5px] leading-relaxed">{c.text}</p>
                  {canEdit && <Button size="sm" variant="outline" className="mt-3" onClick={() => setConsentDraft({ purpose: c.purpose, text: c.text })}>Draft new version</Button>}
                </>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === "settlement" && (
        <Card>
          <CardHeader title="Settlement instructions" description="Where premiums are remitted. Changes need a second person to approve (maker-checker)." />
          <ul className="space-y-3">
            {settlement.map((s) => (
              <li key={s.id} className="rounded-2xl border border-line p-4">
                <p className="text-[13.5px] font-extrabold">{s.party}</p>
                <p className="mt-1 text-[12.5px]"><span className="text-muted">Current:</span> {s.current}</p>
                {s.proposed ? (
                  <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[12.5px] text-amber-700">
                    <p><span className="font-bold">Proposed:</span> {s.proposed}</p>
                    <p className="mt-0.5 text-[11.5px]">Requested by {staffName(s.requestedBy)} · {s.requestedAt && dateTime(s.requestedAt)}</p>
                    <div className="mt-2">
                      <MakerChecker
                        status="Pending approval"
                        requestedBy={s.requestedBy ?? ""}
                        approverRoles={["Super Administrator"]}
                        onApprove={() => {
                          setSettlement((l) => patchById(l, s.id, { current: s.proposed!, proposed: undefined, requestedBy: undefined, requestedAt: undefined }));
                          audit("Approved settlement instruction change", s.party, s.current, s.proposed);
                          toast("Settlement instruction updated");
                        }}
                        onReject={() => {
                          setSettlement((l) => patchById(l, s.id, { proposed: undefined, requestedBy: undefined, requestedAt: undefined }));
                          audit("Rejected settlement instruction change", s.party, s.current, s.proposed);
                        }}
                      />
                    </div>
                  </div>
                ) : canEdit ? (
                  siDraft?.id === s.id ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <input value={siDraft.value} onChange={(e) => setSiDraft({ ...siDraft, value: e.target.value })} placeholder="Bank · account number · account name" className={`${inputCls} max-w-md`} />
                      <Button
                        size="sm"
                        disabled={!siDraft.value.trim()}
                        onClick={() => {
                          setSettlement((l) => patchById(l, s.id, { proposed: siDraft.value.trim(), requestedBy: staff!.id, requestedAt: new Date().toISOString() }));
                          audit("Requested settlement instruction change", s.party, s.current, siDraft.value.trim());
                          setSiDraft(null);
                          toast("Change requested. Another Super Administrator must approve it.");
                        }}
                      >
                        Request change
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setSiDraft(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="mt-3" onClick={() => setSiDraft({ id: s.id, value: "" })}>Propose change</Button>
                  )
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </ModuleGate>
  );
}
