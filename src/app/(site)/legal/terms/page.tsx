import type { Metadata } from "next";
import LegalPage from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="4 December 2026"
      sections={[
        { heading: "Our role", body: ["Insuro facilitates credit from licensed lending partners and distributes insurance from licensed insurers. Lenders make credit decisions and disburse loans. Insurers underwrite, issue policies and decide claims."] },
        { heading: "Your account", body: ["You must be 18 or over and give accurate information. You choose an individual or business route at registration and can't change it by editing your profile. Keep your password and one-time codes private."] },
        { heading: "Verification", body: ["Loans, insurance purchases and your virtual account are available only after your verification is approved."] },
        { heading: "Virtual account", body: ["Your dedicated virtual account is a collection channel for repayments and premiums. It doesn't hold balances and isn't a deposit account or wallet. Payments are marked paid only once matched and reconciled with our payment provider."] },
        { heading: "Credit", body: ["Offers come from lenders. You must accept an offer, confirmed with a one-time code, before any disbursement. You can withdraw an application before disbursement."] },
        { heading: "Insurance and claims", body: ["Quotes expire on their validity date. A policy becomes active only when the insurer confirms it. Claims are decided by the insurer alone."] },
        { heading: "Liability and disputes", body: ["[To be drafted with counsel.]"] },
      ]}
    />
  );
}
