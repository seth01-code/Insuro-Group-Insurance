import clsx from "clsx";

/** Four-point sparkle in the brand colour */
export function Sparkle({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={clsx("fill-brand", className)} style={style}>
      <path d="M20 0c1.6 10.4 9.6 18.4 20 20-10.4 1.6-18.4 9.6-20 20C18.4 29.6 10.4 21.6 0 20 10.4 18.4 18.4 10.4 20 0Z" />
    </svg>
  );
}

function AccountCard({
  tone,
  holder,
  digits,
  label,
  className,
  style,
}: {
  tone: "orange" | "grey" | "black";
  holder: string;
  digits: string;
  label: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={clsx(
        "absolute aspect-[1.6/1] w-[min(78vw,340px)] rounded-[22px] p-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1",
        tone === "orange" && "bg-brand text-white ring-white/20",
        tone === "grey" && "bg-gradient-to-br from-[#8d8d93] to-[#4c4c52] text-white ring-white/20",
        tone === "black" && "bg-gradient-to-br from-[#1c2f63] to-[#0b1a3d] text-white ring-white/10",
        className,
      )}
      style={style}
    >
      <div className="flex items-start justify-between">
        <span className="font-display text-[26px] leading-none font-extrabold tracking-tight">Insuro</span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase">{label}</span>
      </div>
      <div className="mt-5 flex h-7 w-10 items-center justify-center rounded-md bg-gradient-to-br from-amber-200 to-amber-400/80">
        <span className="h-4 w-6 rounded-sm border border-amber-600/30" />
      </div>
      <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
        <div>
          <p className="font-mono text-[13px] tracking-[0.18em] opacity-90">8024 ••• {digits}</p>
          <p className="mt-1 text-[11px] font-bold tracking-wide uppercase opacity-80">{holder}</p>
        </div>
        <span className="text-[10px] font-bold opacity-70">Ardent MFB</span>
      </div>
    </div>
  );
}

/** Stack of tilted virtual-account cards, drawn in CSS (all details fictional) */
export function CardStack({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("relative h-[300px] w-full sm:h-[360px]", className)}>
      <AccountCard
        tone="black"
        holder="Jide Bankole"
        digits="902"
        label="Business"
        className="top-[42%] left-[8%] animate-float"
        style={{ ["--r" as string]: "-8deg", transform: "rotate(-8deg)", animationDelay: "1.2s" }}
      />
      <AccountCard
        tone="grey"
        holder="Amaka Eze"
        digits="517"
        label="Individual"
        className="top-[22%] left-[2%] animate-float"
        style={{ ["--r" as string]: "-18deg", transform: "rotate(-18deg)", animationDelay: "0.6s" }}
      />
      <AccountCard
        tone="orange"
        holder="Adaeze Okafor"
        digits="365"
        label="Individual"
        className="top-[2%] left-[18%] animate-float"
        style={{ ["--r" as string]: "-26deg", transform: "rotate(-26deg)" }}
      />
    </div>
  );
}

/** Overlapping initials circles, like the "Active users" avatars */
export function AvatarStack({ names, className }: { names: string[]; className?: string }) {
  const colors = ["bg-brand", "bg-[#f3c6a8]", "bg-[#c9e4d6]", "bg-[#d6d3f0]"];
  return (
    <div className={clsx("flex -space-x-2.5", className)}>
      {names.map((n, i) => (
        <span
          key={n}
          className={clsx(
            "flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-extrabold ring-2 ring-night",
            colors[i % colors.length],
            i === 0 ? "text-white" : "text-night",
          )}
        >
          {n
            .split(" ")
            .map((p) => p[0])
            .join("")}
        </span>
      ))}
    </div>
  );
}

/** Section heading with eyebrow, display title and optional side text */
export function SectionHead({
  eyebrow,
  title,
  aside,
  dark,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("grid gap-6 md:grid-cols-2 md:items-end", className)}>
      <div>
        <p className={clsx("eyebrow", dark ? "text-white/50" : "text-muted")}>{eyebrow}</p>
        <h2 className={clsx("display mt-3 text-[34px] sm:text-[46px]", dark ? "text-white" : "text-ink")}>{title}</h2>
      </div>
      {aside && (
        <p className={clsx("max-w-md text-[14px] leading-relaxed md:justify-self-end", dark ? "text-white/60" : "text-muted")}>
          {aside}
        </p>
      )}
    </div>
  );
}

/** Full-width inner-page hero in the same soft-blue sky as the home page */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-[#f5f9ff] via-[#e3edff] to-[#c4d8fb] dark:from-[#070d1f] dark:via-[#0c1a42] dark:to-[#132b63]" />
        <div className="absolute -top-24 left-1/2 h-80 w-[60vw] -translate-x-1/2 rounded-full bg-white/80 blur-[100px] dark:bg-brand/20" />
        <div className="absolute -right-24 -bottom-32 h-80 w-80 rounded-full border-[48px] border-brand/10" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-page/70" />
      </div>
      <div className="mx-auto max-w-7xl px-5 pt-36 pb-16 sm:px-8 sm:pt-44 sm:pb-24">
        <div className="reveal max-w-3xl">
          <p className="eyebrow text-brand">{eyebrow}</p>
          <h1 className="mt-4 font-display text-[40px] leading-[0.98] font-semibold tracking-[-0.04em] text-brand-dark sm:text-[64px] dark:text-white">{title}</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/70">{description}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      </div>
    </section>
  );
}
