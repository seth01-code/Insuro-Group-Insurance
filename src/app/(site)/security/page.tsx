import type { Metadata } from "next";
import Link from "next/link";
import { EyeOff, FileClock, KeyRound, LockKeyhole, ShieldCheck, UserCheck } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "Security & privacy",
  description:
    "How Insuro protects your identity, your data and your account: encryption, masked BVN and NIN, explicit consent and audited staff access.",
};

const PILLARS = [
  { icon: LockKeyhole, title: "Encrypted everywhere", body: "Your data is encrypted when it travels and when it's stored. BVN, NIN and ID documents get extra protection." },
  { icon: EyeOff, title: "Masked by default", body: "BVN and NIN are shown masked, to you and to most of our staff. Only a small number of authorised roles can see them in full." },
  { icon: KeyRound, title: "Codes for sensitive actions", body: "Changing your phone, email or password, or accepting a loan offer, needs a one-time code. Repeated wrong passwords lock sign-in for a while." },
  { icon: UserCheck, title: "Least-privilege staff access", body: "Each staff role sees only what it needs. Every staff account uses two-step sign-in." },
  { icon: FileClock, title: "Everything is recorded", body: "Logins, profile changes, consents, approvals and payments are written to an audit log that can't be edited." },
  { icon: ShieldCheck, title: "Two people for big decisions", body: "Approving verification, refunds and payment corrections needs a second person to check." },
];

export default function SecurityPage() {
  return (
    <>
      <PageHero
        eyebrow="Security & privacy"
        title={
          <>
            Your identity,
            <br />
            protected
          </>
        }
        description="You trust us with your identity and finances. Here's how we protect them, and how you stay in control of who sees what."
      >
        <Link href="/legal/privacy" className={buttonClass({ size: "lg" })}>
          Read the privacy notice
        </Link>
        <Link href="/contact" className={buttonClass({ variant: "light", size: "lg" })}>
          Report a concern
        </Link>
      </PageHero>

      <Section>
        <SectionHead eyebrow="How we protect you" title="Six safeguards" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-3xl bg-canvas p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white">
                <Icon size={18} />
              </span>
              <h3 className="mt-8 font-display text-[20px] font-bold tracking-tight text-ink">{title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="Your consent" title="Nothing is shared without it" />
          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-muted">
            We follow the Nigeria Data Protection Act. You give consent for each purpose separately and can see
            every consent you&apos;ve given, with the version and date, in your account settings.
          </p>
        </div>
        <CheckList
          items={[
            "Terms and the privacy notice are required to open an account",
            "Identity checks with our verification partners need your consent",
            "We share an application with a lender only after you agree, and only what that lender needs",
            "Insurers receive only what they need to quote, issue a policy or assess a claim",
            "Marketing messages are optional and you can switch them off at any time",
          ]}
        />
      </Section>

      <Section className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="Your rights" title="See it, correct it, ask about it" />
          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-muted">
            You can see the personal details we hold and correct them from your profile. Some changes, like your
            name or date of birth after verification, go through a review so your identity stays consistent.
          </p>
        </div>
        <CheckList
          items={[
            "Your account type, individual or business, is fixed once it's created",
            "Your dashboard shows only your own data, never another customer's",
            "Business data is visible only to that business's authorised representatives",
            "Contact our data protection team through the contact page for any privacy request",
          ]}
        />
      </Section>

      <Section>
        <DecisionNote>
          We will never ask for your password or one-time codes by phone, SMS, email or social media. If someone
          does, don&apos;t share them, and tell our support team.
        </DecisionNote>
      </Section>

      <CtaBand title="Open a secure account" body="Register in minutes. Your BVN and NIN stay masked from the moment you enter them." />
    </>
  );
}
