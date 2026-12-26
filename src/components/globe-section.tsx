import { AfricaGlobe } from "~/components/africa-globe";
import { Container } from "~/components/container";
import { SectionHeading } from "~/components/section";
import { site } from "~/content/site";

export function GlobeSection() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28" aria-labelledby="ancrage">
      <Container>
        <SectionHeading
          id="ancrage"
          eyebrow="Au Niger"
          title={site.tagline}
          description={site.description}
        />
        <AfricaGlobe className="mt-12" />
      </Container>
    </section>
  );
}
