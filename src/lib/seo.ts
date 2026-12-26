import type { MetaDescriptor } from "react-router";
import { SITE_URL, site } from "~/content/site";
import { localeFromPath, locales, localizePath, type Locale } from "~/lib/locale";
import { translate } from "~/lib/translations";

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
  locale: Locale;
  path: string;
};

const ogLocales: Record<Locale, string> = { fr: "fr_FR", en: "en_US", ar: "ar_AR" };

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function buildSeo(
  { title, description, path, noindex = false }: SeoInput,
  locale: Locale = "fr",
): SeoMeta {
  return {
    title: translate(locale, title),
    description: translate(locale, description),
    canonical: absoluteUrl(localizePath(path, locale)),
    robots: noindex ? "noindex,nofollow" : "index,follow",
    image: absoluteUrl("/og-default.png"),
    locale,
    path,
  };
}

export function pageTitle(title: string, locale: Locale = "fr"): string {
  return title === site.name
    ? `${site.name} — ${translate(locale, site.tagline)}`
    : `${title} | ${site.name}`;
}

export function seoMetaDescriptors(seo: SeoMeta): MetaDescriptor[] {
  const title = pageTitle(seo.title, seo.locale);
  const alternates = [...locales, "x-default" as const].map((locale) => ({
    tagName: "link",
    rel: "alternate",
    hrefLang: locale,
    href: absoluteUrl(localizePath(seo.path, locale === "x-default" ? "fr" : locale)),
  }));
  return [
    { title },
    { name: "description", content: seo.description },
    { name: "robots", content: seo.robots },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: ogLocales[seo.locale] },
    { property: "og:title", content: title },
    { property: "og:description", content: seo.description },
    { property: "og:url", content: seo.canonical },
    { property: "og:image", content: seo.image },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: `${site.name} — ${translate(seo.locale, site.tagline)}` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: seo.description },
    { name: "twitter:image", content: seo.image },
    { tagName: "link", rel: "canonical", href: seo.canonical },
    ...(seo.robots.startsWith("noindex") ? [] : alternates),
  ];
}

/** Métadonnées d'une page, dans la langue donnée par son adresse. */
export function pageSeo(input: SeoInput) {
  return {
    meta: ({ location }: { location: { pathname: string } }) =>
      seoMetaDescriptors(buildSeo(input, localeFromPath(location.pathname))),
  };
}
