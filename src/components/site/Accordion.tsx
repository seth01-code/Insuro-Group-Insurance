"use client";

import clsx from "clsx";
import { useId, useState } from "react";
import { Plus } from "lucide-react";

export default function Accordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((it, i) => {
        const on = open === i;
        const id = `${base}-${i}`;
        return (
          <li key={it.q}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={id}
                onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-[14.5px] font-bold text-ink"
              >
                {it.q}
                <span
                  className={clsx(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition",
                    on ? "rotate-45 bg-brand text-white" : "bg-canvas text-ink",
                  )}
                >
                  <Plus size={15} />
                </span>
              </button>
            </h3>
            <div
              id={id}
              aria-hidden={!on}
              className={clsx("grid transition-all duration-300", on ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]")}
            >
              <p className="overflow-hidden pr-12 text-[13.5px] leading-relaxed text-muted">{it.a}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
