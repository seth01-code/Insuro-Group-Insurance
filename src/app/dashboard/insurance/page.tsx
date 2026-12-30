import type { Metadata } from "next";
import { InsuranceView } from "@/components/dashboard/InsuranceViews";

export const metadata: Metadata = { title: "Insurance" };

export default function InsurancePage() {
  return <InsuranceView />;
}
