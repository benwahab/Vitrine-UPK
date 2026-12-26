import { useTr } from "~/lib/i18n";
import { Link } from "~/components/link";
import { Container } from "~/components/container";
import { Section } from "~/components/section";
import { WordReveal } from "~/components/word-reveal";

export function CtaBand({
  eyebrow = "Parlons de votre projet",
  title = "Vous avez un projet numérique ou souhaitez collaborer avec nous ?",
  description = "Que vous souhaitiez faire développer une solution, en savoir plus sur l'entreprise ou étudier un partenariat, notre équipe est à votre écoute.",
  primary = "Écrire à Univers PK",
  secondary = "En savoir plus",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  primary?: string;
  secondary?: string;
}) {
  const tr = useTr();
  return (
    <Section>
      <Container>
        <div className="cta-sunrise reveal px-6 pb-28 pt-14 text-center sm:px-12 sm:pb-36 sm:pt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            {tr(eyebrow)}
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            <WordReveal text={title} mode="scroll" />
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">
            {tr(description)}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0b0b0c] transition-opacity hover:opacity-90"
            >
              {tr(primary)}
            </Link>
            <Link
              to="/a-propos"
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              {tr(secondary)}
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
