import type { Metadata } from "next";
import CreditApply from "@/components/dashboard/CreditApply";

export const metadata: Metadata = { title: "Apply for credit" };

export default function CreditApplyPage() {
  return <CreditApply />;
}
