import { notFound } from "next/navigation";
import { QuoteDetail } from "@/components/admin/Insurance";
import { ADMIN_QUOTE_REQUESTS, adminQuoteById } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return ADMIN_QUOTE_REQUESTS.map((x) => ({ id: x.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Records created during the demo session only exist in sessionStorage
  if (!adminQuoteById(id) && !id.startsWith("qr-")) notFound();
  return <QuoteDetail id={id} />;
}
