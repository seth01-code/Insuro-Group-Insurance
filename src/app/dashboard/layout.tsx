import type { Metadata } from "next";
import CustomerShell from "@/components/dashboard/CustomerShell";

// The dashboard is gated on a client-side session, so navigations into it
// are allowed to wait for the client.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Insuro" },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>;
}
