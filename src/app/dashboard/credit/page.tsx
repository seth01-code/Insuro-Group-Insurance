import type { Metadata } from "next";
import CreditView from "@/components/dashboard/CreditView";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Credit" };

export default function CreditPage() {
  return <CreditView />;
}
