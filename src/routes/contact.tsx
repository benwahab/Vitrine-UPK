import { usePublicContent, publicPage } from "~/lib/public-content";
import type { Route } from "./+types/contact";
import { ContactForm } from "~/components/contact-form";
import { Card } from "~/components/card";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { APP_URL, contact } from "~/content/site";
import { pageSeo } from "~/lib/seo";
import { publicPageText } from "~/lib/public-content";

const seo = pageSeo({
  title: "Contact",
  description:
    "Écrivez directement à l'équipe Univers PK : demande d'information, suggestion, correction ou proposition de partenariat.",
  path: "/contact",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function ContactPage() {
  const { pages } = usePublicContent();
  const page = publicPage(pages, "contact");
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Contact"}
        title={page?.title || "Écrire à Univers PK"}
        description={
          page?.description ||
          "Une question, une suggestion, une correction ou un partenariat ? Le formulaire transmet votre message directement à l'équipe."
        }
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
          <Card>
            <ContactForm />
          </Card>

          <div className="space-y-5">
            <Card>
              <h2 className="text-base font-semibold text-ink">{publicPageText(page, "detailsTitle", "Coordonnées")}</h2>
              <dl className="mt-4 space-y-4 text-sm">
                {contact.email.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      E-mail
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${contact.email.value}`}
                        className="font-medium text-brand-text hover:underline"
                      >
                        {contact.email.value}
                      </a>
                    </dd>
                  </div>
                ) : null}
                {contact.phone.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      Téléphone
                    </dt>
                    <dd className="mt-1 text-ink">{contact.phone.value}</dd>
                  </div>
                ) : null}
                {contact.whatsapp.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      WhatsApp
                    </dt>
                    <dd className="mt-1 text-ink">{contact.whatsapp.value}</dd>
                  </div>
                ) : null}
                {contact.address.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      Adresse
                    </dt>
                    <dd className="mt-1 text-ink">{contact.address.value}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-muted-ink">
                Le téléphone, WhatsApp et l'adresse postale seront affichés dès qu'ils seront
                confirmés.
              </p>
            </Card>

            <Card>
              <h2 className="text-base font-semibold text-ink">{publicPageText(page, "appTitle", "Application UPK")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                L'application se trouve sur son propre domaine. Le site vitrine ne la remplace pas.
              </p>
              <a
                href={APP_URL}
                className="mt-4 inline-block text-sm font-semibold text-brand-text hover:underline"
              >
                Ouvrir universpk.com →
              </a>
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}
