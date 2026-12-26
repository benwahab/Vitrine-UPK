import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/realisations";
import { Badge, Card } from "~/components/card";
import { ExternalButton } from "~/components/button";
import { Container } from "~/components/container";
import { CtaBand } from "~/components/cta-band";
import { MiniVisual } from "~/components/mini-visual";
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

export default function ProjectsPage() {
  const tr = useTr();
  const { pages, items } = usePublicContent();
  const page = publicPage(pages, "realisations");
  const text = (key: string, fallback: string) => publicPageText(page, key, tr(fallback));
  return (
    <>
      <PageHero
        eyebrow={page?.eyebrow || "Réalisations"}
        title={page?.title || "Nos projets"}
        description={
          page?.description ||
          "Chaque projet est présenté avec son objectif, la problématique traitée et son état d'avancement réel."
        }
      />

      <Section>
        <Container>
          <ul className="grid gap-6">
            {(items.some((item) => item.type === "project")
              ? items
                  .filter((item) => item.type === "project")
                  .map((item) => ({
                    slug: item.slug,
                    name: item.title,
                    summary: item.summary || item.description,
                    goal: typeof item.content.goal === "string" ? item.content.goal : "",
                    problem: typeof item.content.problem === "string" ? item.content.problem : "",
                    solution:
                      typeof item.content.solution === "string" ? item.content.solution : "",
                    status:
                      typeof item.content.status === "string"
                        ? (item.content.status as keyof typeof projectStatusLabels)
                        : "en-production",
                    link:
                      item.content.link && typeof item.content.link === "object"
                        ? (item.content.link as { label: string; href: string })
                        : undefined,
                  }))
              : projects
            ).map((project) => (
              <li key={project.slug}>
                <Card>
                  <MiniVisual index={2} />
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={project.status === "en-production" ? "success" : "brand"}>
                      {projectStatusLabels[project.status]}
                    </Badge>
                    <h2 className="text-lg font-semibold text-ink">{tr(project.name)}</h2>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-ink">
                    {tr(project.summary)}
                  </p>

                  <dl className="mt-6 grid gap-5 border-t border-hairline pt-6 md:grid-cols-3">
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        {text("project_goal_label", "Objectif")}
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{tr(project.goal)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        {text("project_problem_label", "Problématique")}
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{tr(project.problem)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-bold uppercase tracking-[0.16em] text-brand-text">
                        {text("project_solution_label", "Solution")}
                      </dt>
                      <dd className="mt-2 text-sm text-ink">{tr(project.solution)}</dd>
                    </div>
                  </dl>

                  {project.link ? (
                    <div className="mt-6">
                      <ExternalButton href={project.link.href}>
                        {tr(project.link.label)}
                      </ExternalButton>
                    </div>
                  ) : null}
                </Card>
              </li>
            ))}
          </ul>

          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-muted-ink">
            {text(
              "closing_note",
              "D'autres réalisations seront présentées sur cette page lorsqu'elles seront confirmées. Aucun projet, client ou partenaire n'est mentionné sans validation.",
            )}
          </p>
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
