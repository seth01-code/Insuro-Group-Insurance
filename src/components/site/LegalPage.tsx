import { AlertTriangle } from "lucide-react";

export default function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { heading: string; body: string[] }[];
}) {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-32 sm:px-8 sm:pt-36">
      <p className="eyebrow text-muted">Legal</p>
      <h1 className="display mt-3 text-[40px] text-ink sm:text-[56px]">{title}</h1>
      <p className="mt-3 text-[12.5px] text-muted">Last updated {updated}</p>
      <div role="note" className="mt-8 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[12.5px] leading-relaxed text-amber-700">
        <AlertTriangle size={18} className="shrink-0" />
        <p>
          <strong>Draft placeholder.</strong> This outline shows the structure only. The final wording
          needs legal sign-off before launch, including Insuro&apos;s credit and brokerage position
          and the consent wording versions.
        </p>
      </div>
      <ol className="mt-10 space-y-10">
        {sections.map((s, i) => (
          <li key={s.heading}>
            <h2 className="flex gap-3 font-display text-[20px] font-bold tracking-tight text-ink">
              <span className="text-brand">{String(i + 1).padStart(2, "0")}</span>
              {s.heading}
            </h2>
            <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
