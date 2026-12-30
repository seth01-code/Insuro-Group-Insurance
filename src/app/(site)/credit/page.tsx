import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, User } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "Credit",
  description: "Personal and business loans from licensed lending partners, applied for and repaid through your Insuro account.",
};

const STEPS = [
  { title: "Apply", body: "Choose a personal or business loan, tell us the amount and purpose, and upload documents from your phone. Save a draft any time." },
  { title: "Insuro reviews", body: "Our credit team checks your application is complete and may ask for more documents. You see every status change." },
  { title: "Routed to lenders", body: "With your consent, we share only what each licensed lender needs. Lenders assess and decide." },
  { title: "Accept the offer", body: "See the amount, rate, fees, tenor and conditions in plain terms. Accept with a one-time code sent to your phone." },
  { title: "Repay via your account", body: "The lender disburses. Repayments go into your dedicated virtual account and update your balance automatically." },
];

export default function CreditPage() {
  return (
    <>
      <PageHero
        eyebrow="Credit"
        title={
          <>
            Loans from
            <br />
            licensed lenders
          </>
        }
        description="Apply once on Insuro and we'll route your application to lending partners that fit. You see the offer clearly before anything is disbursed."
      >
        <Link href="/register" className={buttonClass({ size: "lg" })}>
          Start an application
        </Link>
        <Link href="/faq#credit" className={buttonClass({ variant: "light", size: "lg" })}>
          How credit works
        </Link>
      </PageHero>

      <Section>
        <SectionHead eyebrow="Products" title="Two ways to borrow" aside="Salary loans, asset finance and trade finance are coming after launch." />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <article className="rounded-3xl bg-canvas p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-night text-white dark:bg-ink dark:text-page">
              <User size={18} />
            </span>
            <h3 className="mt-6 font-display text-[26px] font-bold tracking-tight text-ink">Personal loan</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted">For rent, school fees, equipment or emergencies. Typically ₦50,000 to ₦5,000,000 over 1 to 12 months, depending on the lender.</p>
            <p className="mt-6 text-[12.5px] font-bold text-ink">What you&apos;ll need</p>
            <CheckList
              className="mt-3"
              items={[
                "Approved Insuro verification (NIN and BVN)",
                "Monthly income, employer and existing debts",
                "3 to 6 months of bank statements",
                "Payslips if you're employed",
              ]}
            />
          </article>
          <article id="business" className="scroll-mt-24 rounded-3xl bg-night p-7 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand">
              <Briefcase size={18} />
            </span>
            <h3 className="mt-6 font-display text-[26px] font-bold tracking-tight">Business loan</h3>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/65">For working capital, vehicles and equipment. From ₦1,000,000, with facilities held in your business&apos;s name.</p>
            <p className="mt-6 text-[12.5px] font-bold">What you&apos;ll need</p>
            <ul className="mt-3 space-y-3 text-[13.5px] text-white/85">
              {[
                "An approved business profile (CAC, directors, representative)",
                "Turnover, monthly revenue, expenses and liabilities",
                "Business bank statements; audited financials if available",
                "Contracts, purchase orders or invoices showing repayment source",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                  {x}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="How it works" title="From application to repayment" />
        <StepsGrid className="mt-10" steps={STEPS} />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <DecisionNote>
            <strong>Lenders decide, not Insuro.</strong> Credit approval is made by an authorised
            lending partner. Our internal review only decides whether your application is ready to
            send. Each lender&apos;s decision is shown separately, so one may decline while another
            makes an offer.
          </DecisionNote>
          <DecisionNote>
            <strong>Your data, your consent.</strong> We only share your application with lenders
            after you&apos;ve agreed to partner data sharing, and we keep a record of what was sent,
            to whom and when.
          </DecisionNote>
        </div>
      </Section>

      <CtaBand
        title={
          <>
            Ready to apply?
          </>
        }
        body="Create your account and complete verification. You can save your application as a draft and finish it later."
      />
    </>
  );
}
