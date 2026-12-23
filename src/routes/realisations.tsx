import type { Route } from "./+types/realisations";
import { Badge, Card } from "~/components/card";
import { ExternalButton } from "~/components/button";
import { Container } from "~/components/container";
import { PageHero } from "~/components/page-hero";
import { Section } from "~/components/section";
import { projectStatusLabels, projects } from "~/content/content";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "Réalisations",
  description:
    "Les projets d'Univers PK, avec leur objectif, la problématique traitée, la solution apportée et leur état d'avancement.",
  path: "/realisations",
});

export const meta: Route.MetaFunction = seo.meta;
export const links: Route.LinksFunction = seo.links;

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        eyebrow="Réalisations"
        title="Nos projets"
        description="Chaque projet est présenté avec son objectif, la problématique traitée et son état d'avancement réel."
      />

      <Section>
        <Container>
          <ul className="grid gap-6">
            {projects.map((project) => (
              <li key={project.slug}>
                <Card>
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={project.status === "en-production" ? "success" : "brand"}>
                      {projectStatusLabels[project.status]}
                    </Badge>
                    <h2 className="text-lg font-semibold text-ink">{project.name}</h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-ink">{project.summary}</p>

                  <dl className="mt-6 grid gap-5 border-t border-line pt-6 md:grid-cols-3">
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        Objectif
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{project.goal}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        Problématique
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{project.problem}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        Solution
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{project.solution}</dd>
                    </div>
                  </dl>

                  {project.link ? (
                    <div className="mt-6">
                      <ExternalButton href={project.link.href}>{project.link.label}</ExternalButton>
                    </div>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>

          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-ink">
            D'autres réalisations seront présentées sur cette page lorsqu'elles seront confirmées.
            Aucun projet, client ou partenaire n'est mentionné sans validation.
          </p>
        </Container>
      </Section>
    </>
  );
}
