import type { Metadata } from "next";
import NotificationsView from "@/components/dashboard/NotificationsView";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <NotificationsView />;
}
