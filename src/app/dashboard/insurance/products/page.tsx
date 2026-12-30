import type { Metadata } from "next";
import { ProductsView } from "@/components/dashboard/InsuranceViews";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Insurance products" };

export default function ProductsPage() {
  return <ProductsView />;
}
