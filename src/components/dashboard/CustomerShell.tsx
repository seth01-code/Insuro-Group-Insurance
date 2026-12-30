"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  FileText,
  FolderOpen,
  Landmark,
  LayoutGrid,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  Umbrella,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { StatusBadge } from "@/components/ui/Badge";
import { buttonClass } from "@/components/ui/Button";
import ThemeToggle from "@/components/ThemeToggle";
import MenuButton from "@/components/MenuButton";
import { initialsFor } from "@/lib/auth";
import { useCustomer, useUnreadCount } from "./useCustomer";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/account", label: "My account", icon: Landmark },
  { href: "/dashboard/credit", label: "Credit", icon: CreditCard },
  { href: "/dashboard/insurance", label: "Insurance", icon: Umbrella },
  { href: "/dashboard/claims", label: "Claims", icon: ShieldCheck },
  { href: "/dashboard/transactions", label: "Transactions", icon: FileText },
  { href: "/dashboard/documents", label: "Documents", icon: FolderOpen },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, badge: true },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

function NavList({ onNavigate, animated }: { onNavigate?: () => void; animated?: boolean }) {
  const pathname = usePathname();
  const unread = useUnreadCount();
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {NAV.map((item, i) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            style={animated ? { animationDelay: `${i * 35}ms` } : undefined}
            className={clsx(
              "flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-bold transition",
              animated && "drawer-item",
              active
                ? "bg-night text-white dark:bg-ink dark:text-page"
                : "text-muted hover:bg-canvas hover:text-ink",
            )}
          >
            <Icon size={17} className={active ? "text-brand" : undefined} />
            <span className="flex-1">{item.label}</span>
            {item.badge && unread > 0 && (
              <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10.5px] text-white">{unread}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function ProfileSwitcher() {
  const { user, profile, switchProfile } = useCustomer();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user || !profile) return null;

  const options = [
    {
      id: "individual",
      name: `${user.firstName} ${user.lastName}`,
      sub: `Individual · ${user.customerId}`,
      status: user.kycStatus,
      icon: User,
    },
    ...user.businesses.map((b) => ({
      id: b.id,
      name: b.name,
      sub: `Business · ${b.customerId}`,
      status: b.status,
      icon: Building2,
    })),
  ];

  return (
    <div ref={ref} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex min-w-0 items-center gap-2.5 rounded-full border border-line bg-surface py-1.5 pr-3 pl-1.5 text-left transition hover:border-ink"
      >
        <span
          className={clsx(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white",
            profile.kind === "business" ? "bg-brand" : "bg-night dark:bg-ink dark:text-page",
          )}
        >
          {profile.kind === "business" ? <Building2 size={15} /> : initialsFor(profile.name)}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-44 truncate text-[12.5px] font-extrabold text-ink">{profile.name}</span>
          <span className="block text-[10.5px] font-semibold text-muted">
            {profile.kind === "business" ? "Business" : "Individual"} · {profile.customerId}
          </span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-muted" />
      </button>

      {open && (
        <div
          role="menu"
          className="pop-in absolute top-full right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-3xl border border-line bg-surface p-2 shadow-2xl"
        >
          <p className="px-3 pt-2 pb-1 text-[11px] font-bold tracking-wide text-muted uppercase">
            Act as
          </p>
          {options.map((o) => {
            const Icon = o.icon;
            const active = o.id === profile.id;
            return (
              <button
                key={o.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  switchProfile(o.id);
                  setOpen(false);
                }}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition",
                  active ? "bg-canvas" : "hover:bg-canvas",
                )}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-canvas text-ink">
                  <Icon size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-bold text-ink">{o.name}</span>
                  <span className="block text-[11px] text-muted">{o.sub}</span>
                  <StatusBadge status={o.status} className="mt-1" />
                </span>
                {active && <Check size={16} className="shrink-0 text-brand" />}
              </button>
            );
          })}
          <div className="my-2 h-px bg-line" />
          <Link
            href="/dashboard/business/new"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[13px] font-bold text-ink hover:bg-canvas"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
              <Plus size={16} />
            </span>
            Add a business profile
          </Link>
          <p className="px-3 pt-2 pb-2 text-[11px] leading-relaxed text-muted">
            Everything you do is recorded under the profile you&apos;re acting as.
          </p>
        </div>
      )}
    </div>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-canvas" aria-busy="true">
      <div className="hidden w-64 shrink-0 border-r border-line bg-surface p-5 lg:block">
        <div className="skeleton h-8 w-28 rounded-xl" />
        <div className="mt-10 space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-9 rounded-full" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 lg:p-10">
        <div className="skeleton h-10 w-64 rounded-2xl" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-32 rounded-3xl" />
          ))}
        </div>
        <div className="skeleton mt-6 h-72 rounded-3xl" />
      </div>
    </div>
  );
}

function SignInPanel() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 py-16">
      <div className="w-full max-w-md rounded-3xl bg-surface p-8 text-center shadow-sm">
        <Logo className="justify-center" />
        <h1 className="display mt-10 text-[30px] text-ink">Sign in to your account</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          Your virtual account, loans, policies and claims live here once you&apos;re signed in.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link href="/login" className={buttonClass({ variant: "primary", size: "lg" })}>
            Sign in
          </Link>
          <Link href="/register" className={buttonClass({ variant: "outline", size: "lg" })}>
            Create an account
          </Link>
        </div>
        <Link href="/" className="mt-6 inline-block text-[12.5px] font-bold text-muted hover:text-ink">
          Back to the website
        </Link>
      </div>
    </div>
  );
}

export default function CustomerShell({ children }: { children: React.ReactNode }) {
  const { ready, user, profile, logout } = useCustomer();
  const unread = useUnreadCount();
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  if (!ready) return <ShellSkeleton />;
  if (!user || !profile) return <SignInPanel />;

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 lg:flex">
        <Logo href="/dashboard" className="px-3" />
        <div className="mt-8 flex-1 overflow-y-auto">
          <NavList />
        </div>
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-bold text-muted transition hover:bg-canvas hover:text-ink"
        >
          <LogOut size={17} /> Log out
        </button>
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawer(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-surface px-4 py-6 shadow-2xl">
            <div className="flex items-center justify-between px-3">
              <Logo href="/dashboard" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawer(false)}
                className="rounded-full p-2 text-muted hover:bg-canvas hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-8 flex-1 overflow-y-auto">
              <NavList animated onNavigate={() => setDrawer(false)} />
            </div>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-bold text-muted hover:bg-canvas hover:text-ink"
            >
              <LogOut size={17} /> Log out
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6 lg:px-10">
          <MenuButton onClick={() => setDrawer(true)} className="lg:hidden" />
          <ProfileSwitcher />
          <Link
            href="/dashboard/verification"
            className="hidden md:inline-flex"
            title="Verification status"
          >
            <StatusBadge status={profile.status} />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/dashboard/notifications"
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              className={clsx(
                "relative flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-ink",
                pathname.startsWith("/dashboard/notifications") && "border-ink",
              )}
            >
              <Bell size={17} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
