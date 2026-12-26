import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/activites";
import { Badge, Card, CardText, CardTitle } from "~/components/card";
import { Container } from "~/components/container";
import { CtaBand } from "~/components/cta-band";
import { MiniVisual } from "~/components/mini-visual";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { activities } from "~/content/content";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Nos expertises",
  description:
    "Conception numérique, développement de solutions sur mesure, exploitation et accompagnement des produits numériques par Univers PK.",
  path: "/activites",
});

export const meta: Route.MetaFunction = seo.meta;

export default function ActivitiesPage() {
  const tr = useTr();
  const { pages } = usePublicContent();
  const page = publicPage(pages, "activites");
  const text = (key: string, fallback: string) => publicPageText(page, key, tr(fallback));

  const expertiseItems = activities.map((activity, index) => ({
    title: text(`expertise_${index + 1}_title`, activity.title),
    description: text(`expertise_${index + 1}_description`, activity.description),
    highlights: Array.isArray(page?.content[`expertise_${index + 1}_highlights`])
      ? (page.content[`expertise_${index + 1}_highlights`] as unknown[]).filter(
          (highlight): highlight is string => typeof highlight === "string",
        )
      : activity.highlights,
  }));

  return (
    <>
      <PageHero
        eyebrow={text("company_hero_eyebrow", "Nos expertises")}
        title={text(
          "company_hero_title",
          "Les compétences pour faire aboutir vos projets numériques",
        )}
        description={text(
          "company_hero_description",
          "Univers PK intervient de la réflexion initiale à l'exploitation de la solution, en passant par la conception et le développement.",
        )}
      />

      <Section>
        <Container>
          <ul className="stagger grid gap-6 lg:grid-cols-2">
            {expertiseItems.map((activity, index) => (
              <li key={activity.title}>
                <Card className="h-full">
                  <MiniVisual index={index} />
                  <span
                    aria-hidden="true"
                    className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-lg font-bold text-brand-text"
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
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
