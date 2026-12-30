"use client";

import clsx from "clsx";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { INSURANCE_LINES, isLineLive, lineAvailability, type InsuranceLine } from "@/lib/insurance-lines";

const AUTOPLAY_MS = 3500;
const RESUME_AFTER_TOUCH_MS = 3000;

/*
  The "What are you looking for?" carousel from the original site, restyled.
  Every insurance line is shown. Lines with a configured product link to their
  cover; the rest are marked "Coming soon" and aren't clickable.
*/
export default function InsuranceLines({
  title = (
    <>
      What are you
      <br />
      <span className="text-brand">looking for?</span>
    </>
  ),
  description = "Pick a category to see cover from our licensed insurer partners. More categories go live as insurers join.",
  liveHref = "/insurance#{line}",
}: {
  title?: React.ReactNode;
  description?: string;
  /** Where a live line's card goes; {line} is replaced with the line key */
  liveHref?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [active, setActive] = useState(0);

  // Live lines first, so what customers can buy right now leads the carousel
  const lines = [...INSURANCE_LINES].sort((a, b) => Number(isLineLive(b.key)) - Number(isLineLive(a.key)));

  /** Distance from one card's left edge to the next (card width + gap) */
  const getStep = useCallback(() => {
    const track = trackRef.current;
    const first = track?.children[0] as HTMLElement | undefined;
    const second = track?.children[1] as HTMLElement | undefined;
    if (!first) return 300;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  }, []);

  const atEnd = useCallback(() => {
    const t = trackRef.current;
    return !!t && t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
  }, []);

  const goNext = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    if (atEnd()) t.scrollTo({ left: 0, behavior: "smooth" });
    else t.scrollBy({ left: getStep(), behavior: "smooth" });
  }, [atEnd, getStep]);

  const goPrev = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    if (t.scrollLeft <= 4) t.scrollTo({ left: t.scrollWidth, behavior: "smooth" });
    else t.scrollBy({ left: -getStep(), behavior: "smooth" });
  }, [getStep]);

  function goTo(i: number) {
    trackRef.current?.scrollTo({ left: i * getStep(), behavior: "smooth" });
  }

  // Keep the dots in step with wherever the track is scrolled
  function handleScroll() {
    const t = trackRef.current;
    if (!t) return;
    const idx = atEnd() ? lines.length - 1 : Math.round(t.scrollLeft / getStep());
    setActive(Math.min(lines.length - 1, Math.max(0, idx)));
  }

  // Autoplay, skipped for people who prefer reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!pausedRef.current) goNext();
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [goNext]);

  useEffect(
    () => () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    },
    [],
  );

  function pause() {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    pausedRef.current = true;
  }

  function resume(delay = 0) {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    if (delay === 0) {
      pausedRef.current = false;
      return;
    }
    resumeTimer.current = setTimeout(() => {
      pausedRef.current = false;
    }, delay);
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[18rem_1fr]">
      <div>
        <h2 className="font-display text-[34px] leading-[1.05] font-bold tracking-tight text-ink sm:text-[42px]">{title}</h2>
        <p className="mt-4 text-[13.5px] leading-relaxed text-muted">{description}</p>
        <div className="mt-8 flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous category"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-brand hover:text-brand"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next category"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <div
        className="min-w-0"
        onMouseEnter={pause}
        onMouseLeave={() => resume()}
        onFocus={pause}
        onBlur={() => resume()}
        onTouchStart={pause}
        onTouchEnd={() => resume(RESUME_AFTER_TOUCH_MS)}
      >
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pt-2 pb-8 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
        >
          {lines.map((line, i) => (
            <LineCard key={line.key} line={line} index={i} href={liveHref.replace("{line}", line.key)} />
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lines.map((l, i) => (
            <button
              key={l.key}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to ${l.title}`}
              aria-current={active === i}
              className={clsx(
                "h-2 rounded-full transition-all duration-300",
                active === i ? "w-8 bg-brand" : "w-2 bg-brand/25 hover:bg-brand/50",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function LineCard({ line, index, href }: { line: InsuranceLine; index: number; href: string }) {
  const live = isLineLive(line.key);
  const { Icon } = line;
  const body = (
    <>
      <div
        className={clsx("relative h-52 bg-cover bg-center", !live && "grayscale-[0.55]")}
        style={{ backgroundImage: line.image ? `url(${line.image}), ${line.gradient}` : line.gradient }}
      >
        <span className="absolute top-3 left-4 text-[13px] font-semibold text-white/90">
          {String(index + 1).padStart(2, "0")}
        </span>
        {!line.image && <Icon size={56} strokeWidth={1.25} className="absolute inset-0 m-auto text-white/75" />}
        <span
          className={clsx(
            "absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
            live ? "bg-white text-brand" : "bg-night/80 text-white backdrop-blur",
          )}
        >
          {live ? (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Available now
            </>
          ) : (
            <>
              <Clock size={11} /> Coming soon
            </>
          )}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-bold text-ink">{line.title}</h3>
          {live && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
              <ArrowUpRight size={15} />
            </span>
          )}
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{line.description}</p>
        <span
          className={clsx(
            "mt-4 inline-block rounded-full px-3 py-1 text-[11px] font-semibold",
            live ? "bg-brand-soft text-brand" : "bg-canvas text-muted",
          )}
        >
          {lineAvailability(line.key)}
        </span>
      </div>
    </>
  );

  const cls =
    "group w-[18rem] shrink-0 snap-start overflow-hidden rounded-3xl bg-surface ring-1 ring-line shadow-[0_10px_40px_-18px_rgba(15,58,140,0.35)] sm:w-[20rem]";

  return live ? (
    <Link href={href} className={clsx(cls, "transition hover:-translate-y-1")}>
      {body}
    </Link>
  ) : (
    <div aria-label={`${line.title}, coming soon`} className={cls}>
      {body}
    </div>
  );
}
