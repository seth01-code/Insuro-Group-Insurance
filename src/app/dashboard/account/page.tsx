import type { Metadata } from "next";
import AccountView from "@/components/dashboard/AccountView";

export const metadata: Metadata = { title: "My account" };

export default function AccountPage() {
  return <AccountView />;
}
