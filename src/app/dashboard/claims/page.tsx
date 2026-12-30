import type { Metadata } from "next";
import { ClaimsView } from "@/components/dashboard/ClaimsViews";

export const metadata: Metadata = { title: "Claims" };

export default function ClaimsPage() {
  return <ClaimsView />;
}
