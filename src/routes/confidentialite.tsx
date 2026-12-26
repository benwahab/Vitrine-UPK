import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage } from "~/lib/public-content";
import type { Route } from "./+types/confidentialite";
import { ContentPending } from "~/components/content-pending";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { contact } from "~/content/site";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Politique de confidentialité",
  description:
    "Données traitées par le formulaire de contact du site vitrine Univers PK : finalité, destinataires, durée de conservation et droits.",
  path: "/confidentialite",
});

export const meta: Route.MetaFunction = seo.meta;

export default function PrivacyPage() {
  const tr = useTr();
  const { pages } = usePublicContent();
  const page = publicPage(pages, "confidentialite");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Confidentialité"}
        title={page?.title || "Politique de confidentialité"}
        description={
          page?.description ||
          "Ce site vitrine collecte le minimum d'informations nécessaires pour répondre aux messages reçus."
        }
      />

      <Section>
        <Container className="max-w-3xl space-y-10">
          <div className="prose-upk text-sm">
            <h2 className="text-lg font-semibold text-ink">{tr("Données collectées")}</h2>
            <p>
              {tr(
                "Le formulaire de contact demande un nom, une adresse e-mail, un sujet et un message. L'organisation est facultative. Aucune autre donnée personnelle n'est demandée.",
              )}
            </p>
            <p>
              {tr(
                "Pour limiter les envois automatisés, l'adresse IP est utilisée sous forme hachée et temporaire. Elle n'est ni affichée, ni conservée au-delà de la fenêtre de limitation.",
              )}
            </p>

            <h2 className="mt-8 text-lg font-semibold text-ink">{tr("Finalité")}</h2>
            <p>
              {tr(
                "Les informations transmises servent uniquement à répondre à votre demande. Elles ne sont ni revendues, ni utilisées pour de la prospection, ni exploitées à d'autres fins.",
              )}
            </p>

            <h2 className="mt-8 text-lg font-semibold text-ink">
              {tr("Contenus du site et messages")}
            </h2>
            <p>
              {tr(
                "Les contenus éditoriaux de la vitrine (pages, traductions, activités, solutions, réalisations et actualités) sont conservés dans une base de données dédiée. Les images associées sont stockées dans un espace de fichiers distinct. L'accès à leur gestion est protégé par un code à usage unique envoyé par e-mail.",
              )}
            </p>
            <p>
              {tr(
                "En revanche, les messages envoyés par le formulaire de contact ne sont pas enregistrés dans cette base : ils sont transmis par e-mail à l'adresse de réception d'Univers PK, puis traités depuis la messagerie habituelle de l'entreprise.",
              )}
            </p>

            <h2 className="mt-8 text-lg font-semibold text-ink">{tr("Prestataires")}</h2>
            <p>
              {tr(
                "L'hébergement du site, la protection anti-robot et l'acheminement des e-mails reposent sur Cloudflare. Ces prestataires traitent les données techniques nécessaires au fonctionnement du service.",
              )}
            </p>

            <h2 className="mt-8 text-lg font-semibold text-ink">{tr("Cookies")}</h2>
            <p>
              {tr(
                "Le site ne dépose aucun cookie publicitaire ni traceur soumis à consentement. Vos choix de langue et de thème clair ou sombre sont mémorisés uniquement dans votre navigateur.",
              )}
            </p>

            <h2 className="mt-8 text-lg font-semibold text-ink">{tr("Vos droits")}</h2>
            <p>
              {tr(
                "Vous pouvez demander l'accès, la rectification ou la suppression des informations que vous avez transmises en écrivant à l'adresse de contact indiquée ci-dessous.",
              )}
            </p>
            {contact.email.value ? (
              <p>
                {tr("Adresse de contact :")}{" "}
                <a
                  className="font-semibold text-brand-text underline"
                  href={`mailto:${contact.email.value}`}
                >
                  {contact.email.value}
                </a>
                .
              </p>
            ) : null}
          </div>

          <ContentPending
            title="Éléments à compléter avant publication"
            items={[
              "Identité du responsable du traitement (raison sociale et adresse)",
              "Durée de conservation applicable dans la boîte e-mail de réception",
              "Coordonnées du référent pour les demandes relatives aux données personnelles",
              "Mention explicite du fournisseur d'acheminement des e-mails retenu",
            ]}
          />
        </Container>
      </Section>
    </>
  );
}
