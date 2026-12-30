import { notFound } from "next/navigation";
import { ClaimDetail } from "@/components/admin/Claims";
import { ADMIN_CLAIMS, adminClaimById } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return ADMIN_CLAIMS.map((x) => ({ id: x.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!adminClaimById(id)) notFound();
  return <ClaimDetail id={id} />;
}
