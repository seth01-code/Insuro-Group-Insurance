import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/Partners";
import { PRODUCTS, productById } from "@/lib/mock/catalogue";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!productById(id)) notFound();
  return <ProductForm id={id} />;
}
