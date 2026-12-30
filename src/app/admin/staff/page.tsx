import { StaffPage } from "@/components/admin/System";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata = { title: "Staff & roles" };

export default function Page() {
  return <StaffPage />;
}
