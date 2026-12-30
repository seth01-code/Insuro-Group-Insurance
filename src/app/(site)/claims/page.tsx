import type { Metadata } from "next";
import Link from "next/link";
import { Camera, FileText, MessageSquareText, Scale } from "lucide-react";
import { CLAIM_MEANING, CLAIM_STATUSES } from "@/lib/statuses";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "Claims",
  description:
    "File a motor insurance claim from your Insuro dashboard, upload evidence from your phone and follow every update until your insurer decides.",
};

const STEPS = [
  { title: "Choose the policy", body: "Pick the active policy the claim is for. Claims can only be filed on policies that are active or recently expired." },
  { title: "Tell us what happened", body: "Date, place and what happened, an estimated amount and whether a police report was filed." },
  { title: "Upload evidence", body: "Photos, a repair estimate and any police report, straight from your phone's camera or files." },
  { title: "Get a reference", body: "You receive a claim reference straight away. Our claims team checks it's complete, then sends it to your insurer." },
  { title: "Insurer decides", body: "Your insurer assesses and decides. We show every update, and the settlement once it's paid." },
];

const STATUSES = CLAIM_STATUSES.map((name) => ({ name, meaning: CLAIM_MEANING[name] }));

export default function ClaimsPage() {
  return (
    <>
      <PageHero
        eyebrow="Claims"
        title={
          <>
            File a claim.
            <br />
            Follow every step.
          </>
        }
        description="Report an incident on your motor policy in a few minutes, upload evidence from your phone and see where your claim is at every stage, from the reference number to settlement."
      >
        <Link href="/login?next=/dashboard/claims/new" className={buttonClass({ size: "lg" })}>
          File a claim
        </Link>
        <Link href="/faq#claims" className={buttonClass({ variant: "light", size: "lg" })}>
          Claims questions
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Five steps"
          title="How a claim works"
          aside="Keep your claim reference: use it whenever you talk to our support team."
        />
        <StepsGrid className="mt-10" steps={STEPS} />
      </Section>

      <Section className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHead eyebrow="Statuses" title="What each update means" />
          <p className="mt-6 max-w-md text-[14px] leading-relaxed text-muted">
            We never show a claim as approved until your insurer has decided. When something is needed from you,
            you&apos;ll get a notification and the request appears on the claim.
          </p>
        </div>
        <ol className="divide-y divide-line overflow-hidden rounded-3xl border border-line">
          {STATUSES.map((s, i) => (
            <li key={s.name} className="flex gap-4 bg-surface px-5 py-4">
              <span className="mt-0.5 font-display text-[13px] font-bold text-brand tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="text-[14px] font-bold text-ink">{s.name}</p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{s.meaning}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <SectionHead eyebrow="Before you start" title="Have these ready" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: FileText, title: "Your policy", body: "An active Insuro motor policy for the vehicle involved." },
            { icon: Camera, title: "Photos", body: "Clear pictures of the damage, the scene and the other vehicle if there was one." },
            { icon: Scale, title: "Repair estimate", body: "A quote from a mechanic or workshop, if you have one." },
            { icon: MessageSquareText, title: "Police report", body: "Needed for theft and for most accidents involving other people." },
          ].map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-3xl bg-canvas p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white">
                <Icon size={18} />
              </span>
              <p className="mt-8 font-display text-[18px] font-bold tracking-tight text-ink">{title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section className="grid gap-8 lg:grid-cols-2">
        <CheckList
          items={[
            "Report an incident as soon as you can after it happens",
            "Add more documents or messages to an open claim at any time",
            "Every change is recorded, so the history of your claim is always complete",
            "Business policies record which person filed the claim",
          ]}
        />
        <DecisionNote>
          Insuro is not an insurer. Your insurer assesses every claim and decides whether to approve it and how much
          to pay. Our claims team helps you put a complete claim together and keeps you updated.
        </DecisionNote>
      </Section>

      <CtaBand
        title="Need cover first?"
        body="Get motor insurance quotes from licensed insurers and pay in full through your Insuro account."
        href="/insurance"
        label="Explore motor insurance"
      />
    </>
  );
}
