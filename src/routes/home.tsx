import { useEffect, useState, type CSSProperties } from "react";
import type { Route } from "./+types/home";
import { Link } from "react-router";
import { AmbientGlobe } from "~/components/ambient-globe";
import { Badge, Card, CardMedia, CardText, CardTitle } from "~/components/card";
import { ButtonLink } from "~/components/button";
import { Container } from "~/components/container";
import { Section, SectionHeading } from "~/components/section";
import { projectStatusLabels, projects } from "~/content/content";
import { site } from "~/content/site";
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
  "Conception numérique",
  "Développement logiciel",
  "Applications sur mesure",
  "Plateformes web",
  "Exploitation",
  "Innovation",
  "Partenariats",
];

const defaultSignals = ["Concevoir", "Développer", "Exploiter"];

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
    return typeof value === "string" && value.trim() ? value : fallback;
  };
  const list = (key: string, fallback: string[]) => {
    const value = homeContent?.content?.[key];
    return Array.isArray(value)
      ? value.filter(
          (entry): entry is string => typeof entry === "string" && entry.trim().length > 0,
        )
      : fallback;
  };
  const signals = list("companySignals", defaultSignals);
  const marquee = list("companyMarqueeWords", marqueeWords);
  const companyExpertises = [
    {
      title: copy("companyExpertise1Title", "Conception et conseil numérique"),
      description: copy(
        "companyExpertise1Description",
        "Nous transformons les besoins et les idées en projets structurés : compréhension des enjeux, définition des fonctionnalités et conception de l'expérience.",
      ),
    },
    {
      title: copy("companyExpertise2Title", "Développement de solutions sur mesure"),
      description: copy(
        "companyExpertise2Description",
        "Nous réalisons des applications, plateformes web et outils numériques adaptés aux objectifs, aux utilisateurs et aux réalités de chaque organisation.",
      ),
    },
    {
      title: copy("companyExpertise3Title", "Exploitation et évolution"),
      description: copy(
        "companyExpertise3Description",
        "Nous mettons les solutions en service, les exploitons et les faisons évoluer pour qu'elles restent utiles, fiables et adaptées dans la durée.",
      ),
    },
  ];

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
            {copy("companyHeroEyebrow", "Univers PK · Entreprise numérique")}
          </p>
          <h1
            className="display-title hero-in hero-in-title mx-auto mt-7 max-w-4xl text-[2.6rem] text-ink sm:text-6xl lg:text-[4.5rem]"
            style={{ "--hero-delay": "70ms" } as CSSProperties}
          >
            {copy(
              "companyHeroTitle",
              "Nous concevons des solutions numériques qui font avancer vos projets.",
            )}
          </h1>
          <p
            className="hero-in mx-auto mt-7 max-w-2xl text-base leading-relaxed text-muted-ink sm:text-lg"
            style={{ "--hero-delay": "150ms" } as CSSProperties}
          >
            {copy(
              "companyHeroDescription",
              "Univers PK imagine, développe et exploite des produits numériques. Nous accompagnons aussi les entreprises, organisations et porteurs de projets dans la réalisation de leurs propres applications et plateformes.",
            )}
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
                  {copy(
                    "companyIntroStrip",
                    "De l'idée à la mise en service, nous donnons forme aux projets numériques.",
                  )}
                </p>
              </div>
            </div>
            <ButtonLink to="/contact" variant="primary" className="w-full sm:w-auto">
              {copy("companyIntroCta", "Parler de votre projet")}
              <span aria-hidden="true">↗</span>
            </ButtonLink>
          </div>
        </Container>

        <div className="marquee border-y border-hairline py-4" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marquee.map((word) => (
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
            eyebrow={copy("companyExpertiseEyebrow", "Nos expertises")}
            title={copy(
              "companyExpertiseTitle",
              "Un partenaire numérique, de la réflexion à l'exploitation",
            )}
            description={copy(
              "companyExpertiseDescription",
              "Nous intervenons à chaque étape du cycle de vie d'une solution numérique : comprendre, concevoir, développer, mettre en service et améliorer.",
            )}
          />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {companyExpertises.map((expertise, index) => (
              <Card key={expertise.title} className={`group flex flex-col reveal reveal-d${index}`}>
                <div className="mb-6 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.18em] text-brand-text">
                    0{index + 1}
                  </span>
                  <span aria-hidden="true" className="size-2 rounded-full bg-brand" />
                </div>
                <CardTitle>{expertise.title}</CardTitle>
                <CardText>{expertise.description}</CardText>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              to="/activites"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-text hover:underline"
            >
              Découvrir toutes nos expertises <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </Section>

      <section className="panel-light py-20 sm:py-28" aria-labelledby="activities-preview">
        <Container>
          <SectionHeading
            id="activities-preview"
            eyebrow={copy("companyApproachEyebrow", "Notre engagement")}
            title={copy(
              "companyApproachTitle",
              "Des solutions pensées pour durer et servir leurs utilisateurs",
            )}
            description={copy(
              "companyApproachDescription",
              "Nous ne nous limitons pas à livrer du code : nous cherchons à comprendre les usages, construire des outils pertinents et accompagner leur évolution.",
            )}
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Card>
              <CardTitle>{copy("companyApproach1Title", "Comprendre le besoin")}</CardTitle>
              <CardText>
                {copy(
                  "companyApproach1Description",
                  "Chaque projet commence par l'écoute et la compréhension des objectifs, des contraintes et des utilisateurs.",
                )}
              </CardText>
            </Card>
            <Card>
              <CardTitle>{copy("companyApproach2Title", "Construire avec méthode")}</CardTitle>
              <CardText>
                {copy(
                  "companyApproach2Description",
                  "Nous privilégions une conception claire, un développement maîtrisé et des choix techniques adaptés.",
                )}
              </CardText>
            </Card>
            <Card>
              <CardTitle>{copy("companyApproach3Title", "Faire évoluer")}</CardTitle>
              <CardText>
                {copy(
                  "companyApproach3Description",
                  "Une solution numérique doit pouvoir être suivie, maintenue et améliorée selon les retours et les besoins.",
                )}
              </CardText>
            </Card>
          </div>
        </Container>
      </section>

      {featuredProject ? (
        <Section ariaLabelledBy="project-preview">
          <Container>
            <SectionHeading
              id="project-preview"
              eyebrow={copy("projectEyebrow", "Nos réalisations")}
              title={copy(
                "projectTitle",
                "Des projets numériques conçus et exploités par Univers PK.",
              )}
              description={copy(
                "projectDescription",
                "Votre guide local fait partie de nos premières réalisations. Il illustre notre capacité à concevoir, développer et exploiter un produit numérique complet. D'autres projets viendront enrichir cet espace.",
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
                    {copy("projectFeaturedLabel", "Projet phare")}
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
                    {copy("projectLinkLabel", "Découvrir la réalisation")}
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
              {copy(
                "contactTitle",
                "Vous avez un projet numérique ou souhaitez collaborer avec nous ?",
              )}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/75">
              {copy(
                "contactDescription",
                "Que vous souhaitiez faire développer une solution, en savoir plus sur l'entreprise ou étudier un partenariat, notre équipe est à votre écoute.",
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
