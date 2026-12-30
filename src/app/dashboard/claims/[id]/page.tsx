import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClaimDetail } from "@/components/dashboard/ClaimsViews";
import { CLAIMS, claimById } from "@/lib/mock/customer";

export const metadata: Metadata = { title: "Claim" };

export function generateStaticParams() {
  return CLAIMS.map((c) => ({ id: c.id }));
}

export default async function ClaimPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!claimById(id)) notFound();
  return <ClaimDetail id={id} />;
}
