import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Privacy notice" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy notice"
      updated="4 December 2026"
      sections={[
        { heading: "Who we are", body: ["Insuro Africa operates the Insuro platform. This notice explains how we collect and use personal data under the Nigeria Data Protection Act 2023."] },
        { heading: "What we collect", body: ["Identity details (name, date of birth, NIN, BVN, government ID), contact details, address, employment and financial information, documents you upload, transaction records and device information.", "For businesses: company details and the identity details of directors, beneficial owners and the authorised representative."] },
        { heading: "Why we use it", body: ["To verify your identity, create your virtual account, process applications, quotes, policies and claims, allocate payments, meet legal obligations and protect against fraud."] },
        { heading: "Consent and sharing", body: ["We ask for separate consents for identity verification, credit assessment, data processing, partner data sharing and marketing. Each consent is stored with its wording version and time.", "We share only what's needed with lenders, insurers, our payment provider and identity check services, and only where you've consented or the law allows."] },
        { heading: "Security", body: ["Encryption in transit and at rest, field-level encryption for BVN and NIN, private document storage with short-lived links, and logging of access to sensitive data."] },
        { heading: "Retention", body: ["We keep KYC documents, transactions and claim files for the periods the law requires. [Retention periods to be confirmed.]"] },
        { heading: "Your rights", body: ["You can view your data, ask us to correct it, and ask for deletion where the law allows. Contact privacy@insuro.africa."] },
      ]}
    />
  );
}
