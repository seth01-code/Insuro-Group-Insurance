import type { Metadata } from "next";
import BusinessOnboarding from "@/components/dashboard/BusinessOnboarding";

export const metadata: Metadata = { title: "Add a business" };

export default function NewBusinessPage() {
  return <BusinessOnboarding />;
}
