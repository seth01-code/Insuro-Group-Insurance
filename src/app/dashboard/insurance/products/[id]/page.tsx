import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/dashboard/InsuranceViews";
import { PRODUCTS, productById } from "@/lib/mock/catalogue";

export const metadata: Metadata = { title: "Insurance product" };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!productById(id)) notFound();
  return <ProductDetail id={id} />;
}
