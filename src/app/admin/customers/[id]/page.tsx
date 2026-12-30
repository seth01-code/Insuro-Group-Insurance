import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/admin/Customers";
import { CUSTOMERS, customerByRef } from "@/lib/mock/admin";

export function generateStaticParams() {
  return CUSTOMERS.map((c) => ({ id: c.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!customerByRef(id)) notFound();
  return <CustomerDetail id={id} />;
}
