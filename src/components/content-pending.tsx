import { useTr } from "~/lib/i18n";
import type { ReactNode } from "react";

export function ContentPending({ title, items }: { title: string; items: ReactNode[] }) {
  const tr = useTr();
  return (
    <div className="rounded-2xl border border-brand/25 bg-brand/5 p-6">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
        {tr("Information à confirmer")}
      </p>
      <h2 className="mt-2 text-lg font-semibold text-ink">{tr(title)}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-ink">
        {tr(
          "Cette page n'est pas encore publiée : les informations ci-dessous doivent être validées par le propriétaire du site avant toute mise en ligne. Aucune donnée n'est inventée.",
        )}
      </p>
      <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-ink">
        {items.map((item, index) => (
          <li key={index}>{typeof item === "string" ? tr(item) : item}</li>
        ))}
      </ul>
    </div>
  );
}
