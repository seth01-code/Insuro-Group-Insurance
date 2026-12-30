import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { FOOTER_COLUMNS } from "./nav";

export default function Footer() {
  return (
    <footer className="mt-24 bg-night text-white">
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-white/60">
              One verified account for credit and insurance. Register once, get a dedicated
              virtual account and use it for loan repayments and premiums.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-[13px] font-bold transition hover:bg-brand-dark"
            >
              Open your account <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {FOOTER_COLUMNS.map((c) => (
              <div key={c.title}>
                <p className="eyebrow text-white/40">{c.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l.href + l.label}>
                      <Link href={l.href} className="text-[13px] font-semibold text-white/80 transition hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <p
          aria-hidden
          className="display mt-16 overflow-hidden text-[22vw] leading-[0.8] text-white/[0.06] select-none lg:text-[220px]"
        >
          Insuro
        </p>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11.5px] leading-relaxed text-white/50 md:flex-row md:justify-between">
          <p className="max-w-3xl">
            Insuro facilitates credit from licensed lending partners and distributes insurance from
            licensed insurers. Lenders and insurers make all credit, underwriting and claims
            decisions. Your virtual account is a collection channel for payments, not a deposit
            account or wallet.
          </p>
          <p className="shrink-0">© 2026 Insuro Africa. Lagos, Nigeria.</p>
        </div>
      </div>
    </footer>
  );
}
