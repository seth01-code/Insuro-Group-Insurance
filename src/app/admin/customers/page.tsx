import { CustomersList } from "@/components/admin/Customers";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export const metadata = { title: "Customers" };

export default function Page() {
  return <CustomersList />;
}
