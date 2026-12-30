import type { Metadata } from "next";
import AccountView from "@/components/dashboard/AccountView";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "My account" };

export default function AccountPage() {
  return <AccountView />;
}
