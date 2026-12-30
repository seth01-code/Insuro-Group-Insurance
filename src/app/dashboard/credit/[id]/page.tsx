import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ApplicationDetail from "@/components/dashboard/ApplicationDetail";
import { APPLICATIONS, applicationById } from "@/lib/mock/customer";

export const metadata: Metadata = { title: "Credit application" };

export function generateStaticParams() {
  return APPLICATIONS.map((a) => ({ id: a.id }));
}

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!applicationById(id)) notFound();
  return <ApplicationDetail id={id} />;
}
