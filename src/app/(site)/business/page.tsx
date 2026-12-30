import type { Metadata } from "next";
import Link from "next/link";
import { Building2, FileCheck2, Landmark, ShieldCheck, Truck, UserCheck, Users } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "For business",
  description: "Verify your business once, get a dedicated business account, and access business loans and fleet cover.",
};

const STEPS = [
  { title: "Verify yourself", body: "The authorised representative registers and completes individual verification first." },
  { title: "Add your business", body: "Registered name, CAC number, business type, industry, addresses and TIN where applicable." },
  { title: "Directors & owners", body: "List each director and beneficial owner with their ID details and shareholding. Add as many as you need." },
  { title: "Staff review", body: "Our compliance team reviews your documents and directors. Restricted services unlock when approved." },
  { title: "Business account", body: "A dedicated virtual account is created in your business's name — not the director's." },
];

const FEATURES = [
  { icon: Landmark, title: "Business virtual account", body: "Collect loan repayments and premiums in your business's name, separate from your personal profile." },
  { icon: Building2, title: "Business loans", body: "Working capital, vehicles and equipment from licensed lenders, with facilities held by the business." },
  { icon: Truck, title: "Fleet motor cover", body: "Insure vans and trucks on business policies with renewals tracked on one dashboard." },
  { icon: Users, title: "One login, many profiles", body: "Switch between your personal profile and each business you represent. Every action records which profile it was done under." },
];

export default function BusinessPage() {
  return (
    <>
      <PageHero
        eyebrow="For business"
        title={
          <>
            Built for
            <br />
            growing businesses
          </>
        }
        description="Verify your business once and use one dedicated account for business loans and fleet insurance — managed by your authorised representative."
      >
        <Link href="/register" className={buttonClass({ size: "lg" })}>
          Register your business
        </Link>
        <Link href="/faq#account" className={buttonClass({ variant: "light", size: "lg" })}>
          What you&apos;ll need
        </Link>
      </PageHero>

      <Section>
        <SectionHead eyebrow="What you get" title="Everything in your business's name" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <article key={title} className={i === 1 ? "rounded-3xl bg-night p-6 text-white" : "rounded-3xl bg-canvas p-6 text-ink"}>
              <span className={i === 1 ? "flex h-10 w-10 items-center justify-center rounded-full bg-brand" : "flex h-10 w-10 items-center justify-center rounded-full bg-surface text-brand"}>
                <Icon size={18} />
              </span>
              <h3 className="mt-8 font-display text-[18px] leading-tight font-bold tracking-tight">{title}</h3>
              <p className={i === 1 ? "mt-2 text-[12.5px] leading-relaxed text-white/65" : "mt-2 text-[12.5px] leading-relaxed text-muted"}>{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Onboarding" title="How business verification works" />
        <StepsGrid className="mt-10" steps={STEPS} />
      </Section>

      <Section className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-muted">Documents</p>
          <h2 className="display mt-3 text-[34px] text-ink sm:text-[44px]">Have these ready</h2>
          <CheckList
            className="mt-8"
            items={[
              "CAC certificate and status report",
              "Proof of business address",
              "BVN, NIN, ID and contact details for each director and beneficial owner",
              "Turnover, monthly revenue and expenses, existing liabilities",
              "Business bank statements (you can add these when you apply for a loan)",
            ]}
          />
        </div>
        <div className="space-y-4">
          <div className="flex gap-4 rounded-3xl bg-canvas p-6">
            <UserCheck size={22} className="shrink-0 text-brand" />
            <div>
              <p className="text-[14px] font-bold text-ink">One authorised representative</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">At launch, one verified person manages the business account. Team members with their own roles are coming soon.</p>
            </div>
          </div>
          <div className="flex gap-4 rounded-3xl bg-canvas p-6">
            <FileCheck2 size={22} className="shrink-0 text-brand" />
            <div>
              <p className="text-[14px] font-bold text-ink">No duplicate identities</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">A person can be a director of several businesses without creating new identity records each time.</p>
            </div>
          </div>
          <DecisionNote>
            <span className="inline-flex items-center gap-1.5 font-bold">
              <ShieldCheck size={14} /> Restricted until approved.
            </span>{" "}
            Loans, insurance and the business account stay locked until our compliance team has
            approved your business.
          </DecisionNote>
        </div>
      </Section>

      <CtaBand title="Get your business verified" body="Start as the authorised representative. Once you're verified, add your business from your dashboard without a second login." />
    </>
  );
}
