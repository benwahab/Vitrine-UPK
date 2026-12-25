import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/solutions";
import { Badge, Card, CardText, CardTitle } from "~/components/card";
import { ExternalButton } from "~/components/button";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section, SectionHeading } from "~/components/section";
import { solutionModules } from "~/content/content";
import { APP_URL } from "~/content/site";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Nos solutions",
  description:
    "Univers PK conçoit, développe et exploite des applications, plateformes web et solutions numériques sur mesure.",
  path: "/solutions",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function SolutionsPage() {
  const { pages, items } = usePublicContent();
  const page = publicPage(pages, "solutions");
  const text = (key: string, fallback: string) => publicPageText(page, key, fallback);
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || text("hero_eyebrow", "Nos solutions")}
        title={
          page?.title || text("hero_title", "Des solutions numériques conçues pour vos usages")
        }
        description={
          page?.description ||
          text(
            "hero_description",
            "Nous concevons des applications, plateformes web et outils numériques adaptés aux besoins des entreprises, organisations et porteurs de projets.",
          )
        }
        actions={
          <>
            <ExternalButton href={APP_URL} variant="primary">
              {text("hero_cta_label", "Parler de votre projet")}
            </ExternalButton>
          </>
        }
      />

      <Section ariaLabelledBy="modules">
        <Container>
          <SectionHeading
            id="modules"
            eyebrow={text("modules_eyebrow", "Nos domaines d'intervention")}
            title={text("modules_title", "Des outils numériques utiles et évolutifs")}
            description={text(
              "modules_description",
              "Nous réalisons des produits numériques et accompagnons leur évolution, de la conception à l'exploitation.",
            )}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(items.some((item) => item.type === "solution")
              ? items
                  .filter((item) => item.type === "solution")
                  .map((item) => ({
                    title: item.title,
                    description: item.description || item.summary,
                  }))
              : solutionModules
            ).map((module) => (
              <Card key={module.title}>
                <CardTitle>{module.title}</CardTitle>
                <CardText>{module.description}</CardText>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-hairline bg-muted/20" ariaLabelledBy="usage">
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <SectionHeading
              id="usage"
              eyebrow={text("approach_eyebrow", "Notre approche")}
              title={text("approach_title", "Un accompagnement de bout en bout")}
              description={text(
                "approach_description",
                "Nous partons de vos besoins pour concevoir, développer, mettre en service et faire évoluer une solution adaptée.",
              )}
            />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-ink">
              {text(
                "approach_note",
                "Chaque projet est construit autour de ses utilisateurs, de ses contraintes et de ses objectifs concrets.",
              )}
            </p>
          </div>
          <ol className="grid gap-4 text-sm">
            {[
              "Nous échangeons pour comprendre votre besoin et vos objectifs.",
              "Nous définissons ensemble le périmètre et l'expérience attendue.",
              "Nous concevons et développons une solution adaptée.",
              "Nous assurons sa mise en service et pouvons accompagner son évolution.",
            ].map((step, index) => (
              <li
                key={step}
                className="flex gap-3 rounded-xl border border-hairline bg-card p-4"
              >
                <span className="font-bold text-brand-text">{index + 1}.</span>
                <span className="text-ink">{step}</span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section ariaLabelledBy="pros">
        <Container>
          <SectionHeading
            id="pros"
            eyebrow={text("audiences_eyebrow", "À qui s'adressent nos solutions")}
            title={text("audiences_title", "Des solutions adaptées à différents métiers")}
            description={text(
              "audiences_description",
              "Nous travaillons avec les entreprises, les organisations et les porteurs de projets qui souhaitent concrétiser une idée numérique.",
            )}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: text("audience_1_title", "Entreprises"),
                description:
                  text(
                    "audience_1_description",
                    "Des outils numériques pour améliorer les opérations, les services et la relation avec les clients.",
                  ),
              },
              {
                title: text("audience_2_title", "Organisations"),
                description:
                  text(
                    "audience_2_description",
                    "Des plateformes et applications pour structurer les activités, diffuser l'information et faciliter les échanges.",
                  ),
              },
              {
                title: text("audience_3_title", "Porteurs de projets"),
                description:
                  text(
                    "audience_3_description",
                    "Un accompagnement pour transformer une idée en produit numérique concret, exploitable et évolutif.",
                  ),
              },
            ].map((space) => (
              <Card key={space.title}>
                <CardTitle>{space.title}</CardTitle>
                <CardText>{space.description}</CardText>
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <Badge tone="brand">
              {text(
                "audiences_note",
                "Chaque collaboration commence par une compréhension claire de votre besoin.",
              )}
            </Badge>
          </div>
        </Container>
      </Section>
    </>
  );
}
