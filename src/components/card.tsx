import { useTr } from "~/lib/i18n";
import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bento reveal p-6 ${className}`}>{children}</div>;
}

export function CardTitle({ children }: { children: ReactNode }) {
  const tr = useTr();
  return (
    <h3 className="text-base font-semibold text-ink">
      {typeof children === "string" ? tr(children) : children}
    </h3>
  );
}

export function CardText({ children }: { children: ReactNode }) {
  const tr = useTr();
  return (
    <p className="mt-2 text-sm leading-relaxed text-muted-ink">
      {typeof children === "string" ? tr(children) : children}
    </p>
  );
}

/** Visuel de carte : dégradé chaud, sans image à télécharger. */
export function CardMedia({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bento-media relative flex items-center justify-center overflow-hidden rounded-2xl border border-hairline ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "success";
}) {
  const tr = useTr();
  const tones = {
    neutral: "border-hairline bg-card/60 text-muted-ink",
    brand: "border-brand/30 bg-brand/10 text-brand-text",
    success: "border-success/30 bg-success/10 text-success",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {typeof children === "string" ? tr(children) : children}
    </span>
  );
}
