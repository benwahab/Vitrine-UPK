import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/activites";
import { Link } from "react-router";
import { Badge, Card, CardText, CardTitle } from "~/components/card";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { activities } from "~/content/content";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Nos activités",
  description:
    "Les domaines d'intervention d'Univers PK : plateforme numérique de découverte locale, accompagnement des professionnels et visibilité locale.",
  path: "/activites",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function ActivitiesPage() {
  const { pages, items } = usePublicContent();
  const page = publicPage(pages, "activites");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Nos activités"}
        title={page?.title || "Ce que nous faisons concrètement"}
        description={
          page?.description ||
          "Nos activités s'organisent autour d'une même plateforme : rendre l'offre locale visible, à jour et accessible depuis un téléphone."
        }
      />

      <Section>
        <Container>
          <ul className="grid gap-6">
            {(items.some((item) => item.type === "activity")
              ? items
                  .filter((item) => item.type === "activity")
                  .map((item) => ({
                    title: item.title,
                    description: item.description || item.summary,
                    highlights: Array.isArray(item.content.highlights)
                      ? item.content.highlights.filter(
                          (value): value is string => typeof value === "string",
                        )
                      : [],
                  }))
              : activities
            ).map((activity, index) => (
              <li key={activity.title}>
                <Card className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-lg font-bold text-brand-text"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <CardTitle>{activity.title}</CardTitle>
                    <CardText>{activity.description}</CardText>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {activity.highlights.map((highlight) => (
                        <li key={highlight}>
                          <Badge>{highlight}</Badge>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </li>
            ))}
          </ul>

          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-ink">
            {publicPageText(
              page,
              "footer_note",
              "Pour savoir comment ces activités se traduisent dans le produit, consultez la page",
            )}
            {" "}
            <Link to="/solutions" className="font-semibold text-brand-text hover:underline">
              Nos solutions
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}
