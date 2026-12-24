import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { Link } from "react-router";
import { Badge, Card, CardText, CardTitle } from "~/components/card";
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
      <section className="relative isolate overflow-hidden border-b border-line bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 42rem 26rem at 50% 5%, color-mix(in srgb, var(--upk-primary) 16%, transparent), transparent 72%), radial-gradient(ellipse 32rem 18rem at 82% 65%, color-mix(in srgb, var(--upk-primary) 8%, transparent), transparent 72%)",
          }}
        />
        <Container className="relative flex min-h-[620px] flex-col items-center justify-center py-20 text-center sm:min-h-[680px] sm:py-28">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(78vw,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 size-[min(62vw,26rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10"
          />
          <Badge tone="brand">{homeContent?.eyebrow || "Univers PK · Niger"}</Badge>
          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-6xl lg:text-7xl">
            {homeContent?.title || site.tagline}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-muted-ink sm:text-lg">
            {homeContent?.description || site.description}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/solutions">
              {copy("heroPrimary", "Découvrir nos solutions")}
              <span aria-hidden="true">↗</span>
            </ButtonLink>
            <ButtonLink to="/contact" variant="secondary">
              {copy("heroSecondary", "Nous contacter")}
            </ButtonLink>
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-ink">
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-brand" />
              Recherche de proximité
            </span>
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-brand" />
              Professionnels et commerces
            </span>
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-brand" />
              Une plateforme, trois langues
            </span>
          </div>
          <div className="mt-16 w-full max-w-4xl rounded-[2rem] border border-line bg-card/80 p-4 shadow-soft backdrop-blur sm:p-6">
            <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:text-left">
              <div className="flex items-center gap-4">
                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-muted p-2">
                  <img
                    src={site.logo.src}
                    alt={site.logo.alt}
                    width={site.logo.width}
                    height={site.logo.height}
                    className="h-9 w-auto"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">Univers PK</p>
                  <p className="mt-1 text-sm text-muted-ink">
                    {copy("appDescription", "Découvrez la plateforme UPK")}
                  </p>
                </div>
              </div>
              <ExternalButton href={APP_URL} className="w-full sm:w-auto">
                {copy("appCta", "Ouvrir l'application UPK")} <span aria-hidden="true">↗</span>
              </ExternalButton>
            </div>
          </div>
        </Container>
      </section>

      <Section ariaLabelledBy="solutions-preview">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <SectionHeading
              id="solutions-preview"
              eyebrow={copy("solutionsEyebrow", "Nos solutions")}
              title={copy("solutionsTitle", "Tout un territoire à portée de recherche")}
              description={copy(
                "solutionsDescription",
                "Une plateforme pensée pour rapprocher les visiteurs, les commerces, les produits, les professionnels et les services.",
              )}
            />
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredModules.map((module, index) => (
              <Card key={module.title} className="group relative min-h-56 overflow-hidden p-7">
                <div className="mb-8 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.18em] text-brand-text">
                    0{index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex size-9 items-center justify-center rounded-full border border-line text-brand-text transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </div>
                <CardTitle>{module.title}</CardTitle>
                <CardText>{module.description}</CardText>
                <div
                  aria-hidden="true"
                  className="absolute -bottom-12 -right-10 size-32 rounded-full bg-brand/5 blur-2xl transition-colors group-hover:bg-brand/15"
                />
              </Card>
            ))}
          </div>
          <div className="mt-9 text-center">
            <Link
              to="/solutions"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-text hover:underline"
            >
              Voir tous les modules de la plateforme <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </Section>

      <Section
        className="border-y border-line bg-ink text-surface"
        ariaLabelledBy="activities-preview"
      >
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
              {copy("activitiesEyebrow", "Nos activités")}
            </p>
            <h2
              id="activities-preview"
              className="mt-3 text-3xl font-bold tracking-tight text-surface sm:text-4xl"
            >
              {copy("activitiesTitle", "Concevoir, exploiter, accompagner")}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-surface/70">
              Univers PK développe sa plateforme et accompagne les professionnels qui souhaitent
              être visibles là où leurs clients cherchent.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {featuredActivities.map((activity, index) => (
              <article
                key={activity.title}
                className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 transition-colors hover:border-brand/60 hover:bg-white/[0.07]"
              >
                <p className="text-xs font-bold tracking-[0.18em] text-brand">
                  DOMAINE 0{index + 1}
                </p>
                <h3 className="mt-6 text-lg font-semibold text-surface">{activity.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-surface/70">
                  {activity.description}
                </p>
                <ul className="mt-6 space-y-2 border-t border-white/10 pt-5 text-xs text-surface/75">
                  {activity.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-2">
                      <span className="text-brand" aria-hidden="true">
                        ↗
                      </span>
                      {highlight}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Container>
      </Section>

      {featuredProject ? (
        <Section ariaLabelledBy="project-preview">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-text">
                  {copy("projectEyebrow", "Réalisation")}
                </p>
                <h2
                  id="project-preview"
                  className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl"
                >
                  {copy("projectTitle", "Une plateforme déjà en production.")}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-muted-ink">
                  La plateforme est en ligne et accessible publiquement. Les informations publiées
                  dans l'application sont maintenues par les professionnels et l'équipe UPK.
                </p>
                <Link
                  to="/realisations"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-text hover:underline"
                >
                  Découvrir la réalisation <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="rounded-[2rem] border border-line bg-card p-6 shadow-soft sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Badge tone="success">{projectStatusLabels[featuredProject.status]}</Badge>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-ink">
                    Projet phare
                  </span>
                </div>
                <h3 className="mt-7 text-2xl font-bold text-ink">{featuredProject.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-muted-ink">
                  {featuredProject.summary}
                </p>
                <dl className="mt-8 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                      Objectif
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-ink">
                      {featuredProject.goal}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                      Problème traité
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-ink">
                      {featuredProject.problem}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      <Section className="border-t border-line bg-muted/40">
        <Container>
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-surface sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 28rem 18rem at 50% 110%, color-mix(in srgb, var(--upk-primary) 30%, transparent), transparent 72%)",
              }}
            />
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
              {copy("contactEyebrow", "Parlons de votre projet")}
            </p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold sm:text-4xl">
              {copy("contactTitle", "Un projet, une question, un partenariat ?")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-surface/75">
              {copy(
                "contactDescription",
                "Écrivez-nous directement : votre message est transmis à l'équipe Univers PK.",
              )}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ButtonLink to="/contact">{copy("contactPrimary", "Écrire à Univers PK")}</ButtonLink>
              <ButtonLink to="/a-propos" variant="secondary">
                {copy("contactSecondary", "En savoir plus")}
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
