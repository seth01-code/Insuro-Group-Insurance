import { notFound } from "next/navigation";
import { KycReview } from "@/components/admin/Kyc";
import { KYC_SUBMISSIONS, kycById } from "@/lib/mock/admin";

export function generateStaticParams() {
  return KYC_SUBMISSIONS.map((k) => ({ id: k.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!kycById(id)) notFound();
  return <KycReview id={id} />;
}
