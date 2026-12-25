import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Locale = "fr" | "en" | "ar";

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
type I18nValue = {
  locale: Locale;
  t: (key: MessageKey) => string;
  setLocale: (locale: Locale) => void;
};
const I18nContext = createContext<I18nValue>({
  locale: "fr",
  t: (key) => messages.fr[key],
  setLocale: () => undefined,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("fr");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("upk-locale");
      if (saved === "fr" || saved === "en" || saved === "ar") setLocale(saved);
    } catch {
      // Le français reste la langue de repli si le stockage est indisponible.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    try {
      window.localStorage.setItem("upk-locale", locale);
    } catch {
      // La langue reste active pour la session même sans stockage.
    }
  }, [locale]);

  const value: I18nValue = {
    locale,
    t: (key) => messages[locale][key],
    setLocale,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
