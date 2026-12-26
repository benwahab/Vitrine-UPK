import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage } from "~/lib/public-content";
import type { Route } from "./+types/mentions-legales";
import { ContentPending } from "~/components/content-pending";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Mentions légales",
  description: "Mentions légales du site vitrine Univers PK.",
  path: "/mentions-legales",
  noindex: true,
});

export const meta: Route.MetaFunction = seo.meta;

export default function LegalNoticePage() {
  const tr = useTr();
  const { pages } = usePublicContent();
  const page = publicPage(pages, "mentions-legales");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Informations légales"}
        title={page?.title || "Mentions légales"}
        description={
          page?.description ||
          "Les mentions légales identifient l'éditeur du site, son hébergeur et les conditions d'utilisation."
        }
      />

      <Section>
        <Container className="max-w-3xl space-y-6">
          <ContentPending
            title="Éditeur du site"
            items={[
              "Raison sociale, forme juridique et capital",
              "Numéro d'immatriculation (RCCM / NIF)",
              "Adresse du siège",
              "Représentant légal et directeur de la publication",
              "Adresse e-mail de contact officielle",
            ]}
          />
          <ContentPending
            title="Hébergement"
            items={[
              "Hébergeur : Cloudflare, Inc. (à confirmer dans la version publiée)",
              "Adresse et coordonnées de l'hébergeur",
            ]}
          />
          <p className="text-sm leading-relaxed text-muted-ink">
            {tr("Cette page est volontairement exclue de l'indexation des moteurs de recherche (")}
            <code>noindex</code>
            {tr(") tant que son contenu n'est pas validé.")}
          </p>
        </Container>
      </Section>
    </>
  );
}
