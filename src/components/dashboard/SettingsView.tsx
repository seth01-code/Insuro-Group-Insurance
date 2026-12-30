"use client";

import { useState } from "react";
import { Laptop, Lock, Smartphone } from "lucide-react";
import { Card, CardHeader, KeyValue } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/Field";
import { Dialog, OtpInput, ResendButton, Tabs, useToast } from "@/components/ui/Interactive";
import { Notice, PageHeader } from "@/components/ui/Layout";
import ThemeToggle from "@/components/ThemeToggle";
import { checkPassword, updateCurrentUser, verifyOtp, type AuthUser } from "@/lib/auth";
import { TODAY, date, dateTime } from "@/lib/format";
import { useCustomer } from "./useCustomer";

type Tab = "profile" | "security" | "consents" | "privacy" | "appearance";

export default function SettingsView() {
  const { user } = useCustomer();
  const [tab, setTab] = useState<Tab>("profile");
  const { toast, toastNode } = useToast();
  if (!user) return null;
  return (
    <div>
      {toastNode}
      <PageHeader eyebrow="Settings" title="Account settings" description="Your personal details, security, consents and data." />
      <Tabs
        tabs={[
          { value: "profile", label: "Profile" },
          { value: "security", label: "Security" },
          { value: "consents", label: "Consents" },
          { value: "privacy", label: "Privacy & data" },
          { value: "appearance", label: "Appearance" },
        ]}
        value={tab}
        onChange={setTab}
        className="mb-6"
      />
      {tab === "profile" && <ProfileTab user={user} toast={toast} />}
      {tab === "security" && <SecurityTab user={user} toast={toast} />}
      {tab === "consents" && <ConsentsTab toast={toast} />}
      {tab === "privacy" && <PrivacyTab toast={toast} />}
      {tab === "appearance" && (
        <Card className="max-w-lg">
          <CardHeader title="Theme" description="Choose light or dark. We remember it on this device." />
          <ThemeToggle variant="segment" />
        </Card>
      )}
    </div>
  );
}

type Toast = (m: string) => void;

function ProfileTab({ user, toast }: { user: AuthUser; toast: Toast }) {
  const [f, setF] = useState({
    firstName: user.firstName,
    middleName: user.middleName ?? "",
    lastName: user.lastName,
    dob: user.dob,
    gender: user.gender ?? "",
  });
  const locked = user.kycStatus === "Approved" || user.kycStatus === "Submitted" || user.kycStatus === "Under review";
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardHeader title="Personal details" description={locked ? "Your name and date of birth are verified. To change them, contact support so we can re-verify you." : undefined} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" value={f.firstName} disabled={locked} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
          <Input label="Middle name" optional value={f.middleName} disabled={locked} onChange={(e) => setF({ ...f, middleName: e.target.value })} />
          <Input label="Last name" value={f.lastName} disabled={locked} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
          <Input label="Date of birth" type="date" value={f.dob} disabled={locked} onChange={(e) => setF({ ...f, dob: e.target.value })} />
          <Select label="Gender" optional value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })} options={["Female", "Male", "Prefer not to say"]} />
          <Input label="Email" value={user.email} disabled hint={user.emailVerified ? "Verified" : "Not verified"} />
          <Input label="Phone" value={user.phone} disabled hint="Change it in Security" />
        </div>
        <div className="mt-6 flex justify-end">
          <Button
            onClick={() => {
              updateCurrentUser({
                ...(locked ? {} : { firstName: f.firstName.trim(), middleName: f.middleName.trim() || undefined, lastName: f.lastName.trim(), dob: f.dob }),
                gender: f.gender || undefined,
              });
              toast("Profile saved");
            }}
          >
            Save changes
          </Button>
        </div>
      </Card>
      <Card className="h-fit">
        <CardHeader title="Account" />
        <KeyValue
          columns={1}
          items={[
            { label: "Customer ID", value: user.customerId },
            { label: "Account type", value: <span className="capitalize">{user.accountType}</span> },
            { label: "Member since", value: date(user.createdAt) },
          ]}
        />
        <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
          The account type you chose at registration can&apos;t be changed. To act for a business, add a business profile from the profile switcher.
        </p>
      </Card>
    </div>
  );
}

