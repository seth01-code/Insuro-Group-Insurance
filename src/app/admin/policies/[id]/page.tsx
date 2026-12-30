import { notFound } from "next/navigation";
import { PolicyDetail } from "@/components/admin/Insurance";
import { ADMIN_POLICIES, adminPolicyById } from "@/lib/mock/admin";

export function generateStaticParams() {
  return ADMIN_POLICIES.map((x) => ({ id: x.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!adminPolicyById(id)) notFound();
  return <PolicyDetail id={id} />;
}
