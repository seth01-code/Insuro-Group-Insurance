import type { Metadata } from "next";
import CreditView from "@/components/dashboard/CreditView";

export const metadata: Metadata = { title: "Credit" };

export default function CreditPage() {
  return <CreditView />;
}
