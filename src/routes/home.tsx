import type { Route } from "./+types/home";
import { Link } from "react-router";
import { Badge, Card, CardText, CardTitle } from "~/components/card";
import { ButtonLink, ExternalButton } from "~/components/button";
import { Container } from "~/components/container";
import { Section, SectionHeading } from "~/components/section";
import {
  activities,
  news,
  projectStatusLabels,
  projects,
  solutionModules,
} from "~/content/content";
import { APP_URL, site } from "~/content/site";
import { buildSeo, seoLinkDescriptors, seoMetaDescriptors } from "~/lib/seo";

export function meta(): ReturnType<Route.MetaFunction> {
  return seoMetaDescriptors(
    buildSeo({
      title: site.name,
      description: site.description,
      path: "/",
    }),
  );
}

export function links(): ReturnType<Route.LinksFunction> {
  return seoLinkDescriptors(
    buildSeo({ title: site.name, description: site.description, path: "/" }),
  );
}

const facts = [
  { label: "Terrain", value: "Le Niger, avec l'ambition d'autres marchés" },
  { label: "Langues", value: "Français, anglais, arabe" },
  { label: "Accès", value: "Application web installable, mode hors ligne" },
];

export default function HomePage() {
  const featuredProject = projects[0];
  const featuredModules = solutionModules.slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60rem 30rem at 85% -10%, color-mix(in srgb, var(--upk-primary) 12%, transparent), transparent 70%)",
          }}
        />
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <Badge tone="brand">Univers PK</Badge>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              {site.tagline}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-ink sm:text-lg">
              {site.description}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/solutions">Découvrir nos solutions</ButtonLink>
              <ButtonLink to="/contact" variant="secondary">
                Nous contacter
              </ButtonLink>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-card p-6 shadow-soft">
            <img
              src={site.logo.src}
              alt={site.logo.alt}
              width={site.logo.width}
              height={site.logo.height}
              className="mx-auto h-16 w-auto"
            />
            <dl className="mt-6 space-y-4 border-t border-line pt-6">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <ExternalButton href={APP_URL} className="mt-6 w-full" variant="primary">
              Ouvrir l'application UPK
            </ExternalButton>
          </div>
        </Container>
      </section>

      <Section ariaLabelledBy="solutions-preview">
        <Container>
          <SectionHeading
            id="solutions-preview"
            eyebrow="Nos solutions"
            title="Une plateforme pensée pour le terrain"
            description="UPK rassemble les commerces, les produits, les professionnels et les services dans une seule application, avec une recherche classée par distance."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredModules.map((module) => (
              <Card key={module.title}>
                <CardTitle>{module.title}</CardTitle>
                <CardText>{module.description}</CardText>
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/solutions" className="text-sm font-semibold text-brand-text hover:underline">
              Voir tous les modules de la plateforme →
            </Link>
          </div>
        </Container>
      </Section>

      <Section className="border-y border-line bg-muted/40" ariaLabelledBy="activities-preview">
        <Container>
          <SectionHeading
            id="activities-preview"
            eyebrow="Nos activités"
            title="Concevoir, exploiter, accompagner"
            description="Univers PK développe sa plateforme et accompagne les professionnels qui souhaitent être visibles là où leurs clients cherchent."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {activities.map((activity) => (
              <Card key={activity.title}>
                <CardTitle>{activity.title}</CardTitle>
                <CardText>{activity.description}</CardText>
                <ul className="mt-4 space-y-1 text-xs text-muted-ink">
                  {activity.highlights.map((highlight) => (
                    <li key={highlight}>• {highlight}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {featuredProject ? (
        <Section ariaLabelledBy="project-preview">
          <Container>
            <SectionHeading
              id="project-preview"
              eyebrow="Réalisation"
              title="UPK, en production"
              description="La plateforme est en ligne et accessible publiquement. Les informations publiées dans l'application sont maintenues par les professionnels et l'équipe UPK."
            />
            <div className="mt-10 grid gap-6 rounded-2xl border border-line bg-card p-6 shadow-subtle lg:grid-cols-[1.4fr_1fr] lg:p-8">
              <div>
                <Badge tone="success">{projectStatusLabels[featuredProject.status]}</Badge>
                <h3 className="mt-4 text-xl font-semibold text-ink">{featuredProject.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-ink">
                  {featuredProject.summary}
                </p>
                <Link
                  to="/realisations"
                  className="mt-5 inline-block text-sm font-semibold text-brand-text hover:underline"
                >
                  En savoir plus sur cette réalisation →
                </Link>
              </div>
              <dl className="grid gap-4 border-t border-line pt-6 text-sm lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                    Objectif
                  </dt>
                  <dd className="mt-1 text-ink">{featuredProject.goal}</dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-ink">
                    Problème
                  </dt>
                  <dd className="mt-1 text-ink">{featuredProject.problem}</dd>
                </div>
              </dl>
            </div>
          </Container>
        </Section>
      ) : null}

      {news.length > 0 ? (
        <Section className="border-t border-line" ariaLabelledBy="news-preview">
          <Container>
            <SectionHeading
              id="news-preview"
              eyebrow="Actualités"
              title="Les dernières nouvelles"
            />
            <ul className="mt-8 space-y-4">
              {news.slice(0, 3).map((item) => (
                <li key={item.slug} className="rounded-2xl border border-line bg-card p-5">
                  <p className="text-xs text-muted-ink">{item.date}</p>
                  <h3 className="mt-1 text-base font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-ink">{item.summary}</p>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <Section className="border-t border-line">
        <Container>
          <div className="rounded-3xl bg-ink px-6 py-12 text-center text-surface sm:px-12">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Un projet, une question, un partenariat ?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed opacity-80">
              Écrivez-nous directement : votre message est transmis à l'équipe Univers PK.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/contact">Écrire à Univers PK</ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
