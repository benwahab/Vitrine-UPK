import type { ReactNode } from "react";

export function Section({
  children,
  className = "",
  as: Tag = "section",
  ariaLabelledBy,
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div";
  ariaLabelledBy?: string;
}) {
  return (
    <Tag className={`py-16 sm:py-20 ${className}`} aria-labelledby={ariaLabelledBy}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-3xl"}>
      {eyebrow ? (
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-text">{eyebrow}</p>
      ) : null}
      <h2 id={id} className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-muted-ink">{description}</p>
      ) : null}
    </div>
  );
}
