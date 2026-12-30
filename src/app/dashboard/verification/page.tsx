import type { Metadata } from "next";
import VerificationView from "@/components/dashboard/VerificationView";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Verification" };

export default function VerificationPage() {
  return <VerificationView />;
}
