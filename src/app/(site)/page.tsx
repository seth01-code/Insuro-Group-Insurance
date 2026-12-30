import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Building2,
  Check,
  Fingerprint,
  Landmark,
  Quote,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import FeatureRows from "@/components/site/FeatureRows";
import HomeHero from "@/components/site/HomeHero";
import InsuranceLines from "@/components/site/InsuranceLines";
import { SectionHead, Sparkle } from "@/components/site/Visuals";

const FAQ_TEASER = [
  {
    q: "Is my virtual account a wallet?",
    a: "No. It's a collection channel: money you send to it is applied to your loan repayment or insurance premium. It doesn't hold a balance.",
  },
  {
    q: "Does Insuro approve loans?",
    a: "Licensed lending partners make every credit decision. We review and package your application, route it to lenders that fit, and show you their offer.",
  },
  {
    q: "Who decides my insurance claim?",
    a: "Your insurer. We help you submit it, chase updates and show every status change, but we never mark a claim approved before the insurer decides.",
  },
];

export default function Home() {
  return (
    <>
      <HomeHero />

      {/* ───────── About ───────── */}
      <section className="mx-auto max-w-7xl px-5 pt-24 sm:px-8">
        <SectionHead
          eyebrow="About us"
          title={
            <>
              Getting to
              <br />
              know Insuro
            </>
          }
          aside="We're not a bank or a lender. Insuro is the one place where you register, get verified and manage credit and insurance from licensed partners — with every payment traceable."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="relative flex min-h-56 flex-col justify-between overflow-hidden rounded-3xl bg-brand p-6 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-night">
              <Users size={18} />
            </span>
            <p className="display text-[72px] sm:text-[96px]">
              12k <span className="align-top text-[32px] lowercase sm:text-[40px]">customers</span>
            </p>
            <p className="max-w-sm text-[12.5px] text-white/85">
              Individuals and businesses verified on Insuro since launch, each with their own dedicated account.
            </p>
          </div>
          <div className="flex min-h-56 flex-col justify-between rounded-3xl bg-night p-6 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand">
              <BadgeCheck size={18} />
            </span>
            <p className="display text-[64px]">
              98<span className="align-top text-[28px]">%</span>
            </p>
            <p className="text-[12.5px] text-white/70">Payments matched to the right loan or policy automatically</p>
          </div>
          <div className="flex min-h-56 flex-col justify-between rounded-3xl bg-canvas p-6 text-ink">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white">
              <Landmark size={18} />
            </span>
            <p className="display text-[64px]">
              24<span className="align-top text-[28px]">h</span>
            </p>
            <p className="text-[12.5px] text-muted">Typical time from verification to your dedicated account</p>
          </div>
        </div>
      </section>

      {/* ───────── Insurance categories ───────── */}
      <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-24 sm:px-8">
        <InsuranceLines />
      </section>

      {/* ───────── Features ───────── */}
      <section id="features" className="pt-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHead
            eyebrow="Features"
            title={
              <>
                All-in-one platform
                <br />
                for credit &amp; insurance
              </>
            }
            aside="Credit and insurance sit side by side on one dashboard, but stay separate in your records. Use one without the other — your choice."
          />
        </div>
        <div className="mx-auto mt-10 max-w-7xl sm:px-8">
          <FeatureRows />
        </div>
      </section>

      {/* ───────── Benefits ───────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pt-28 sm:px-8 lg:grid-cols-2">
        <div className="relative mx-auto h-[340px] w-full max-w-md">
          <div className="absolute top-6 left-6 h-64 w-40 -rotate-6 rounded-3xl bg-brand p-4 text-white shadow-2xl">
            <p className="font-display text-[20px] font-extrabold [writing-mode:vertical-rl]">Insuro</p>
          </div>
          <div className="absolute top-0 left-36 h-72 w-44 rotate-6 rounded-3xl bg-[#ff7a4d] p-4 text-white shadow-2xl">
            <ShieldCheck size={22} />
            <p className="mt-24 text-[11px] font-bold tracking-wide uppercase opacity-80">Policy</p>
            <p className="font-display text-[18px] leading-tight font-extrabold">DriveSure Comprehensive</p>
            <p className="mt-3 font-mono text-[11px] opacity-80">HBL/MTR/2026/…301</p>
          </div>
          <div className="absolute bottom-0 left-4 rounded-2xl bg-night px-4 py-3 text-white shadow-xl">
            <p className="text-[10.5px] text-white/60">Status</p>
            <p className="flex items-center gap-2 text-[13px] font-bold">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Active · insurer confirmed
            </p>
          </div>
          <Sparkle className="absolute top-4 right-6 h-10 w-10" />
        </div>
        <div>
          <p className="eyebrow text-muted">Benefits</p>
          <h2 className="display mt-3 text-[38px] text-ink sm:text-[52px]">
            Insurance cover
            <br />
            in minutes
          </h2>
          <ul className="mt-8 space-y-4">
            {[
              "Compare quotes from licensed insurers on one screen",
              "Pay the premium straight into your dedicated account",
              "Policy documents on your dashboard once the insurer confirms",
              "Renewal reminders 30, 14 and 7 days before expiry",
            ].map((b) => (
              <li key={b} className="flex items-start gap-3 text-[14px] text-ink">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-canvas">
                  <Check size={13} className="text-brand" strokeWidth={3} />
                </span>
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center gap-2">
            <Link href="/insurance" className={buttonClass({ variant: "dark" })}>
              Explore insurance
            </Link>
            <Link
              href="/insurance"
              aria-label="Explore insurance"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-night text-white dark:bg-ink dark:text-page"
            >
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── Partners ───────── */}
      <section className="mx-auto max-w-7xl px-3 pt-28 sm:px-6">
        <div className="rounded-[32px] bg-night px-6 py-14 text-white sm:px-12">
          <SectionHead
            dark
            eyebrow="Our trusted partners"
            title={
              <>
                Real-time credit
                <br />
                &amp; cover tracking
              </>
            }
            aside="We work only with licensed lenders, licensed insurers, an approved payment provider and approved identity check services. Partners receive only the data they need, and only with your consent."
          />
          <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_2fr]">
            <div className="flex flex-col justify-between rounded-3xl border border-white/10 p-6">
              <p className="display text-[72px]">
                98<span className="align-top text-[30px]">%</span>
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-white/60">
                of incoming payments matched and reconciled automatically. The rest go to our finance
                team and never touch a balance until allocated.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Banknote, label: "Licensed lenders" },
                { icon: ShieldCheck, label: "Licensed insurers" },
                { icon: Wallet, label: "Payment provider" },
                { icon: Fingerprint, label: "Identity checks" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex aspect-[1.4/1] flex-col justify-between rounded-3xl bg-brand p-5">
                  <Icon size={30} strokeWidth={1.75} />
                  <p className="font-display text-[16px] font-bold tracking-tight sm:text-[19px]">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Testimonial + FAQ teaser ───────── */}
      <section className="mx-auto grid max-w-7xl gap-8 px-5 pt-28 sm:px-8 lg:grid-cols-2">
        <figure className="flex flex-col justify-between rounded-3xl bg-canvas p-8">
          <Quote size={36} className="fill-brand text-brand" />
          <blockquote className="mt-6 font-display text-[24px] leading-tight font-extrabold text-ink sm:text-[28px]">
            &ldquo;Insuro put my van insurance and my business loan in one place. I pay both into one
            account and I can see exactly where every naira went.&rdquo;
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-[13px] font-extrabold text-white">
              BO
            </span>
            <span>
              <span className="block text-[13.5px] font-bold text-ink">Babatunde Ogun</span>
              <span className="block text-[12px] text-muted">Founder, logistics business in Ikeja</span>
            </span>
          </figcaption>
        </figure>
        <div>
          <p className="eyebrow text-muted">Questions</p>
          <h2 className="display mt-3 text-[34px] text-ink sm:text-[44px]">Good to know</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {FAQ_TEASER.map((f) => (
              <li key={f.q} className="py-5">
                <p className="text-[14.5px] font-bold text-ink">{f.q}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{f.a}</p>
              </li>
            ))}
          </ul>
          <Link href="/faq" className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-ink hover:text-brand">
            All questions <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="mx-auto max-w-7xl px-3 pt-28 sm:px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-brand px-6 py-14 text-white sm:px-12">
          <Sparkle className="absolute top-8 right-10 h-16 w-16 fill-white/90" />
          <div aria-hidden className="absolute -right-16 -bottom-24 h-72 w-72 rounded-full border-[36px] border-white/15" />
          <div className="relative grid items-end gap-8 md:grid-cols-[1.5fr_1fr]">
            <h2 className="display text-[40px] sm:text-[60px]">
              Open your
              <br />
              account today
            </h2>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link href="/register" className={buttonClass({ variant: "dark", size: "lg" })}>
                Register as individual
              </Link>
              <Link href="/business" className={buttonClass({ variant: "light", size: "lg" })}>
                <Building2 size={16} /> For business
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
