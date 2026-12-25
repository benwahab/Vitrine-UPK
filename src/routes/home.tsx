import { useEffect, useState, type CSSProperties } from "react";
import type { Route } from "./+types/home";
import { Link } from "react-router";
import { AmbientGlobe } from "~/components/ambient-globe";
import { Badge, Card, CardMedia, CardText, CardTitle } from "~/components/card";
import { ButtonLink, ExternalButton } from "~/components/button";
import { Container } from "~/components/container";
import { Section, SectionHeading } from "~/components/section";
import { activities, projectStatusLabels, projects, solutionModules } from "~/content/content";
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

type HomeContent = {
  title?: string;
  eyebrow?: string;
  description?: string;
  content?: Record<string, unknown>;
  slug?: string;
};

type HomeItem = {
  type: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  content?: Record<string, unknown>;
  featured?: boolean;
};

const marqueeWords = [
  "Commerces",
  "Produits",
  "Professionnels",
  "Services",
  "Recherche de proximité",
  "Niger",
  "Plateforme UPK",
];

const signals = [
  "Recherche de proximité",
  "Professionnels et commerces",
  "Une plateforme, trois langues",
];

export default function HomePage() {
  const [homeContent, setHomeContent] = useState<HomeContent | null>(null);
  const [homeItems, setHomeItems] = useState<HomeItem[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/public/content?locale=fr")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { pages?: HomeContent[]; items?: HomeItem[] } | null) => {
        if (!active || !data) return;
        const page = data.pages?.find((entry) => entry.slug === "home");
        if (page) setHomeContent(page);
        if (data.items) setHomeItems(data.items);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const copy = (key: string, fallback: string) => {
    const value = homeContent?.content?.[key];
    return typeof value === "string" ? value : fallback;
  };
  const solutionItems = homeItems
    .filter((item) => item.type === "solution")
    .slice(0, 3)
    .map((item) => ({ title: item.title, description: item.description || item.summary }));
  const featuredModules = solutionItems.length ? solutionItems : solutionModules.slice(0, 3);

  const activityItems = homeItems
    .filter((item) => item.type === "activity")
    .map((item) => ({
      title: item.title,
      description: item.description || item.summary,
      highlights: Array.isArray(item.content?.highlights)
        ? item.content.highlights.filter((value): value is string => typeof value === "string")
        : [],
    }));
  const featuredActivities = activityItems.length ? activityItems : activities;

  const projectItem =
    homeItems.find((item) => item.type === "project" && item.featured) ??
    homeItems.find((item) => item.type === "project");
  const projectDetails = projectItem?.content ?? {};
  const featuredProject = projectItem
    ? {
        name: projectItem.title,
        summary: projectItem.summary || projectItem.description,
        goal: typeof projectDetails.goal === "string" ? projectDetails.goal : "",
        problem: typeof projectDetails.problem === "string" ? projectDetails.problem : "",
        status: "en-production" as const,
      }
    : projects[0];

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="ambient-glow pointer-events-none absolute inset-0 -z-20"
        />
        <div aria-hidden="true" className="grid-veil pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden="true" className="hero-beam pointer-events-none -z-10" />

        <Container className="pb-12 pt-16 text-center sm:pt-24">
          <p
            className="eyebrow-pill hero-in mx-auto"
            style={{ "--hero-delay": "0ms" } as CSSProperties}
          >
            {homeContent?.eyebrow || "Univers PK · Niger"}
          </p>
          <h1
            className="display-title hero-in hero-in-title mx-auto mt-7 max-w-4xl text-[2.6rem] text-ink sm:text-6xl lg:text-[4.5rem]"
            style={{ "--hero-delay": "70ms" } as CSSProperties}
          >
            {homeContent?.title || site.tagline}
          </h1>
          <p
            className="hero-in mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-ink sm:text-lg"
            style={{ "--hero-delay": "150ms" } as CSSProperties}
          >
            {homeContent?.description || site.description}
          </p>
          <div
            className="hero-in mt-9 flex flex-wrap justify-center gap-3"
            style={{ "--hero-delay": "230ms" } as CSSProperties}
          >
            <ButtonLink to="/solutions">
              {copy("heroPrimary", "Découvrir nos solutions")}
              <span aria-hidden="true">↗</span>
            </ButtonLink>
            <ButtonLink to="/contact" variant="secondary">
              {copy("heroSecondary", "Nous contacter")}
            </ButtonLink>
          </div>

          <div className="hero-in" style={{ "--hero-delay": "320ms" } as CSSProperties}>
            <AmbientGlobe className="mt-8 sm:mt-12" />
          </div>
        </Container>

        <Container className="pb-16">
          <dl className="reveal grid gap-px overflow-hidden rounded-3xl border border-hairline bg-hairline sm:grid-cols-3">
            {signals.map((signal) => (
              <div key={signal} className="flex items-center gap-3 bg-surface px-6 py-5 sm:px-8">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-ink">
                  {signal}
                </dt>
              </div>
            ))}
          </dl>

          <div className="reveal reveal-d1 bento mt-4 flex flex-col items-center justify-between gap-5 p-5 sm:flex-row sm:p-6">
            <div className="flex items-center gap-4">
              <img
                src={site.logo.src}
                alt={site.logo.alt}
                width={site.logo.width}
                height={site.logo.height}
                className="h-8 w-auto shrink-0"
              />
              <div className="text-left">
                <p className="text-sm font-semibold text-ink">Univers PK</p>
                <p className="mt-1 text-sm text-muted-ink">
                  {copy("appDescription", "Découvrez la plateforme UPK")}
                </p>
              </div>
            </div>
            <ExternalButton href={APP_URL} variant="primary" className="w-full sm:w-auto">
              {copy("appCta", "Ouvrir l'application UPK")}
              <span aria-hidden="true">↗</span>
            </ExternalButton>
          </div>
        </Container>

        <div className="marquee border-y border-hairline py-4" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marqueeWords.map((word) => (
                  <span
                    key={`${copy}-${word}`}
                    className="flex items-center gap-8 pr-8 text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-muted-ink"
                  >
                    {word}
                    <span className="size-1 rounded-full bg-brand" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section ariaLabelledBy="solutions-preview">
        <Container>
          <SectionHeading
            id="solutions-preview"
            eyebrow={copy("solutionsEyebrow", "Nos solutions")}
            title={copy("solutionsTitle", "Tout un territoire à portée de recherche")}
            description={copy(
              "solutionsDescription",
              "Une plateforme pensée pour rapprocher les visiteurs, les commerces, les produits, les professionnels et les services.",
            )}
          />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {featuredModules.map((module, index) => (
              <Card key={module.title} className={`group flex flex-col reveal reveal-d${index}`}>
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.18em] text-brand-text">
                    0{index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full border border-hairline text-brand-text transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </div>
                <CardTitle>{module.title}</CardTitle>
                <CardText>{module.description}</CardText>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/solutions"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-text hover:underline"
            >
              Voir tous les modules de la plateforme <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </Section>

      <section className="panel-light py-20 sm:py-28" aria-labelledby="activities-preview">
        <Container>
          <SectionHeading
            id="activities-preview"
            eyebrow={copy("activitiesEyebrow", "Nos activités")}
            title={copy("activitiesTitle", "Concevoir, exploiter, accompagner")}
            description={copy(
              "activitiesDescription",
              "Univers PK développe sa plateforme et accompagne les professionnels qui souhaitent être visibles là où leurs clients cherchent.",
            )}
          />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {featuredActivities.map((activity, index) => (
              <Card key={activity.title} className={`flex flex-col reveal reveal-d${index}`}>
                <p className="text-xs font-bold tracking-[0.18em] text-brand-text">
                  DOMAINE 0{index + 1}
                </p>
                <h3 className="mt-5 text-lg font-semibold text-ink">{activity.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-ink">
                  {activity.description}
                </p>
                {activity.highlights.length > 0 ? (
                  <ul className="mt-6 space-y-2 border-t border-hairline pt-5 text-xs text-muted-ink">
                    {activity.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 size-1 shrink-0 rounded-full bg-brand"
                        />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {featuredProject ? (
        <Section ariaLabelledBy="project-preview">
          <Container>
            <SectionHeading
              id="project-preview"
              eyebrow={copy("projectEyebrow", "Réalisation")}
              title={copy("projectTitle", "Une plateforme déjà en production.")}
              description={copy(
                "projectDescription",
                "La plateforme est en ligne et accessible publiquement. Les informations publiées dans l'application sont maintenues par les professionnels et l'équipe UPK.",
              )}
            />
            <div className="bento reveal mt-14 grid gap-8 p-6 lg:grid-cols-[0.9fr_1.1fr] lg:p-10">
              <CardMedia className="min-h-56 p-8">
                <div className="w-full text-left">
                  <img
                    src={site.logo.src}
                    alt={site.logo.alt}
                    width={site.logo.width}
                    height={site.logo.height}
                    className="h-10 w-auto"
                  />
                  <p className="mt-6 text-sm text-white/70">
                    {featuredProject.goal || featuredProject.summary}
                  </p>
                </div>
              </CardMedia>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge tone="success">{projectStatusLabels[featuredProject.status]}</Badge>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-ink">
                    Projet phare
                  </span>
                </div>
                <h3 className="mt-5 text-2xl font-semibold text-ink">{featuredProject.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-ink">
                  {featuredProject.summary}
                </p>
                <dl className="mt-7 grid gap-5 border-t border-hairline pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-ink">
                      {copy("projectGoalLabel", "Objectif")}
                    </dt>
                    <dd className="mt-2 text-sm text-ink">{featuredProject.goal}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-ink">
                      {copy("projectProblemLabel", "Problème traité")}
                    </dt>
                    <dd className="mt-2 text-sm text-ink">{featuredProject.problem}</dd>
                  </div>
                </dl>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink to="/realisations" variant="secondary">
                    Découvrir la réalisation
                  </ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      <Section>
        <Container>
          <div className="cta-sunrise reveal px-6 pb-28 pt-14 text-center sm:px-12 sm:pb-36 sm:pt-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              {copy("contactEyebrow", "Parlons de votre projet")}
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
              {copy("contactTitle", "Un projet, une question, un partenariat ?")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">
              {copy(
                "contactDescription",
                "Écrivez-nous directement : votre message est transmis à l'équipe Univers PK.",
              )}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0b0b0c] transition-opacity hover:opacity-90"
              >
                {copy("contactPrimary", "Écrire à Univers PK")}
              </Link>
              <Link
                to="/a-propos"
                className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {copy("contactSecondary", "En savoir plus")}
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
