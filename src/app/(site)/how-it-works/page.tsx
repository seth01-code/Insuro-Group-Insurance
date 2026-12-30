import type { Metadata } from "next";
import Link from "next/link";
import { BellRing, Building2, FileCheck2, Fingerprint, Landmark, ShieldCheck, Smartphone, UserPlus } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Register once, verify your identity, get a dedicated virtual account and use it for loans and insurance from licensed partners.",
};

const STEPS = [
  { title: "Register", body: "Choose Individual or Business, add your details and confirm your phone and email with one-time codes." },
  { title: "Verify once", body: "Add your NIN, BVN, ID, address and finances. Progress saves after every step, so you can leave and come back." },
  { title: "Get reviewed", body: "Our compliance team checks your details. If anything is missing, we tell you exactly what and why." },
  { title: "Receive your account", body: "Once approved, you get a dedicated virtual account in your own name, or your business's name." },
  { title: "Use credit and cover", body: "Apply for a loan, buy insurance or file a claim, and pay into your account using the reference shown." },
];

const VERIFY = [
  { icon: Fingerprint, title: "Identity", body: "NIN, BVN, a government ID and a date-of-birth check. BVN and NIN are encrypted and always shown masked." },
  { icon: Landmark, title: "Address and finances", body: "Where you live, how you earn, your bank account and any existing credit, so partners can assess fairly." },
  { icon: FileCheck2, title: "Consents", body: "You agree to each use of your data separately, including sharing with lenders. Marketing is always optional." },
];

const NOTIFY = [
  "A welcome email when you register, and SMS codes to verify your phone",
  "Confirmation when you submit verification, and the result with next steps",
  "Your account details as soon as your virtual account is created",
  "Application references, document requests, offers and disbursement updates",
  "Repayment and renewal reminders by email, in-app and SMS",
  "A receipt for every payment we match to your loan or policy",
  "Claim references and every status change",
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title={
          <>
            Register once.
            <br />
            Use it for everything.
          </>
        }
        description="One sign-up and one verification unlock credit, insurance and claims, with a dedicated account for every payment. You can look around before you finish verifying."
      >
        <Link href="/register" className={buttonClass({ size: "lg" })}>
          Create your account
        </Link>
        <Link href="/virtual-account" className={buttonClass({ variant: "light", size: "lg" })}>
          About the virtual account
        </Link>
      </PageHero>

      <Section>
        <SectionHead
          eyebrow="Five steps"
          title="From sign-up to your first payment"
          aside="Credit and insurance stay locked until you're verified, and each locked screen tells you the step that unlocks it."
        />
        <StepsGrid className="mt-10" steps={STEPS} />
      </Section>

      <Section>
        <SectionHead eyebrow="Verification" title="What we ask for, and why" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {VERIFY.map(({ icon: Icon, title, body }) => (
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
          <SectionHead eyebrow="Individuals and businesses" title="One login, more than one profile" />
          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-muted">
            Verify yourself first. You can then add one or more businesses under the same login, as their authorised
            representative. Each business is verified separately and gets its own account. Switching profiles is
            always deliberate, and every action records which profile it was done under.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/business" className={buttonClass({ variant: "dark" })}>
              <Building2 size={15} /> Business onboarding
            </Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: UserPlus, title: "Individual profile", body: "Your own verification, account, loans, policies and claims." },
            { icon: Building2, title: "Business profiles", body: "CAC details, directors, an authorised representative and a business account." },
            { icon: Smartphone, title: "Works on your phone", body: "Upload documents straight from your camera or files." },
            { icon: ShieldCheck, title: "Sensitive actions confirmed", body: "Changing your phone or password, or accepting an offer, needs a one-time code." },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-3xl border border-line p-6">
              <Icon size={20} className="text-brand" />
              <p className="mt-5 text-[15px] font-bold text-ink">{title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <SectionHead eyebrow="Notifications" title="You'll always know what's happening" />
          <p className="mt-6 max-w-md text-[14px] leading-relaxed text-muted">
            Choose how you hear from us in your preference centre. Security and transaction messages can&apos;t be
            switched off.
          </p>
          <span className="mt-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <BellRing size={20} />
          </span>
        </div>
        <CheckList items={NOTIFY} />
      </Section>

      <Section>
        <DecisionNote>
          Insuro is not a bank, lender or insurer. Licensed lending partners make every credit decision and
          licensed insurers make every underwriting and claims decision. We help you apply, keep your records
          together and show you every update.
        </DecisionNote>
      </Section>

      <CtaBand title="Start with one sign-up" body="It takes a few minutes to register, and you can finish verification whenever you're ready." />
    </>
  );
}
