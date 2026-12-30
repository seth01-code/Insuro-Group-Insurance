import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PolicyDetail from "@/components/dashboard/PolicyDetail";
import { POLICIES, policyById } from "@/lib/mock/customer";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Policy" };

export function generateStaticParams() {
  return POLICIES.map((p) => ({ id: p.id }));
}

export default async function PolicyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!policyById(id)) notFound();
  return <PolicyDetail id={id} />;
}
