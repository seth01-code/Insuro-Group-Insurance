"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogIn, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import MenuButton from "@/components/MenuButton";
import { useAuth } from "@/components/AuthProvider";
import { NAV, type NavGroup } from "./nav";

/*
  Transparent bar over the full-width hero: logo on the left, a floating pill
  with the menus and the main call to action in the middle, account links on
  the right. Products and Company open dropdown panels so every MVP area is
  one click away. Once the page scrolls the bar gets a frosted background.
*/
export default function Navbar() {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close an open dropdown on outside click or Escape
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (!pillRef.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const signedIn = ready && !!user;
  const isActive = (href: string) => {
    const path = href.split("#")[0];
    return pathname === path || pathname.startsWith(`${path}/`);
  };
  const groupActive = (g: NavGroup) =>
    g.href ? isActive(g.href) : !!g.items?.some((i) => isActive(i.href));

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled
          ? "bg-page/75 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className={clsx(
          "mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 transition-[height] duration-300 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]",
          scrolled ? "h-18" : "h-22",
        )}
      >
        <div className="flex items-center">
          <Logo height={30} />
        </div>

        {/* Floating pill */}
        <div
          ref={pillRef}
          className="relative hidden items-center gap-1 rounded-full bg-surface/85 p-1.5 pl-3 shadow-[0_10px_34px_-14px_rgba(15,58,140,0.45)] ring-1 ring-black/5 backdrop-blur-md lg:flex dark:ring-white/10"
        >
          <ul className="flex items-center">
            {NAV.map((g) => {
              const active = groupActive(g);
              const linkCls = clsx(
                "flex items-center gap-1 rounded-full px-3.5 py-2 text-[14px] font-medium tracking-tight transition",
                active || menu === g.label ? "text-ink" : "text-muted hover:text-ink",
              );
              if (g.href)
                return (
                  <li key={g.label}>
                    <Link href={g.href} aria-current={active ? "page" : undefined} className={linkCls}>
                      {g.label}
                    </Link>
                  </li>
                );
              const open = menu === g.label;
              return (
                <li key={g.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`menu-${g.label}`}
                    onClick={() => setMenu(open ? null : g.label)}
                    className={linkCls}
                  >
                    {g.label}
                    <ChevronDown size={14} className={clsx("transition", open && "rotate-180")} />
                  </button>
                  {open && (
                    <div
                      id={`menu-${g.label}`}
                      className="pop-in absolute top-[calc(100%+14px)] left-1/2 w-[380px] -translate-x-1/2 rounded-3xl bg-surface p-2 shadow-[0_24px_60px_-20px_rgba(15,58,140,0.45)] ring-1 ring-black/5 dark:ring-white/10"
                    >
                      <ul>
                        {g.items!.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setMenu(null)}
                              className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-canvas"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block text-[14px] font-semibold text-ink">{item.label}</span>
                                {item.description && (
                                  <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                                    {item.description}
                                  </span>
                                )}
                              </span>
                              <ArrowUpRight
                                size={15}
                                className="mt-0.5 shrink-0 text-muted transition group-hover:text-brand"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <Link
            href={signedIn ? "/dashboard" : "/register"}
            className="ml-3 rounded-full bg-night px-5 py-2.5 text-[14px] font-semibold tracking-tight text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_6px_16px_-6px_rgba(11,26,61,0.7)] transition hover:bg-night-soft"
          >
            {signedIn ? "Open dashboard" : "Get started"}
          </Link>
        </div>

        {/* Account links */}
        <div className="flex items-center justify-end gap-1 sm:gap-2">
          {signedIn ? (
            <Link
              href="/dashboard"
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-[14px] font-medium text-muted transition hover:text-ink sm:inline-flex"
            >
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-[14px] font-medium text-muted transition hover:text-ink sm:inline-flex"
            >
              <LogIn size={15} /> Login
            </Link>
          )}
          <MenuButton onClick={() => setDrawer(true)} className="lg:hidden" />
        </div>
      </nav>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawer(false)}
            className="absolute inset-0 bg-black/40"
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(88vw,380px)] flex-col overflow-y-auto bg-night p-6 text-white">
            <div className="flex items-center justify-between">
              <Logo tone="light" height={26} />
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-8 space-y-6">
              {NAV.map((g, gi) => (
                <div key={g.label} className="drawer-item" style={{ animationDelay: `${gi * 60}ms` }}>
                  {g.href ? (
                    <Link
                      href={g.href}
                      onClick={() => setDrawer(false)}
                      className="flex items-center justify-between rounded-2xl px-3 py-2 text-[20px] font-semibold tracking-tight transition hover:bg-white/10"
                    >
                      {g.label}
                      <ArrowUpRight size={18} className="text-brand-light" />
                    </Link>
                  ) : (
                    <>
                      <p className="px-3 text-[11px] font-bold tracking-wider text-white/40 uppercase">{g.label}</p>
                      <ul className="mt-1">
                        {g.items!.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setDrawer(false)}
                              className="flex items-center justify-between rounded-2xl px-3 py-2 text-[17px] font-semibold tracking-tight transition hover:bg-white/10"
                            >
                              {item.label}
                              <ArrowUpRight size={16} className="text-brand-light" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-auto flex flex-col gap-2 pt-8">
              {signedIn ? (
                <Link href="/dashboard" onClick={() => setDrawer(false)} className={buttonClass({ size: "lg" })}>
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link href="/register" onClick={() => setDrawer(false)} className={buttonClass({ size: "lg" })}>
                    New account
                  </Link>
                  <Link href="/login" onClick={() => setDrawer(false)} className={buttonClass({ variant: "light", size: "lg" })}>
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
