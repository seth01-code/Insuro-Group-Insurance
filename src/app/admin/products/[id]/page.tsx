import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/Partners";
import { PRODUCTS, productById } from "@/lib/mock/catalogue";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!productById(id)) notFound();
  return <ProductForm id={id} />;
}
