import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/site/ContactForm";
import { PageHero } from "@/components/site/Visuals";
import { Section } from "@/components/site/Blocks";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Insuro team.",
};

const DETAILS = [
  { icon: Mail, label: "Email", value: "hello@insuro.africa" },
  { icon: Phone, label: "Phone", value: "+234 1 555 0100" },
  { icon: MapPin, label: "Office", value: "12 Admiralty Way, Lekki Phase 1, Lagos" },
  { icon: Clock, label: "Hours", value: "Mon – Fri, 8am – 6pm WAT" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Talk to
            <br />
            our team
          </>
        }
        description="Questions about your account, an application, a policy or a claim? Send us a message and we'll get back to you within one working day."
      />
      <Section className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <ul className="space-y-3">
            {DETAILS.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-center gap-4 rounded-3xl bg-canvas p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night text-white dark:bg-ink dark:text-page">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-[11.5px] font-semibold text-muted">{label}</span>
                  <span className="block text-[14px] font-bold text-ink">{value}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[12.5px] leading-relaxed text-muted">
            Already a customer? Sign in and message us from your dashboard so we can see your
            account history.
          </p>
        </div>
        <ContactForm />
      </Section>
    </>
  );
}
