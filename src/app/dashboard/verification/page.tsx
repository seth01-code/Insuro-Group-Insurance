import type { Metadata } from "next";
import VerificationView from "@/components/dashboard/VerificationView";

export const metadata: Metadata = { title: "Verification" };

export default function VerificationPage() {
  return <VerificationView />;
}
