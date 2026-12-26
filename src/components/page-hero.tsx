import { useTr } from "~/lib/i18n";
import type { ReactNode } from "react";
import { Container } from "~/components/container";
import { WordReveal } from "~/components/word-reveal";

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
  const tr = useTr();
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="ambient-glow pointer-events-none absolute inset-0 -z-20" />
      <div aria-hidden="true" className="grid-veil pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden="true" className="hero-beam pointer-events-none -z-10" />
      <Container className="pb-12 pt-16 text-center sm:pb-16 sm:pt-24">
        <div className="mx-auto max-w-3xl">
          {eyebrow ? <p className="eyebrow-pill hero-in">{tr(eyebrow)}</p> : null}
          <h1 className="display-title mt-6 text-4xl text-ink sm:text-5xl lg:text-6xl">
            <WordReveal text={title} />
          </h1>
          <p className="hero-in mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-ink sm:text-lg">
            {tr(description)}
          </p>
          {actions ? (
            <div className="hero-in mt-9 flex flex-wrap justify-center gap-3">{actions}</div>
          ) : null}
        </div>
        <span aria-hidden="true" className="hero-wire mx-auto mt-10 block" />
      </Container>
    </div>
  );
}
