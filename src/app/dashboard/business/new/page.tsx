import type { Metadata } from "next";
import BusinessOnboarding from "@/components/dashboard/BusinessOnboarding";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Add a business" };

export default function NewBusinessPage() {
  return <BusinessOnboarding />;
}
