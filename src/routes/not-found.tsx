import { useTr } from "~/lib/i18n";
import type { Route } from "./+types/not-found";
import { ButtonLink } from "~/components/button";
import { Container } from "~/components/container";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Page introuvable",
  description: "La page demandée n'existe pas ou a été déplacée.",
  path: "/404",
  noindex: true,
});

export const meta: Route.MetaFunction = seo.meta;

export default function NotFoundPage() {
  const tr = useTr();
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="ambient-glow pointer-events-none absolute inset-0 -z-20" />
      <div aria-hidden="true" className="grid-veil pointer-events-none absolute inset-0 -z-10" />
      <Container className="py-24 text-center sm:py-32">
        <p className="eyebrow-pill mx-auto">{tr("Erreur 404")}</p>
        <h1 className="mt-4 text-3xl font-bold text-ink sm:text-4xl">{tr("Page introuvable")}</h1>
        <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted-ink">
          {tr(
            "La page demandée n'existe pas ou a été déplacée. Vous pouvez revenir à l'accueil ou nous écrire directement.",
          )}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">{tr("Revenir à l'accueil")}</ButtonLink>
          <ButtonLink to="/contact" variant="secondary">
            {tr("Nous contacter")}
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
