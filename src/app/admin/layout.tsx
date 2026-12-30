import type { Metadata } from "next";
import StaffShell from "@/components/admin/StaffShell";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Staff portal", template: "%s · Insuro staff" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <StaffShell>{children}</StaffShell>;
}
