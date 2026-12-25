import type { ReactNode } from "react";
import { Container } from "~/components/container";

export function PageHero({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="ambient-glow pointer-events-none absolute inset-0 -z-20" />
      <div aria-hidden="true" className="grid-veil pointer-events-none absolute inset-0 -z-10" />
      <Container className="pb-10 pt-14 sm:pb-14 sm:pt-20">
        <div className="max-w-3xl">
          {eyebrow ? <p className="eyebrow-pill">{eyebrow}</p> : null}
          <h1 className="display-title mt-6 text-4xl text-ink sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-ink sm:text-lg">
            {description}
          </p>
          {actions ? <div className="mt-9 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
      </Container>
    </div>
  );
}
