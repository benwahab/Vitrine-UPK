import type { Route } from "./+types/actualites";
import { ButtonLink } from "~/components/button";
import { Card } from "~/components/card";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { news } from "~/content/content";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Actualités",
  description: "Les actualités et informations importantes d'Univers PK.",
  path: "/actualites",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function NewsPage() {
  return (
    <>
      <PageHero
        eyebrow="Actualités"
        title="Les nouvelles d'Univers PK"
        description="Cette page accueille les informations importantes de l'entreprise : évolutions de la plateforme, ouvertures et annonces officielles."
      />

      <Section>
        <Container>
          {news.length === 0 ? (
            <Card className="mx-auto max-w-2xl text-center">
              <h2 className="text-lg font-semibold text-ink">
                Aucune actualité publiée pour le moment
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-ink">
                Les actualités sont publiées uniquement lorsqu'une information est confirmée. En
                attendant, vous pouvez découvrir la plateforme ou nous écrire directement.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ButtonLink to="/solutions">Découvrir nos solutions</ButtonLink>
                <ButtonLink to="/contact" variant="secondary">
                  Nous contacter
                </ButtonLink>
              </div>
            </Card>
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">
              {news.map((item) => (
                <li key={item.slug}>
                  <Card>
                    <time className="text-xs text-muted-ink" dateTime={item.date}>
                      {item.date}
                    </time>
                    <h2 className="mt-2 text-lg font-semibold text-ink">{item.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-ink">{item.summary}</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </Section>
    </>
  );
}