function OtpStep({ onVerified, onCancel, label }: { onVerified: () => void; onCancel: () => void; label: string }) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-5 rounded-2xl border border-line p-5">
      <p className="text-[13px] font-extrabold text-ink">{label}</p>
      <p className="mt-1 text-[12px] text-muted">We sent a 6-digit code by SMS. It expires in 10 minutes.</p>
      <div className="mt-4">
        <OtpInput value={code} onChange={(v) => { setCode(v); setErr(null); }} invalid={!!err} autoFocus />
      </div>
      {err && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-600">{err}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          loading={busy}
          disabled={code.length !== 6}
          onClick={async () => {
            setBusy(true);
            const ok = await verifyOtp(code);
            setBusy(false);
            if (ok) onVerified();
            else setErr("That code isn't right or has expired.");
          }}
        >
          Verify
        </Button>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <ResendButton onResend={() => setCode("")} />
      </div>
    </div>
  );
}

function SecurityTab({ user, toast }: { user: AuthUser; toast: Toast }) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});
  const [pwOtp, setPwOtp] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneErr, setPhoneErr] = useState<string | null>(null);
  const [phoneOtp, setPhoneOtp] = useState(false);
  const [logoutAll, setLogoutAll] = useState(false);
  const [sessions, setSessions] = useState([
    { id: "s1", device: "Chrome on Windows", place: "Lagos, NG", at: TODAY, current: true, icon: Laptop },
    { id: "s2", device: "Insuro on iPhone (Safari)", place: "Lagos, NG", at: "2026-12-28T20:11:00.000Z", current: false, icon: Smartphone },
    { id: "s3", device: "Firefox on macOS", place: "Abuja, NG", at: "2026-12-19T08:40:00.000Z", current: false, icon: Laptop },
  ]);

  function startPw() {
    const e: Record<string, string> = {};
    if (!pw.current) e.current = "Enter your current password.";
    const bad = checkPassword(pw.next);
    if (bad) e.next = bad;
    if (pw.next !== pw.confirm) e.confirm = "The passwords don't match.";
    setPwErr(e);
    if (!Object.keys(e).length) setPwOtp(true);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Change password" description="We'll confirm it's you with a code sent to your phone." />
        <div className="space-y-4">
          <Input label="Current password" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={pwErr.current} />
          <Input label="New password" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErr.next} hint="At least 8 characters with letters and numbers" />
          <Input label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} error={pwErr.confirm} />
        </div>
        {pwOtp ? (
          <OtpStep
            label="Confirm the password change"
            onCancel={() => setPwOtp(false)}
            onVerified={() => {
              setPwOtp(false);
              setPw({ current: "", next: "", confirm: "" });
              toast("Password changed");
            }}
          />
        ) : (
          <Button className="mt-5" onClick={startPw}>Change password</Button>
        )}
      </Card>

      <Card>
        <CardHeader title="Phone number" description={`Currently ${user.phone}. We send OTP codes and key reminders here.`} />
        <Input label="New phone number" type="tel" placeholder="+234 800 000 0000" value={phone} onChange={(e) => { setPhone(e.target.value); setPhoneErr(null); }} error={phoneErr} />
        {phoneOtp ? (
          <OtpStep
            label={`Enter the code sent to ${phone}`}
            onCancel={() => setPhoneOtp(false)}
            onVerified={() => {
              updateCurrentUser({ phone: phone.trim(), phoneVerified: true });
              setPhoneOtp(false);
              setPhone("");
              toast("Phone number updated");
            }}
          />
        ) : (
          <Button
            className="mt-5"
            onClick={() => {
              if (!/^\+?[\d\s]{10,16}$/.test(phone.trim())) setPhoneErr("Enter a valid Nigerian phone number.");
              else setPhoneOtp(true);
            }}
          >
            Send code
          </Button>
        )}
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader
          title="Active sessions"
          description="Devices signed in to your account. Sessions expire automatically after inactivity."
          action={<Button variant="outline" size="sm" onClick={() => setLogoutAll(true)} disabled={sessions.length <= 1}>Log out everywhere</Button>}
        />
        <ul className="divide-y divide-line">
          {sessions.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.id} className="flex items-center gap-4 py-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-ink"><Icon size={17} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-bold text-ink">{s.device}</span>
                  <span className="block text-[11.5px] text-muted">{s.place} · {s.current ? "Active now" : `Last active ${dateTime(s.at)}`}</span>
                </span>
                {s.current ? (
                  <Badge tone="success">This device</Badge>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => { setSessions((x) => x.filter((y) => y.id !== s.id)); toast("Session ended"); }}>
                    Log out
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Dialog
        open={logoutAll}
        onClose={() => setLogoutAll(false)}
        title="Log out of every other device?"
        description="Anyone signed in on another device will need your password, and an OTP, to get back in."
        footer={
          <>
            <Button variant="outline" onClick={() => setLogoutAll(false)}>Cancel</Button>
            <Button variant="dark" onClick={() => { setSessions((x) => x.filter((s) => s.current)); setLogoutAll(false); toast("Logged out of other devices"); }}>
              Log out everywhere
            </Button>
          </>
        }
      />
    </div>
  );
}

