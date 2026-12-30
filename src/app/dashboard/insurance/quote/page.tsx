import type { Metadata } from "next";
import { Suspense } from "react";
import QuoteForm from "@/components/dashboard/QuoteForm";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Get a quote" };

export default function QuotePage() {
  // QuoteForm reads ?product= and ?renew= from the URL
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-3xl" />}>
      <QuoteForm />
    </Suspense>
  );
}
