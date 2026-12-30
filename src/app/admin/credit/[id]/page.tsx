import { notFound } from "next/navigation";
import { CreditDetail } from "@/components/admin/Credit";
import { ADMIN_APPLICATIONS, adminAppById } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return ADMIN_APPLICATIONS.map((a) => ({ id: a.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!adminAppById(id)) notFound();
  return <CreditDetail id={id} />;
}