function ConsentsTab({ toast }: { toast: Toast }) {
  const [marketing, setMarketing] = useState(false);
  const given = "2026-09-02T10:48:00.000Z";
  const items = [
    ["Privacy policy", "Required"],
    ["Terms of use", "Required"],
    ["Identity verification", "Required"],
    ["Credit assessment", "Required"],
    ["Data processing", "Required"],
    ["Partner data sharing", "Required for partner submissions"],
  ];
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Your consents" description="Each consent is stored with the wording version you agreed to and when." />
        <ul className="divide-y divide-line">
          {items.map(([label, note]) => (
            <li key={label} className="flex flex-wrap items-center gap-3 py-3.5">
              <Lock size={14} className="text-muted" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-ink">{label}</span>
                <span className="block text-[11.5px] text-muted">{note} · wording v2026.1 · given {dateTime(given)}</span>
              </span>
              <Badge tone="success">Given</Badge>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[11.5px] leading-relaxed text-muted">
          Required consents are needed to provide the service. To withdraw one, contact support; we&apos;ll explain what it means for your loans and policies.
        </p>
      </Card>
      <Card>
        <CardHeader title="Optional" />
        <Checkbox
          label="Marketing"
          description="New products and offers by email. Separate from everything else."
          checked={marketing}
          onChange={(v) => {
            setMarketing(v);
            toast(v ? "Marketing consent given" : "Marketing consent withdrawn");
          }}
        />
      </Card>
    </div>
  );
}

function PrivacyTab({ toast }: { toast: Toast }) {
  const [copyAsked, setCopyAsked] = useState(false);
  const [field, setField] = useState("");
  const [detail, setDetail] = useState("");
  return (
    <div className="space-y-6">
      <Notice tone="info" title="Your rights under the Nigeria Data Protection Act 2023">
        You can see the data we hold about you and ask us to correct it. Some records, like transactions and KYC documents, must be kept for a set period by law even if you close your account.
      </Notice>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Get a copy of your data" description="We'll prepare a file with your profile, documents list, applications, policies, claims and transactions." />
          {copyAsked ? (
            <Notice tone="success">Request received. We&apos;ll email a secure download link within 7 days.</Notice>
          ) : (
            <Button onClick={() => { setCopyAsked(true); toast("Request sent"); }}>Request my data</Button>
          )}
        </Card>
        <Card>
          <CardHeader title="Ask for a correction" />
          <div className="space-y-4">
            <Select label="What needs correcting?" value={field} onChange={(e) => setField(e.target.value)} options={["Name", "Date of birth", "Address", "Employment details", "Something else"]} />
            <Textarea label="Details" rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="What's wrong and what it should be" />
          </div>
          <Button
            className="mt-5"
            disabled={!field || detail.trim().length < 5}
            onClick={() => {
              setField("");
              setDetail("");
              toast("Correction request sent");
            }}
          >
            Send request
          </Button>
        </Card>
      </div>
    </div>
  );
}
