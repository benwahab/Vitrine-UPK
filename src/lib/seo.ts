import type { LinkDescriptor, MetaDescriptor } from "react-router";
import { SITE_URL, site } from "~/content/site";

type SeoInput = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
};

export type SeoMeta = {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  image: string;
};

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function buildSeo({ title, description, path, noindex = false }: SeoInput): SeoMeta {
  return {
    title,
    description,
    canonical: absoluteUrl(path),
    robots: noindex ? "noindex,nofollow" : "index,follow",
    image: absoluteUrl("/og-default.png"),
  };
}

export function pageTitle(title: string): string {
  return title === site.name ? `${site.name} — ${site.tagline}` : `${title} | ${site.name}`;
}

export function seoMetaDescriptors(seo: SeoMeta): MetaDescriptor[] {
  const title = pageTitle(seo.title);
  return [
    { title },
    { name: "description", content: seo.description },
    { name: "robots", content: seo.robots },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: "fr_FR" },
    { property: "og:title", content: title },
    { property: "og:description", content: seo.description },
    { property: "og:url", content: seo.canonical },
    { property: "og:image", content: seo.image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${site.name} — ${site.tagline}` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: seo.description },
    { name: "twitter:image", content: seo.image },
  ];
}

export function seoLinkDescriptors(seo: SeoMeta): LinkDescriptor[] {
  return [{ rel: "canonical", href: seo.canonical }];
}

/** Regroupe métadonnées et liens d'une page pour éviter la duplication dans les routes. */
export function pageSeo(input: SeoInput) {
  const seo = buildSeo(input);
  return {
    meta: () => seoMetaDescriptors(seo),
    links: () => seoLinkDescriptors(seo),
  };
}
