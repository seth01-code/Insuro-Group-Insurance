import Link from "next/link";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { CardStack } from "./Visuals";

/*
  Full-width hero. A soft blue sky drawn in CSS (no photo asset), a two-tone
  headline in the middle, the virtual-account card stack as the focal object,
  and a bottom row with the pitch on the left and a "how it works" card on
  the right, after the reference layout.
*/
export default function HomeHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden lg:h-[100svh] lg:min-h-[760px]">
      <Sky />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 pt-28 text-center sm:px-8 sm:pt-32 lg:pt-36">
        <h1 className="reveal mx-auto max-w-6xl font-display text-[44px] leading-[0.98] font-semibold tracking-[-0.045em] text-balance sm:text-[64px] lg:text-[84px]">
          <span className="text-brand-dark dark:text-white">Credit and cover</span>{" "}
          <span className="text-[#4f7fe0] dark:text-brand-light">in one verified account</span>
        </h1>
        <p
          className="reveal mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ink/70 sm:text-[17px]"
          style={{ animationDelay: "120ms" }}
        >
          Register once, get verified and pay loan repayments and insurance premiums into your own
          dedicated account.
        </p>
      </div>

      <div className="relative mx-auto mt-12 w-[min(80vw,330px)] sm:mt-16 sm:w-[360px] lg:mt-14">
        <CardStack className="h-[220px] origin-top scale-[0.78] sm:h-[240px] sm:scale-[0.8] lg:h-[200px] lg:scale-[0.72]" />
      </div>

      <div className="relative mx-auto mt-auto grid w-full max-w-[1440px] gap-8 px-5 pt-6 pb-8 sm:px-8 sm:pb-10 md:grid-cols-[1fr_auto] md:items-end lg:absolute lg:inset-x-0 lg:bottom-0">
        <div className="max-w-sm">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
            <ShieldCheck size={17} className="text-brand" /> Insuro Account
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-ink/70">
            One login for individuals and businesses. Licensed lenders and insurers decide; we keep
            every application, payment and claim in one place.
          </p>
          <div className="mt-6 flex items-center gap-5">
            <Link
              href="/register"
              className="rounded-full bg-white px-5 py-3 text-[14px] font-semibold text-ink shadow-[0_10px_30px_-12px_rgba(15,58,140,0.45)] ring-1 ring-black/5 transition hover:bg-white/90 dark:bg-white dark:text-[#1b1f23]"
            >
              Get started
            </Link>
            <Link
              href="#features"
              className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink"
            >
              Learn more
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <Link href="#features" className="group hidden w-64 justify-self-end md:block">
          <span className="block rounded-[28px] bg-white/35 p-2.5 shadow-[0_24px_60px_-24px_rgba(15,58,140,0.6)] ring-1 ring-white/60 backdrop-blur-xl dark:bg-white/10 dark:ring-white/15">
            <span className="relative block h-36 overflow-hidden rounded-[20px] bg-gradient-to-br from-[#cfe0ff] via-[#a9c5fb] to-[#6f9bf5]">
              <span className="absolute top-5 left-6 h-20 w-32 -rotate-12 rounded-xl bg-brand shadow-lg ring-1 ring-white/30">
                <span className="absolute top-2.5 left-3 text-[11px] font-bold text-white">Insuro</span>
                <span className="absolute bottom-2.5 left-3 font-mono text-[8px] tracking-widest text-white/80">
                  8024 ••• 365
                </span>
              </span>
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/40 text-white ring-1 ring-white/70 backdrop-blur-md transition group-hover:scale-105">
                  <Play size={16} className="translate-x-px fill-white" />
                </span>
              </span>
            </span>
          </span>
          <span className="mt-3 flex items-center gap-2 px-2 text-[13px] font-medium text-ink">
            <Play size={10} className="fill-current" /> How it works
            <span className="text-ink/55">4 steps</span>
          </span>
        </Link>
      </div>
    </section>
  );
}

/** Layered gradient sky with soft clouds and blue ridges on each side */
function Sky() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-gradient-to-b from-[#f5f9ff] via-[#dce9ff] to-[#a7c4f6] dark:from-[#070d1f] dark:via-[#0c1a42] dark:to-[#173375]" />
      {/* sun glow */}
      <div className="absolute top-[18%] left-1/2 h-[60vh] w-[70vw] -translate-x-1/2 rounded-full bg-white/80 blur-[110px] dark:bg-brand/25" />
      {/* distant ridges */}
      <svg
        viewBox="0 0 1440 600"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[62%] w-full"
      >
        <path
          d="M0 260 C120 180 220 120 320 170 C420 220 470 420 580 600 L0 600Z"
          className="fill-[#7ea4ec]/60 dark:fill-[#1d3c84]/70"
        />
        <path
          d="M1440 220 C1330 140 1230 110 1140 160 C1040 215 980 420 870 600 L1440 600Z"
          className="fill-[#7ea4ec]/60 dark:fill-[#1d3c84]/70"
        />
        <path
          d="M0 360 C90 300 170 260 250 300 C330 340 360 450 420 600 L0 600Z"
          className="fill-[#8fb0ef]/55 dark:fill-[#143070]"
        />
        <path
          d="M1440 330 C1350 280 1270 250 1190 290 C1110 330 1080 450 1020 600 L1440 600Z"
          className="fill-[#8fb0ef]/55 dark:fill-[#143070]"
        />
      </svg>
      {/* low clouds */}
      <div className="absolute -bottom-16 left-[18%] h-40 w-[36vw] rounded-full bg-white/80 blur-3xl dark:bg-white/10" />
      <div className="absolute -bottom-10 right-[16%] h-36 w-[30vw] rounded-full bg-white/70 blur-3xl dark:bg-white/10" />
      <div className="absolute bottom-[22%] left-1/2 h-24 w-[44vw] -translate-x-1/2 rounded-full bg-white/50 blur-3xl dark:bg-white/5" />
      {/* fade into the page below */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-page/60" />
    </div>
  );
}
