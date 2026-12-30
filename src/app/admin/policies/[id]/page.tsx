import { notFound } from "next/navigation";
import { PolicyDetail } from "@/components/admin/Insurance";
import { ADMIN_POLICIES, adminPolicyById } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return ADMIN_POLICIES.map((x) => ({ id: x.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!adminPolicyById(id)) notFound();
  return <PolicyDetail id={id} />;
}
