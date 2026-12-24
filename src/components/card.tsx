import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-line bg-card p-6 shadow-subtle transition-colors hover:border-brand/30 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-base font-semibold text-ink">{children}</h3>;
}

export function CardText({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm leading-relaxed text-muted-ink">{children}</p>;
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "success";
}) {
  const tones = {
    neutral: "border-line bg-muted text-muted-ink",
    brand: "border-brand/25 bg-brand/5 text-brand-text",
    success: "border-success/30 bg-success/10 text-success",
  } as const;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
