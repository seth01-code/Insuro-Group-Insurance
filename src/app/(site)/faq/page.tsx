import type { Metadata } from "next";
import Link from "next/link";
import Accordion from "@/components/site/Accordion";
import { PageHero } from "@/components/site/Visuals";
import { Section } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about verification, your virtual account, credit, insurance, claims and data protection.",
};

const GROUPS = [
  {
    id: "account",
    title: "Account & KYC",
    items: [
      { q: "Who can open an Insuro account?", a: "Individuals aged 18 and over, and registered businesses managed by an authorised representative. You choose Individual or Business on the first screen, and that choice can't be changed later by editing your profile." },
      { q: "What do I need to get verified?", a: "Your NIN and BVN, a government ID, your address (with proof where required), employment and income details, and your consents. Businesses also need their CAC number and documents, plus details of each director and beneficial owner." },
      { q: "Can I look around before finishing verification?", a: "Yes. You can create an account and explore straight away. Loans, insurance purchases and your virtual account unlock once your verification is approved." },
      { q: "How do I add my business?", a: "Register and get verified as an individual first. Then add a business profile from your dashboard — no second login needed. The business goes through its own review." },
      { q: "What happens if my verification is rejected?", a: "We'll show you the reason and what to do next, and you can resubmit." },
    ],
  },
  {
    id: "account-number",
    title: "Virtual account",
    items: [
      { q: "What is my dedicated virtual account?", a: "Once you're verified, we create an account number just for you (or your business) with our payment provider. You use it to pay loan repayments and insurance premiums." },
      { q: "Is it a wallet or savings account?", a: "No. It's a collection channel. Money you send is applied to the loan repayment or premium it's meant for. It doesn't hold a balance, earn interest or work like a deposit account." },
      { q: "What if I send money without a reference?", a: "Our finance team allocates it manually. Until then it doesn't change any balance, and it shows in your history as being allocated." },
      { q: "Can someone else pay into my account?", a: "Yes. Share your payment instructions with them. The payment still lands on your loan or policy." },
    ],
  },
  {
    id: "credit",
    title: "Credit",
    items: [
      { q: "Does Insuro lend me the money?", a: "No. Licensed lending partners decide and disburse. We review and package your application, route it to lenders that fit, and show you their offers." },
      { q: "Will my information be shared with lenders?", a: "Only after you consent to partner data sharing, and only the documents and data each lender needs. We record what was sent, to whom and when." },
      { q: "How do I accept an offer?", a: "Review the amount, interest rate, fees, tenor, repayment schedule and conditions, then accept with a one-time code sent to your phone. Nothing is disbursed before you accept." },
      { q: "Can I withdraw my application?", a: "Yes, at any time before disbursement." },
    ],
  },
  {
    id: "insurance",
    title: "Insurance",
    items: [
      { q: "What insurance can I buy?", a: "Motor insurance is available now: third party, third party fire & theft, and comprehensive. Health, life, devices, travel, home and property, business, marine, personal accident, agricultural and specialised cover are listed as coming soon and go live as our insurer partners are set up for them." },
      { q: "Do I need a loan to buy insurance?", a: "No. Credit and insurance are separate. You can use one without the other." },
      { q: "When does my policy start?", a: "When the insurer confirms it, after your premium has been matched. You'll then see your policy number, certificate and documents on your dashboard." },
      { q: "What happens when my quote expires?", a: "Quotes have a validity date set by the insurer. After that, it can't be bought and you'll need a fresh quote." },
      { q: "How do renewals work?", a: "We remind you before expiry. Renewing starts a fresh quote request pre-filled with your current policy's details, which you can edit." },
    ],
  },
  {
    id: "claims",
    title: "Claims",
    items: [
      { q: "Who decides my claim?", a: "Your insurer. Insuro helps you submit, communicates with the insurer and shows every status change. We never mark a claim approved before the insurer decides." },
      { q: "Which policies can I claim on?", a: "Active or otherwise eligible policies. You can't file a claim on an expired or cancelled policy." },
      { q: "What documents will I need?", a: "It depends on your product — usually a claim form, photographs, a repair estimate, proof of ownership and, for theft or injury, a police report." },
    ],
  },
  {
    id: "security",
    title: "Security & data",
    items: [
      { q: "How is my data protected?", a: "Data is encrypted in transit and at rest. Your BVN and NIN are encrypted individually and masked on every screen, and only authorised staff can view them in full — every view is logged." },
      { q: "What are my rights under the Nigeria Data Protection Act?", a: "You can view your data and ask us to correct it. Deletion is handled where the law allows, since some records must be kept. See our privacy notice for details." },
      { q: "How do I keep my account safe?", a: "Use a strong password, never share one-time codes, and review your active devices in Settings. You can log out of every device at once." },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title={
          <>
            Questions,
            <br />
            answered
          </>
        }
        description="Everything about verification, your virtual account, credit, insurance and claims. Can't find it? Get in touch."
      />
      <Section className="grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav aria-label="FAQ topics" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex flex-wrap gap-2 lg:flex-col">
            {GROUPS.map((g) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="inline-flex rounded-full bg-canvas px-4 py-2 text-[12.5px] font-bold text-ink transition hover:bg-night hover:text-white">
                  {g.title}
                </a>
              </li>
            ))}
          </ul>
          <Link href="/contact" className="mt-6 hidden text-[12.5px] font-bold text-brand lg:block">
            Still stuck? Contact us →
          </Link>
        </nav>
        <div className="space-y-14">
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id} className="scroll-mt-24">
              <h2 className="display mb-4 text-[26px] text-ink sm:text-[32px]">{g.title}</h2>
              <Accordion items={g.items} />
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
