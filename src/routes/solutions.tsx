import { usePublicContent, publicPage } from "~/lib/public-content";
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
    "UPK : recherche géolocalisée, fiches d'établissements, catalogues produits, espaces professionnels, assistant vocal et application installable.",
  path: "/solutions",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function SolutionsPage() {
  const { pages, items } = usePublicContent();
  const page = publicPage(pages, "solutions");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Nos solutions"}
        title={page?.title || "UPK, la plateforme de découverte locale"}
        description={
          page?.description ||
          "Une application web installable qui rassemble les commerces, les produits, les professionnels et les services, avec une recherche classée par distance."
        }
        actions={
          <>
            <ExternalButton href={APP_URL} variant="primary">
              Ouvrir l'application UPK
            </ExternalButton>
          </>
        }
      />

      <Section ariaLabelledBy="modules">
        <Container>
          <SectionHeading
            id="modules"
            eyebrow="Fonctionnalités disponibles"
            title="Ce que la plateforme permet aujourd'hui"
            description="Cette liste décrit les fonctions accessibles dans l'application en production. Elle n'annonce aucune fonctionnalité en préparation."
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
              eyebrow="Comment ça marche"
              title="Une recherche à partir de votre position"
              description="La recherche publique de l'application s'appuie sur la position transmise par votre navigateur, après votre autorisation. Les résultats sont alors classés par distance et limités au pays où vous vous trouvez."
            />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-ink">
              Cette règle est volontaire : elle garantit que les lieux proposés sont réellement
              proches et pertinents. Aucun résultat n'est affiché sans position autorisée.
            </p>
          </div>
          <ol className="grid gap-4 text-sm">
            {[
              "Vous ouvrez l'application et autorisez la géolocalisation.",
              "Vous cherchez un lieu, un produit ou un service.",
              "Les établissements les plus proches s'affichent, avec leurs informations.",
              "Vous contactez l'établissement ou calculez votre itinéraire.",
            ].map((step, index) => (
              <li key={step} className="flex gap-3 rounded-xl border border-hairline bg-card p-4">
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
            eyebrow="Professionnels"
            title="Un espace pour chaque type d'activité"
            description="Les professionnels disposent d'un espace adapté à leur activité pour présenter leur établissement et tenir leurs informations à jour."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Commerce",
                description:
                  "Pharmacies, alimentations, boutiques et supermarchés : profil, catalogue, prix en FCFA, disponibilité et stock.",
              },
              {
                title: "Hébergement",
                description:
                  "Hôtels, auberges et résidences meublées : présentation, photos, équipements, horaires d'accueil et itinéraire.",
              },
              {
                title: "Automobile et mécanique",
                description:
                  "Garages, mécaniciens, électriciens auto, pneus et carrosserie : services proposés, horaires et coordonnées.",
              },
            ].map((space) => (
              <Card key={space.title}>
                <CardTitle>{space.title}</CardTitle>
                <CardText>{space.description}</CardText>
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <Badge tone="brand">Les réservations et les paiements ne sont pas gérés dans UPK</Badge>
          </div>
        </Container>
      </Section>
    </>
  );
}
