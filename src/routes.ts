import { index, route } from "@react-router/dev/routes";
import type { RouteConfig, RouteConfigEntry } from "@react-router/dev/routes";

const pages = [
  "a-propos",
  "activites",
  "solutions",
  "realisations",
  "actualites",
  "contact",
  "mentions-legales",
  "confidentialite",
];

/** Les mêmes pages, en français sans préfixe puis sous /en et /ar. */
function localized(locale: "fr" | "en" | "ar"): RouteConfigEntry[] {
  const prefix = locale === "fr" ? "" : `${locale}/`;
  const home = { id: `${locale}-home` };
  return [
    locale === "fr" ? index("routes/home.tsx", home) : route(locale, "routes/home.tsx", home),
    ...pages.map((page) =>
      route(`${prefix}${page}`, `routes/${page}.tsx`, { id: `${locale}-${page}` }),
    ),
    route(`${prefix}*`, "routes/not-found.tsx", { id: `${locale}-not-found` }),
  ];
}

export default [...localized("fr"), ...localized("en"), ...localized("ar")] satisfies RouteConfig;
