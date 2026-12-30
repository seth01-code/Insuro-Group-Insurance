import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import insuro from "@/assets/insuro.png";

/*
  The original Insuro Africa logo (src/assets/insuro.png, 724×345).
  The PNG has wide empty margins, so it is cropped in CSS to the artwork's
  bounding box (x 100–650, y 65–260 → 550×195, aspect ≈ 2.82).
*/
const CROP = { x: 100, y: 65, w: 550, h: 195 };
const IMG = { w: 724, h: 345 };

function LogoImage({ height = 34 }: { height?: number }) {
  const width = Math.round((height * CROP.w) / CROP.h);
  return (
    <span
      className="relative block shrink-0 overflow-hidden"
      style={{ width, height }}
    >
      <Image
        src={insuro}
        alt="Insuro Africa"
        priority
        sizes={`${Math.round((width * IMG.w) / CROP.w)}px`}
        className="absolute max-w-none"
        style={{
          width: `${(IMG.w / CROP.w) * 100}%`,
          height: "auto",
          left: `${(-CROP.x / CROP.w) * 100}%`,
          top: `${(-CROP.y / CROP.h) * 100}%`,
        }}
      />
    </span>
  );
}

export function Logo({
  href = "/",
  tone = "auto",
  className,
  suffix,
  height = 34,
}: {
  href?: string | null;
  /** "light" puts the logo on a white chip so it reads on dark panels */
  tone?: "auto" | "light";
  className?: string;
  /** Small label after the logo, e.g. "Staff" */
  suffix?: string;
  height?: number;
}) {
  const inner = (
    <span className={clsx("inline-flex items-center gap-2", className)}>
      <span
        className={clsx(
          "inline-flex",
          // The logo is blue on transparent; dark mode and dark panels get a white chip
          tone === "light"
            ? "rounded-xl bg-white px-2.5 py-1.5"
            : "dark:rounded-xl dark:bg-white dark:px-2.5 dark:py-1.5",
        )}
      >
        <LogoImage height={height} />
      </span>
      {suffix && (
        <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
          {suffix}
        </span>
      )}
    </span>
  );
  if (!href) return inner;
  return (
    <Link href={href} aria-label="Insuro Africa home" className="inline-flex">
      {inner}
    </Link>
  );
}
