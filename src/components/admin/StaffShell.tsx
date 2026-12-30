"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import {
  BadgeCheck,
  Banknote,
  Building2,
  Car,
  ClipboardCheck,
  FileSearch,
  FileText,
  Handshake,
  Landmark,
  LayoutGrid,
  LogOut,
  ScrollText,
  Settings,
  ShieldCheck,
  Umbrella,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import ThemeToggle from "@/components/ThemeToggle";
import MenuButton from "@/components/MenuButton";
import { initialsFor } from "@/lib/auth";
import { ROLE_SUMMARY, STAFF_ROLES, type AdminModule, type StaffRole } from "@/lib/roles";
import StaffProvider, { useStaff } from "./StaffProvider";

interface NavItem {
  module: AdminModule;
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number }>;
}

const GROUPS: { title: string | null; items: NavItem[] }[] = [
  { title: null, items: [{ module: "overview", label: "Overview", href: "/admin", icon: LayoutGrid }] },
  {
    title: "Customers",
    items: [
      { module: "customers", label: "Customers", href: "/admin/customers", icon: Users },
      { module: "kyc", label: "KYC review", href: "/admin/kyc", icon: BadgeCheck },
    ],
  },
  {
    title: "Credit",
    items: [
      { module: "credit", label: "Applications", href: "/admin/credit", icon: FileSearch },
      { module: "lenders", label: "Lending partners", href: "/admin/lenders", icon: Handshake },
    ],
  },
  {
    title: "Insurance",
    items: [
      { module: "products", label: "Products", href: "/admin/products", icon: Umbrella },
      { module: "insurers", label: "Insurers", href: "/admin/insurers", icon: Building2 },
      { module: "quotes", label: "Quotes", href: "/admin/quotes", icon: Car },
      { module: "policies", label: "Policies", href: "/admin/policies", icon: FileText },
      { module: "claims", label: "Claims", href: "/admin/claims", icon: ClipboardCheck },
    ],
  },
  {
    title: "Money",
    items: [
      { module: "accounts", label: "Virtual accounts", href: "/admin/accounts", icon: Wallet },
      { module: "finance", label: "Finance", href: "/admin/finance", icon: Banknote },
    ],
  },
  {
    title: "System",
    items: [
      { module: "staff", label: "Staff & roles", href: "/admin/staff", icon: UserCog },
      { module: "audit", label: "Audit log", href: "/admin/audit", icon: ScrollText },
      { module: "settings", label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

function NavList({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  const { can } = useStaff();
  return (
    <nav aria-label="Admin" className="space-y-5">
      {GROUPS.map((g, gi) => {
        const items = g.items.filter((i) => can(i.module));
        if (!items.length) return null;
        return (
          <div key={gi}>
            {g.title && (
              <p className="mb-1.5 px-3 text-[10.5px] font-bold tracking-wider text-white/40 uppercase">
                {g.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {items.map((i) => {
                const active = isActive(pathname, i.href);
                const Icon = i.icon;
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition",
                        active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <Icon size={16} />
                      <span className="flex-1">{i.label}</span>
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-brand" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function NavWithPath({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} onNavigate={onNavigate} />;
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavList pathname={null} />}>
      <NavWithPath onNavigate={onNavigate} />
    </Suspense>
  );
}

function RolePicker() {
  const { role, setRole } = useStaff();
  return (
    <div className="rounded-2xl border border-dashed border-white/20 p-3">
      <label className="block">
        <span className="text-[10.5px] font-bold tracking-wider text-brand uppercase">
          Demo: view as role
        </span>
        <select
          value={role}
          onChange={(e) => void setRole(e.target.value as StaffRole)}
          className="mt-1.5 h-9 w-full rounded-lg border border-white/15 bg-night-soft px-2 text-[12px] font-semibold text-white outline-none"
        >
          {STAFF_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-1.5 text-[10.5px] leading-snug text-white/45">{ROLE_SUMMARY[role]}</p>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 overflow-y-auto bg-night px-3 py-5">
      <div className="px-2">
        <Logo href="/admin" tone="light" suffix="Staff" />
      </div>
      <div className="flex-1">
        <Nav onNavigate={onNavigate} />
      </div>
      <RolePicker />
    </div>
  );
}

function SignedOut() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5">
      <div className="w-full max-w-md rounded-3xl bg-night p-8 text-white">
        <Logo href="/" tone="light" suffix="Staff" />
        <h1 className="mt-8 font-display text-[28px] leading-none font-bold tracking-tight">
          Staff sign-in required
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-white/70">
          The admin portal is for Insuro staff. Sign in with your work email, password and
          authenticator code.
        </p>
        <ButtonLink href="/staff/login" className="mt-6 w-full" size="lg">
          Go to staff sign-in
        </ButtonLink>
      </div>
    </div>
  );
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const { staff, ready, role, logout } = useStaff();
  const [open, setOpen] = useState(false);

  if (!ready)
    return (
      <div className="flex min-h-screen">
        <div className="hidden w-64 bg-night lg:block" />
        <div className="flex-1 p-8">
          <div className="skeleton h-10 w-64 rounded-2xl" />
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-32 rounded-3xl" />
            ))}
          </div>
        </div>
      </div>
    );
  if (!staff) return <SignedOut />;

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="drawer-item absolute inset-y-0 left-0 w-72">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-4 right-3 rounded-full p-2 text-white/70 hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
          <MenuButton onClick={() => setOpen(true)} className="lg:hidden" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-extrabold text-ink">{staff.name}</p>
            <p className="truncate text-[11.5px] font-semibold text-muted">{role}</p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 sm:inline-flex">
            <ShieldCheck size={13} /> MFA on
          </span>
          <span className="hidden items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[11px] font-bold text-ink md:inline-flex">
            <Landmark size={13} /> Staff portal
          </span>
          <ThemeToggle />
          <span
            aria-hidden
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-brand text-[13px] font-extrabold text-white sm:flex"
          >
            {initialsFor(staff.name)}
          </span>
          <button
            type="button"
            onClick={logout}
            className="flex h-10 items-center gap-1.5 rounded-full border border-line px-3.5 text-[12px] font-bold text-ink transition hover:border-ink"
          >
            <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export default function StaffShell({ children }: { children: React.ReactNode }) {
  return (
    <StaffProvider>
      <ShellInner>{children}</ShellInner>
    </StaffProvider>
  );
}
