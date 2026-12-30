import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QuoteDetail from "@/components/dashboard/QuoteDetail";
import { QUOTE_REQUESTS, quoteRequestById } from "@/lib/mock/customer";

export const metadata: Metadata = { title: "Quotes" };

export function generateStaticParams() {
  return QUOTE_REQUESTS.map((q) => ({ id: q.id }));
}

export default async function QuotesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!quoteRequestById(id)) notFound();
  return <QuoteDetail id={id} />;
}
