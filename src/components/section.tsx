import { useTr } from "~/lib/i18n";
import type { ReactNode } from "react";
import { WordReveal } from "~/components/word-reveal";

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
    <Tag className={`py-20 sm:py-28 ${className}`} aria-labelledby={ariaLabelledBy}>
      {children}
    </Tag>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "center",
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  const tr = useTr();
  return (
    <div className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      {eyebrow ? (
        <p className={`eyebrow-pill reveal ${align === "center" ? "mx-auto" : ""}`}>
          {tr(eyebrow)}
        </p>
      ) : null}
      <h2
        id={id}
        className="mt-5 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]"
      >
        <WordReveal text={title} mode="scroll" />
      </h2>
      {description ? (
        <p
          className={`reveal reveal-d2 mt-5 text-base leading-relaxed text-muted-ink ${
            align === "center" ? "mx-auto max-w-2xl" : ""
          }`}
        >
          {tr(description)}
        </p>
      ) : null}
    </div>
  );
}
