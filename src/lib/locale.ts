export type Locale = "fr" | "en" | "ar";

export const locales: Locale[] = ["fr", "en", "ar"];

export function localeFromPath(pathname: string): Locale {
  const first = pathname.split("/")[1];
  return first === "en" || first === "ar" ? first : "fr";
}

export function stripLocale(pathname: string): string {
  return pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";
}

/** Adresse d'une page dans la langue voulue : le français reste sans préfixe. */
export function localizePath(path: string, locale: Locale): string {
  const base = stripLocale(path);
  if (locale === "fr" || !base.startsWith("/")) return base;
  return base === "/" ? `/${locale}` : `/${locale}${base}`;
}
