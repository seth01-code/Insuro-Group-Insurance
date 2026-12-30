import type { Metadata } from "next";
import { Suspense } from "react";
import { ClaimNew } from "@/components/dashboard/ClaimsViews";

export const metadata: Metadata = { title: "File a claim" };

export default function NewClaimPage() {
  // ClaimNew reads ?policy= from the URL
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
      <ClaimNew />
    </Suspense>
  );
}
