import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/contact";
import { ContactForm } from "~/components/contact-form";
import { Card } from "~/components/card";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { APP_URL, contact } from "~/content/site";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Contact",
  description:
    "Écrivez directement à l'équipe Univers PK : demande d'information, suggestion, correction ou proposition de partenariat.",
  path: "/contact",
});

export const meta: Route.MetaFunction = seo.meta;

export default function ContactPage() {
  const tr = useTr();
  const { pages } = usePublicContent();
  const page = publicPage(pages, "contact");
  const text = (key: string, fallback: string) => publicPageText(page, key, tr(fallback));
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Contact"}
        title={page?.title || "Écrire à Univers PK"}
        description={
          page?.description ||
          "Vous souhaitez faire développer une solution numérique, obtenir des informations sur Univers PK ou proposer un partenariat ? Écrivez-nous : notre équipe vous répondra."
        }
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
          <Card>
            <ContactForm />
          </Card>

          <div className="space-y-5">
            <Card>
              <h2 className="text-base font-semibold text-ink">
                {text("contact_details_title", "Coordonnées")}
              </h2>
              <dl className="mt-4 space-y-4 text-sm">
                {contact.email.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      {text("contact_email_label", "E-mail")}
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
                      {text("contact_phone_label", "Téléphone")}
                    </dt>
                    <dd className="mt-1 text-ink">{contact.phone.value}</dd>
                  </div>
                ) : null}
                {contact.whatsapp.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      {text("contact_whatsapp_label", "WhatsApp")}
                    </dt>
                    <dd className="mt-1 text-ink">{contact.whatsapp.value}</dd>
                  </div>
                ) : null}
                {contact.address.value ? (
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                      {text("contact_address_label", "Adresse")}
                    </dt>
                    <dd className="mt-1 text-ink">{contact.address.value}</dd>
                  </div>
                ) : null}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-muted-ink">
                {text(
                  "contact_details_note",
                  "Le téléphone, WhatsApp et l'adresse postale seront affichés dès qu'ils seront confirmés.",
                )}
              </p>
            </Card>

            <Card>
              <h2 className="text-base font-semibold text-ink">
                {text("contact_product_title", "Un de nos produits")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-ink">
                {text(
                  "contact_product_description",
                  "Découvrez également l'un des premiers produits conçus et exploités par Univers PK.",
                )}
              </p>
              <a
                href={APP_URL}
                className="mt-4 inline-block text-sm font-semibold text-brand-text hover:underline"
              >
                {text("contact_product_link_label", "Découvrir le produit")} →
              </a>
            </Card>
          </div>
        </Container>
      </Section>
    </>
  );
}
