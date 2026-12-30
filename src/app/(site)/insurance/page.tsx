import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";
import { insurerById } from "@/lib/mock/catalogue";
import { INSURANCE_LINES, liveLines, productsForLine } from "@/lib/insurance-lines";
import InsuranceLines from "@/components/site/InsuranceLines";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "Insurance",
  description: "Insurance quotes from licensed insurers, premiums paid through your Insuro account, and claims tracked end to end.",
};

const BUY_STEPS = [
  { title: "Request a quote", body: "Tell us what you want to insure (for a vehicle: make, model, year, value, registration and use) and choose a cover type." },
  { title: "Compare quotes", body: "We request quotes from licensed insurers and show each one with its premium, cover and validity date." },
  { title: "Pay the premium", body: "Pay in full into your dedicated virtual account using the payment reference shown at checkout." },
  { title: "Insurer confirms", body: "Your policy becomes active once the insurer confirms. The policy number, certificate and documents appear on your dashboard." },
];

const CLAIM_STEPS = [
  { title: "File from your policy", body: "Incident date, location, description and the documents your product needs, like photos, estimates or a police report." },
  { title: "Insuro checks", body: "We check your claim is complete and ask for anything missing before it goes to the insurer." },
  { title: "Insurer assesses", body: "We submit it to your insurer and chase updates. You see every status change and how long each stage takes." },
  { title: "Decision & settlement", body: "The insurer decides — approved, partially approved or declined — and we show their decision and settlement details." },
];

export default function InsurancePage() {
  const live = liveLines();
  const comingSoon = INSURANCE_LINES.length - live.length;
  return (
    <>
      <PageHero
        eyebrow="Insurance"
        title={
          <>
            Insurance,
            <br />
            minus the paperwork
          </>
        }
        description={`Get quotes from licensed insurers, pay your premium into your Insuro account and keep your policy documents and claims in one place. ${live.map((l) => l.short).join(", ")} cover is available now, with ${comingSoon} more categories coming soon.`}
      >
        <Link href="/register" className={buttonClass({ size: "lg" })}>
          Get a quote
        </Link>
        <Link href="#categories" className={buttonClass({ variant: "light", size: "lg" })}>
          Browse categories
        </Link>
      </PageHero>

      <Section id="categories">
        <InsuranceLines
          title={<>Every kind of cover,<br /><span className="text-brand">one account</span></>}
          description="Categories go live as soon as a licensed insurer partner is set up for them. Until then they're marked coming soon."
        />
      </Section>

      {live.map((line) => (
      <Section key={line.key} id={line.key}>
        <SectionHead eyebrow={`${line.short} · available now`} title={`Pick your ${line.short.toLowerCase()} cover`} aside="Prices are indicative starting premiums. Your actual quote depends on what you insure and comes from the insurer." />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {productsForLine(line.key).map((p, i) => (
            <article
              key={p.id}
              className={
                i === 0
                  ? "flex flex-col rounded-3xl bg-brand p-6 text-white"
                  : "flex flex-col rounded-3xl bg-canvas p-6 text-ink"
              }
            >
              <div className="flex items-center justify-between">
                <span className={i === 0 ? "flex h-10 w-10 items-center justify-center rounded-full bg-night" : "flex h-10 w-10 items-center justify-center rounded-full bg-night text-white dark:bg-ink dark:text-page"}>
                  <line.Icon size={18} />
                </span>
                <span className="text-[11px] font-bold tracking-wide uppercase opacity-70">{p.coverType}</span>
              </div>
              <h3 className="mt-6 font-display text-[22px] leading-tight font-bold tracking-tight">{p.name}</h3>
              <p className={i === 0 ? "mt-1 text-[12px] text-white/75" : "mt-1 text-[12px] text-muted"}>
                by {insurerById(p.insurerId)?.name}
              </p>
              <p className={i === 0 ? "mt-4 text-[13px] leading-relaxed text-white/85" : "mt-4 text-[13px] leading-relaxed text-muted"}>{p.summary}</p>
              <ul className="mt-5 space-y-2 text-[12.5px]">
                {p.coverage.slice(0, 3).map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className={i === 0 ? "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white" : "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand"} />
                    {c}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-end justify-between pt-8">
                <p>
                  <span className={i === 0 ? "block text-[11px] text-white/70" : "block text-[11px] text-muted"}>from</span>
                  <span className="font-display text-[28px] leading-none font-extrabold">{money(p.fromPremium)}</span>
                  <span className={i === 0 ? "text-[11px] text-white/70" : "text-[11px] text-muted"}> / year</span>
                </p>
                <Link
                  href="/register"
                  aria-label={`Get a quote for ${p.name}`}
                  className={i === 0 ? "flex h-10 w-10 items-center justify-center rounded-full bg-night text-white" : "flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white"}
                >
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>
      ))}

      <Section>
        <SectionHead eyebrow="Buying" title="Quote to policy in four steps" />
        <StepsGrid className="mt-10" steps={BUY_STEPS} />
      </Section>

      <Section id="claims">
        <SectionHead eyebrow="Claims" title="We track it. Your insurer decides." aside="File a claim against an active policy and follow it all the way to closure." />
        <StepsGrid className="mt-10" steps={CLAIM_STEPS} />
        <div className="mt-6">
          <DecisionNote>
            <strong>Only your insurer approves claims.</strong> Insuro helps you submit, communicate
            and track. While your claim is pending we&apos;ll describe it as &ldquo;under review by
            the insurer&rdquo; — we never say a claim is approved or promise settlement before the
            insurer&apos;s decision.
          </DecisionNote>
        </div>
      </Section>

      <CtaBand title="Get your quote" body="Create an account, complete verification and request quotes in minutes. You don't need a loan to buy insurance." />
    </>
  );
}
