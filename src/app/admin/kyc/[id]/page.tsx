import { notFound } from "next/navigation";
import { KycReview } from "@/components/admin/Kyc";
import { KYC_SUBMISSIONS, kycById } from "@/lib/mock/admin";

// Rendered only once the client knows who is signed in, so it opts out of
// instant-navigation validation (see the instant-unrendered-segment guide).
export const instant = false;

export function generateStaticParams() {
  return KYC_SUBMISSIONS.map((k) => ({ id: k.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!kycById(id)) notFound();
  return <KycReview id={id} />;
}
