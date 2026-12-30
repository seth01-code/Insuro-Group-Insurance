import type { Metadata } from "next";
import Link from "next/link";
import { Ban, Copy, Hash, Receipt, Share2, ShieldCheck } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { CardStack, PageHero, SectionHead } from "@/components/site/Visuals";
import { CheckList, CtaBand, DecisionNote, Section, StepsGrid } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "Virtual account",
  description:
    "A dedicated account number for your loan repayments and insurance premiums, created when your verification is approved.",
};

const STEPS = [
  { title: "Get verified", body: "Your account is requested from our payment provider the moment your verification is approved." },
  { title: "See your details", body: "Bank, account number and account name appear on your dashboard. Copy them or share payment instructions." },
  { title: "Pay with the reference", body: "Each repayment or premium shows a payment reference. Include it so we can match your transfer." },
  { title: "We match and confirm", body: "We match the transfer, reconcile it with the provider, apply it to the right loan or policy and send a receipt." },
];

export default function VirtualAccountPage() {
  return (
    <>
      <PageHero
        eyebrow="Virtual account"
        title={
          <>
            Your own account
            <br />
            for every payment
          </>
        }
        description="Every verified customer, individual or business, gets a dedicated account number. Use it to repay loans and pay insurance premiums, and see each payment matched and receipted."
      >
        <Link href="/register" className={buttonClass({ size: "lg" })}>
          Get your account
        </Link>
        <Link href="/faq#account-number" className={buttonClass({ variant: "light", size: "lg" })}>
          Account questions
        </Link>
      </PageHero>

      <Section className="grid items-center gap-12 overflow-x-clip lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="What it is" title="A payment channel, not a wallet" />
          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-muted">
            Your Insuro virtual account is a collection channel. Money you send to it is applied to the loan
            repayment or premium you choose. It doesn&apos;t hold a balance, earn interest or work as a deposit
            account, and we never move your money between a loan and a policy without your instruction.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              { icon: Hash, text: "One account per profile" },
              { icon: Copy, text: "Copy your number in one tap" },
              { icon: Share2, text: "Share payment instructions" },
              { icon: Receipt, text: "Receipt for every match" },
              { icon: ShieldCheck, text: "Only you can see it" },
              { icon: Ban, text: "No balance, no wallet" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 rounded-2xl bg-canvas px-4 py-3 text-[13px] font-semibold text-ink">
                <Icon size={16} className="shrink-0 text-brand" /> {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[420px]">
          <CardStack className="h-[300px] sm:h-[340px]" />
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="How payments work" title="Transfer, match, receipt" />
        <StepsGrid className="mt-10" steps={STEPS} />
      </Section>

      <Section className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="If something doesn't match" title="Nothing gets lost" />
          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-muted">
            If we can&apos;t tell what a transfer is for, or the amount doesn&apos;t match, our finance team allocates
            it by hand. It won&apos;t change any loan or policy until it&apos;s allocated.
          </p>
        </div>
        <CheckList
          items={[
            "A payment is only marked paid once it's matched and reconciled with the provider",
            "Transactions are never edited or deleted; corrections are new, linked entries",
            "Refunds need two members of our finance team to approve",
            "Download receipts and statements from your transaction history",
            "Business accounts record which person started each payment",
          ]}
        />
      </Section>

      <Section>
        <DecisionNote>
          Your account is provided through a licensed payment partner. If creating it takes longer than usual,
          your dashboard shows a clear &ldquo;we&apos;re creating your account&rdquo; message and we retry
          automatically.
        </DecisionNote>
      </Section>

      <CtaBand title="Verify once, get your account" body="Approval creates your dedicated account straight away. Businesses get their own, separate from the director's." />
    </>
  );
}
