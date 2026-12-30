import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/admin/Customers";
import { CUSTOMERS, customerByRef } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return CUSTOMERS.map((c) => ({ id: c.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!customerByRef(id)) notFound();
  return <CustomerDetail id={id} />;
}
