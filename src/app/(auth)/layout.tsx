import { Check } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CardStack, Sparkle } from "@/components/site/Visuals";

const TRUST = [
  "BVN and NIN encrypted and masked",
  "Licensed lenders and insurers only",
  "Consent recorded before any data sharing",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-page lg:grid-cols-[1fr_1fr] xl:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <main className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10">{children}</main>
        <p className="text-center text-[11.5px] text-muted lg:text-left">
          © 2026 Insuro Africa · Lenders and insurers make all credit, underwriting and claims decisions.
        </p>
      </div>

      <aside className="relative hidden overflow-hidden p-3 lg:block">
        <div className="relative flex h-full flex-col overflow-hidden rounded-[32px] bg-night p-10 text-white xl:p-14">
          <Sparkle className="absolute top-10 right-10 h-14 w-14 animate-spin-slow" />
          <Sparkle className="absolute top-28 right-6 h-6 w-6" />
          <div aria-hidden className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-[48px] border-brand/15" />
          <h2 className="display relative text-[52px] xl:text-[68px]">
            One account
            <br />
            for credit
            <br />
            <span className="text-brand">&amp;</span> cover
          </h2>
          <CardStack className="relative mt-auto max-w-md" />
          <ul className="relative mt-8 space-y-3">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-3 text-[13px] text-white/80">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand">
                  <Check size={11} strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
