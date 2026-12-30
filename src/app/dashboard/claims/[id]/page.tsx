import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimDetail } from "@/components/dashboard/ClaimsViews";
import { CLAIMS, claimById } from "@/lib/mock/customer";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Claim" };

export function generateStaticParams() {
  return CLAIMS.map((c) => ({ id: c.id }));
}

export default async function ClaimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!claimById(id)) notFound();
  return <ClaimDetail id={id} />;
}
