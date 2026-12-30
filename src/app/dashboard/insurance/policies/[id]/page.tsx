import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PolicyDetail from "@/components/dashboard/PolicyDetail";
import { POLICIES, policyById } from "@/lib/mock/customer";

export const metadata: Metadata = { title: "Policy" };

export function generateStaticParams() {
  return POLICIES.map((p) => ({ id: p.id }));
}

export default async function PolicyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!policyById(id)) notFound();
  return <PolicyDetail id={id} />;
}
