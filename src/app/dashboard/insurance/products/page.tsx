import type { Metadata } from "next";
import { ProductsView } from "@/components/dashboard/InsuranceViews";

export const metadata: Metadata = { title: "Insurance products" };

export default function ProductsPage() {
  return <ProductsView />;
}
