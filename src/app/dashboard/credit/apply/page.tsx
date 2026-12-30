import type { Metadata } from "next";
import CreditApply from "@/components/dashboard/CreditApply";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Apply for credit" };

export default function CreditApplyPage() {
  return <CreditApply />;
}
