import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/a-propos";
import { ButtonLink } from "~/components/button";
import { Card, CardText, CardTitle } from "~/components/card";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section, SectionHeading } from "~/components/section";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "À propos",
  description:
    "Univers PK développe UPK, une plateforme numérique qui rend les commerces, les produits, les professionnels et les services plus faciles à trouver.",
  path: "/a-propos",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

const commitments = [
  {
    title: "Des données utiles, pas décoratives",
    description:
      "Une fiche n'a de valeur que si elle aide à se déplacer ou à contacter un établissement. L'application distingue les informations vérifiées et les propositions en attente de modération.",
  },
  {
    title: "Pensé pour les connexions limitées",
    description:
      "L'application est installable et reste utilisable hors ligne pour les pages déjà consultées. Les interfaces privilégient la lisibilité et la rapidité sur téléphone.",
  },
  {
    title: "Trois langues, un même service",
    description:
      "Français, anglais et arabe, avec une mise en page adaptée à la lecture de droite à gauche. L'objectif est de ne pas exclure une partie des utilisateurs.",
  },
];

export default function AboutPage() {
  const { pages } = usePublicContent();
  const page = publicPage(pages, "a-propos");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "À propos"}
        title={
          page?.title || "Rapprocher les personnes des services qui les entourent"
        }
        description={
          page?.description ||
          "Univers PK conçoit et exploite une plateforme numérique de découverte locale. Notre travail consiste à rendre l'offre de proximité lisible, accessible et à jour."
        }
      />

      <Section ariaLabelledBy="mission">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="mission"
              align="left"
              eyebrow={publicPageText(page, "mission_eyebrow", "Mission")}
              title={publicPageText(
                page,
                "mission_title",
                "Rendre le local facile à trouver",
              )}
              description={publicPageText(
                page,
                "mission_intro",
                "UPK aide à trouver les bonnes adresses et à entrer directement en contact avec les établissements concernés.",
              )}
            />
            <div className="prose-upk mt-6 max-w-xl text-sm">
              <p>
                Que vous cherchiez une pharmacie, un restaurant, un garage, un professionnel, un
                produit ou un service, la plateforme rassemble ces informations dans un espace
                unique.
              </p>
              <p>
                Notre mission est de rapprocher les consommateurs des commerçants et des
                prestataires, en leur offrant un espace simple pour rechercher, découvrir et faire
                connaître leurs activités.
              </p>
            </div>
          </div>

          <div>
            <SectionHeading
              id="vision"
              align="left"
              eyebrow={publicPageText(page, "vision_eyebrow", "Vision")}
              title={publicPageText(
                page,
                "vision_title",
                "Un point de départ, pas une limite",
              )}
              description={publicPageText(
                page,
                "vision_intro",
                "UPK contribue à la visibilité des entreprises et accompagne la transformation numérique du commerce et des services.",
              )}
            />
            <div className="prose-upk mt-6 max-w-xl text-sm">
              <p>
                Le déploiement commence au Niger, avec l'ambition d'ouvrir la plateforme à d'autres
                marchés lorsque les conditions locales le permettent.
              </p>
              <p>
                Cette progression se fait par étapes : consolider la qualité des données, élargir la
                couverture, puis adapter le service à de nouveaux territoires.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="border-y border-hairline bg-muted/20" ariaLabelledBy="approche">
        <Container>
          <SectionHeading
            id="approche"
            eyebrow={publicPageText(page, "approach_eyebrow", "Notre approche")}
            title={publicPageText(page, "approach_title", "Trois principes qui guident le produit")}
            description="Ces engagements sont appliqués dans l'application UPK et se retrouvent dans la façon dont
              nous présentons l'entreprise."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {commitments.map((item) => (
              <Card key={item.title}>
                <CardTitle>{item.title}</CardTitle>
                <CardText>{item.description}</CardText>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="flex flex-col items-start gap-6 rounded-3xl border border-hairline bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              {publicPageText(page, "cta_title", "Découvrir la plateforme")}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-ink">
              {publicPageText(
                page,
                "cta_description",
                "Les modules disponibles sont détaillés dans la page Nos solutions.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/solutions">Nos solutions</ButtonLink>
            <ButtonLink to="/contact" variant="secondary">
              Nous contacter
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
