import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Sparkle } from "@/components/site/Visuals";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-page px-5 py-6 sm:px-8">
      <Logo />
      <div className="relative mx-auto my-auto w-full max-w-3xl overflow-hidden rounded-[32px] bg-night px-6 py-16 text-white sm:px-12">
        <Sparkle className="absolute top-8 right-8 h-14 w-14 animate-spin-slow" />
        <p className="display text-[96px] text-brand sm:text-[140px]">404</p>
        <h1 className="display mt-2 text-[32px] sm:text-[44px]">Page not found</h1>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/70">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={buttonClass({ size: "lg" })}>
            Back to home
          </Link>
          <Link href="/dashboard" className={buttonClass({ variant: "light", size: "lg" })}>
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
