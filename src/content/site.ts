import type { Fact } from "~/types/content";

/** Domaine canonique de la vitrine. L'application UPK reste sur l'apex. */
export const SITE_URL = "https://www.universpk.com";

/** Destination exacte de l'application UPK. Ne jamais la modifier. */
export const APP_URL = "https://universpk.com";

export const site = {
  name: "Univers PK",
  shortName: "UPK",
  tagline: "Le numérique qui rapproche les opportunités.",
  description:
    "Univers PK est une entreprise numérique au Niger. Elle conçoit, développe et exploite des produits numériques, plateformes web et applications sur mesure pour les entreprises et les organisations.",
  logo: { src: "/logo/upk-logo.png", width: 432, height: 184, alt: "Univers PK" },
} as const;

/**
 * Coordonnées officielles.
 * `value: null` = information non confirmée par le propriétaire : rien n'est affiché.
 * Ne jamais remplacer un `null` par une valeur inventée.
 */
export const contact = {
  /** Adresse publiée par l'application UPK (apps/web/src/components/legal-content.ts). */
  email: { value: "universpk1@gmail.com", confirmed: true } as Fact<string>,
  phone: { value: null, confirmed: false } as Fact<string>,
  whatsapp: { value: null, confirmed: false } as Fact<string>,
  address: { value: null, confirmed: false } as Fact<string>,
};

/** Comptes officiels : aucun n'est confirmé à ce jour, donc aucun lien n'est rendu. */
export const socials: { label: string; href: string }[] = [];

export const nav = [
  { to: "/", label: "Accueil" },
  { to: "/a-propos", label: "À propos" },
  { to: "/activites", label: "Nos expertises" },
  { to: "/solutions", label: "Nos solutions" },
  { to: "/realisations", label: "Réalisations" },
  { to: "/actualites", label: "Actualités" },
  { to: "/contact", label: "Contact" },
] as const;
