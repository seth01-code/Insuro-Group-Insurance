import type { Metadata } from "next";
import StaffLoginForm from "@/components/auth/StaffLoginForm";

export const metadata: Metadata = { title: "Staff sign-in" };

export default function StaffLoginPage() {
  return <StaffLoginForm />;
}
