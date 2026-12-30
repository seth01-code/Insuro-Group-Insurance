import DashboardHome from "@/components/dashboard/DashboardHome";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export default function DashboardPage() {
  return <DashboardHome />;
}
