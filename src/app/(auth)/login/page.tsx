import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

function FormSkeleton() {
  return (
    <div aria-hidden className="space-y-4">
      <div className="skeleton h-10 w-40 rounded-xl" />
      <div className="skeleton h-12 rounded-2xl" />
      <div className="skeleton h-12 rounded-2xl" />
      <div className="skeleton h-12 rounded-full" />
    </div>
  );
}

export default function LoginPage() {
  // useSearchParams (for ?next=) reads request data, so it streams in behind Suspense
  return (
    <Suspense fallback={<FormSkeleton />}>
      <LoginForm />
    </Suspense>
  );
}
