import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { localeFromPath, localizePath, type Locale } from "~/lib/locale";
import { translate } from "~/lib/translations";

export type { Locale };

const messages = {
  fr: {
    skip: "Aller au contenu",
    navLabel: "Navigation principale",
    mobileNavLabel: "Navigation mobile",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    home: "Accueil",
    about: "À propos",
    activities: "Nos expertises",
    solutions: "Nos solutions",
    projects: "Réalisations",
    news: "Actualités",
    contact: "Contact",
    siteMap: "Plan du site",
    legalInfo: "Informations légales",
    legal: "Mentions légales",
    privacy: "Politique de confidentialité",
    appLink: "Découvrir notre première application",
    rights: "Tous droits réservés.",
    appAvailable: "Notre première application est accessible sur universpk.com.",
    optional: "(facultatif)",
  },
  en: {
    skip: "Skip to content",
    navLabel: "Main navigation",
    mobileNavLabel: "Mobile navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    home: "Home",
    about: "About",
    activities: "Our expertise",
    solutions: "Our solutions",
    projects: "Projects",
    news: "News",
    contact: "Contact",
    siteMap: "Site map",
    legalInfo: "Legal information",
    legal: "Legal notice",
    privacy: "Privacy policy",
    appLink: "Discover our first application",
    rights: "All rights reserved.",
    appAvailable: "Our first application is available at universpk.com.",
    optional: "(optional)",
  },
  ar: {
    skip: "انتقل إلى المحتوى",
    navLabel: "التنقل الرئيسي",
    mobileNavLabel: "التنقل على الهاتف",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    home: "الرئيسية",
    about: "من نحن",
    activities: "خبراتنا",
    solutions: "حلولنا",
    projects: "إنجازاتنا",
    news: "الأخبار",
    contact: "اتصل بنا",
    siteMap: "خريطة الموقع",
    legalInfo: "معلومات قانونية",
    legal: "الإشعارات القانونية",
    privacy: "سياسة الخصوصية",
    appLink: "اكتشف تطبيقنا الأول",
    rights: "جميع الحقوق محفوظة.",
    appAvailable: "تطبيق UPK متاح على universpk.com.",
    optional: "(اختياري)",
  },
} as const;

type MessageKey = keyof typeof messages.fr;

/** La langue vient de l'adresse (/en, /ar) : rendu pré-généré et navigateur concordent. */
export function useI18n() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const locale = localeFromPath(pathname);

  const setLocale = (next: Locale) => {
    try {
      window.localStorage.setItem("upk-lang", next);
    } catch {
      // Sans stockage, l'adresse conserve tout de même la langue choisie.
    }
    void navigate(localizePath(pathname, next));
  };

  return { locale, t: (key: MessageKey) => messages[locale][key], setLocale };
}

/** Traduit un texte français du site ; un texte inconnu est rendu tel quel. */
export function useTr() {
  const locale = localeFromPath(useLocation().pathname);
  return useCallback((text: string) => translate(locale, text), [locale]);
}

export function useDocumentLanguage() {
  const locale = localeFromPath(useLocation().pathname);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);
  return locale;
}
