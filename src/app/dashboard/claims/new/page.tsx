import type { Metadata } from "next";
import { Suspense } from "react";
import { ClaimNew } from "@/components/dashboard/ClaimsViews";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "File a claim" };

export default function NewClaimPage() {
  // ClaimNew reads ?policy= from the URL
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
      <ClaimNew />
    </Suspense>
  );
}
