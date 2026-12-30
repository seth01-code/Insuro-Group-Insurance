import type { Metadata } from "next";
import { Eye, Handshake, Lock, Scale } from "lucide-react";
import { PageHero, SectionHead } from "@/components/site/Visuals";
import { CtaBand, Section } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "About",
  description: "Insuro is one platform where individuals and businesses register once, get verified and use one account for credit and insurance.",
};

const VALUES = [
  { icon: Eye, title: "Plain terms", body: "Offers, quotes and claim updates in language anyone can follow. No hidden fees, no surprises." },
  { icon: Scale, title: "Clear roles", body: "Lenders decide credit. Insurers decide policies and claims. We say so on every screen where it matters." },
  { icon: Lock, title: "Your data, protected", body: "BVN and NIN encrypted and masked, documents in private storage, consent recorded before anything is shared." },
  { icon: Handshake, title: "Licensed partners only", body: "We work with licensed lenders, licensed insurers and an approved payment provider." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={
          <>
            Getting to
            <br />
            know Insuro
          </>
        }
        description="Insuro is one platform where individuals and businesses register once, get verified and receive a dedicated virtual account they can use for credit and insurance — with staff tools behind it to keep every step accountable."
      />

      <Section className="grid gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-muted">Why we exist</p>
          <h2 className="display mt-3 text-[34px] text-ink sm:text-[44px]">
            Too many forms,
            <br />
            too little clarity
          </h2>
        </div>
        <div className="space-y-4 text-[14px] leading-relaxed text-muted">
          <p>
            Getting a loan or an insurance policy in Nigeria often means filling the same identity forms
            over and over, chasing paperwork by email, and wondering whether a payment ever arrived.
          </p>
          <p>
            We built Insuro so you verify once and keep everything in one place: your applications,
            offers, policies, claims and every payment — each one matched to the right loan or policy
            and visible in your history.
          </p>
          <p>
            We facilitate. Our licensed partners lend, underwrite and decide claims. Being clear about
            that is part of the product.
          </p>
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="What we stand for" title="Our principles" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, body }, i) => (
            <article key={title} className={i === 0 ? "rounded-3xl bg-brand p-6 text-white" : "rounded-3xl bg-canvas p-6 text-ink"}>
              <Icon size={24} className={i === 0 ? "" : "text-brand"} />
              <h3 className="mt-10 font-display text-[19px] font-bold tracking-tight">{title}</h3>
              <p className={i === 0 ? "mt-2 text-[12.5px] leading-relaxed text-white/85" : "mt-2 text-[12.5px] leading-relaxed text-muted"}>{body}</p>
            </article>
          ))}
        </div>
      </Section>

      <CtaBand title="Join Insuro" body="Register once and get one account for credit and insurance." />
    </>
  );
}
