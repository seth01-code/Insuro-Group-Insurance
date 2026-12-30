import { notFound } from "next/navigation";
import { LenderForm } from "@/components/admin/Partners";
import { LENDERS, lenderById } from "@/lib/mock/catalogue";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return LENDERS.map((l) => ({ id: l.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Lenders added during the demo session live in sessionStorage only
  if (!lenderById(id) && !id.startsWith("lnd-")) notFound();
  return <LenderForm id={id} />;
}
