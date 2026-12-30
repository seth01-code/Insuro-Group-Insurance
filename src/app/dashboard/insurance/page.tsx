import type { Metadata } from "next";
import { InsuranceView } from "@/components/dashboard/InsuranceViews";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Insurance" };

export default function InsurancePage() {
  return <InsuranceView />;
}
