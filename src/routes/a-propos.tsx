import { useTr } from "~/lib/i18n";
import { usePublicContent, publicPage, publicPageText } from "~/lib/public-content";
import type { Route } from "./+types/a-propos";
import { ButtonLink } from "~/components/button";
import { Card, CardText, CardTitle } from "~/components/card";
import { Container } from "~/components/container";
import { GlobeSection } from "~/components/globe-section";
import { PageHero } from "~/components/page-hero";
import { Section, SectionHeading } from "~/components/section";
import { pageSeo } from "~/lib/seo";

const seo = pageSeo({
  title: "À propos",
  description:
    "Découvrez Univers PK, entreprise numérique qui conçoit, développe et exploite des produits et solutions sur mesure.",
  path: "/a-propos",
});

export const meta: Route.MetaFunction = seo.meta;

export default function AboutPage() {
  const tr = useTr();
  const { pages } = usePublicContent();
  const page = publicPage(pages, "a-propos");
  const text = (key: string, fallback: string) => publicPageText(page, key, tr(fallback));

  const principles = [
    {
      title: text("principle_1_title", "Partir des besoins réels"),
      description: text(
        "principle_1_description",
        "Nous prenons le temps de comprendre les objectifs, les utilisateurs et les contraintes avant de définir la solution.",
      ),
    },
    {
      title: text("principle_2_title", "Construire des solutions utiles"),
      description: text(
        "principle_2_description",
        "Nous recherchons le bon équilibre entre utilité, simplicité d'utilisation, fiabilité et faisabilité technique.",
      ),
    },
    {
      title: text("principle_3_title", "Accompagner dans la durée"),
      description: text(
        "principle_3_description",
        "Nous pensons aussi à la mise en service, à l'exploitation, à la maintenance et aux évolutions futures.",
      ),
    },
  ];

  return (
    <>
      <PageHero
        eyebrow={text("company_hero_eyebrow", "L'entreprise")}
        title={text(
          "company_hero_title",
          "Une entreprise numérique qui transforme les idées en solutions concrètes",
        )}
        description={text(
          "company_hero_description",
          "Univers PK conçoit, développe et exploite ses propres produits numériques. Nous mettons également notre savoir-faire au service des entreprises, organisations et porteurs de projets qui souhaitent créer une solution adaptée à leurs besoins.",
        )}
      />

      <Section ariaLabelledBy="mission">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              id="mission"
              align="left"
              eyebrow={text("mission_eyebrow", "Notre mission")}
              title={text("mission_title", "Donner vie aux projets grâce au numérique")}
              description={text(
                "mission_intro",
                "Nous faisons le lien entre les besoins, les idées et la technologie pour concevoir des outils numériques utiles et accessibles.",
              )}
            />
            <div className="prose-upk mt-6 max-w-xl text-sm">
              <p>
                {text(
                  "mission_paragraph_1",
                  "Notre travail couvre tout le parcours d'un projet : comprendre le besoin, concevoir une expérience, développer la solution, la mettre en service et accompagner son évolution.",
                )}
              </p>
              <p>
                {text(
                  "mission_paragraph_2",
                  "Nous développons aussi nos propres produits, que nous exploitons et améliorons continuellement. Votre guide local est l'un des premiers projets issus de cette démarche.",
                )}
              </p>
            </div>
          </div>

          <div>
            <SectionHeading
              id="vision"
              align="left"
              eyebrow={text("vision_eyebrow", "Notre vision")}
              title={text("vision_title", "Construire un portefeuille de solutions numériques")}
              description={text(
                "vision_intro",
                "Nous voulons faire d'Univers PK un acteur capable de concevoir et de faire grandir des produits numériques répondant à des besoins concrets.",
              )}
            />
            <div className="prose-upk mt-6 max-w-xl text-sm">
              <p>
                {text(
                  "vision_paragraph_1",
                  "Chaque projet est une occasion d'apprendre, d'innover et de développer des compétences réutilisables dans de nouveaux contextes.",
                )}
              </p>
              <p>
                {text(
                  "vision_paragraph_2",
                  "Notre ambition est de bâtir des solutions durables, de développer des collaborations solides et d'accompagner la transformation numérique de nos clients et partenaires.",
                )}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="panel-light" ariaLabelledBy="approche">
        <Container>
          <SectionHeading
            id="approche"
            eyebrow={text("approach_eyebrow", "Notre approche")}
            title={text("approach_title", "Une démarche qui va au-delà du développement")}
            description={text(
              "approach_description",
              "Une solution réussie doit répondre à un besoin, être agréable à utiliser et pouvoir évoluer avec son environnement.",
            )}
          />
          <div className="stagger mt-10 grid gap-5 md:grid-cols-3">
            {principles.map((item) => (
              <Card key={item.title}>
                <CardTitle>{item.title}</CardTitle>
                <CardText>{item.description}</CardText>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <GlobeSection />

      <Section>
        <Container className="flex flex-col items-start gap-6 rounded-3xl border border-hairline bg-card p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              {text("cta_title", "Vous avez une idée ou un projet numérique ?")}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-ink">
              {text(
                "cta_description",
                "Parlons de vos besoins, d'une collaboration ou d'une solution que vous souhaitez développer.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/contact">
              {text("cta_primary_label", "Parler de votre projet")}
            </ButtonLink>
            <ButtonLink to="/realisations" variant="secondary">
              {text("cta_secondary_label", "Nos réalisations")}
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
