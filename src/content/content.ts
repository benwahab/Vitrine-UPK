import type { Activity, NewsItem, Project, SolutionModule } from "~/types/content";

/**
 * Modules réellement disponibles dans l'application UPK.
 * Sources : docs/ESPACES_PROFESSIONNELS.md, packages/i18n/src/assistant.ts,
 * apps/web/public/manifest.webmanifest, docs/AI_HANDOFF.md.
 */
export const solutionModules: SolutionModule[] = [
  {
    title: "Recherche géolocalisée",
    description:
      "Les résultats sont classés selon la distance à partir de la position du visiteur. La recherche s'appuie sur une position obtenue auprès du navigateur.",
  },
  {
    title: "Fiches d'établissements",
    description:
      "Chaque fiche présente les informations utiles d'un commerce ou d'un prestataire : adresse, horaires, coordonnées, photos et itinéraire.",
  },
  {
    title: "Catalogues produits",
    description:
      "Les commerces publient leurs produits avec un prix en FCFA, une disponibilité et un stock, ainsi que des photos lorsqu'elles existent.",
  },
  {
    title: "Espaces professionnels",
    description:
      "Commerces, hébergement et automobile disposent chacun d'un espace adapté : catalogue, services, équipements, coordonnées et photos.",
  },
  {
    title: "Assistant Ben",
    description:
      "Un assistant répond en français, en anglais et en arabe, à l'écrit comme à la voix, pour aider à trouver un lieu ou un service.",
  },
  {
    title: "Application installable et hors ligne",
    description:
      "UPK est une application web installable sur téléphone et ordinateur. Une page hors ligne s'affiche lorsque la connexion est interrompue.",
  },
  {
    title: "Trois langues",
    description:
      "L'interface est disponible en français, en anglais et en arabe, avec une mise en page adaptée à la lecture de droite à gauche.",
  },
  {
    title: "Itinéraires",
    description:
      "Un itinéraire peut être calculé vers l'établissement choisi, depuis la position du visiteur.",
  },
];

/**
 * Domaines d'intervention constatés dans le produit.
 * Aucune activité hors du numérique n'est documentée : ne rien ajouter sans
 * information confirmée du propriétaire (voir docs/AUDIT_PHASE1.md §9).
 */
export const activities: Activity[] = [
  {
    title: "Plateforme numérique de découverte locale",
    description:
      "Univers PK conçoit et exploite UPK, une plateforme qui rend les commerces, les produits, les professionnels et les services plus faciles à trouver autour de soi.",
    highlights: ["Recherche par distance", "Fiches d'établissements", "Disponible au Niger"],
  },
  {
    title: "Accompagnement des professionnels",
    description:
      "Les professionnels disposent d'un espace pour présenter leur établissement, publier leurs produits ou services et tenir à jour leurs coordonnées.",
    highlights: ["Espace professionnel dédié", "Catalogues et services", "Photos et horaires"],
  },
  {
    title: "Visibilité locale",
    description:
      "UPK met en relation les visiteurs et les établissements de proximité, et permet à des annonceurs locaux de rendre leurs offres visibles dans l'application.",
    highlights: ["Mise en relation directe", "Offres locales", "Trois langues"],
  },
];

export const projects: Project[] = [
  {
    slug: "upk",
    name: "UPK — plateforme de découverte locale",
    summary:
      "Une application web installable pour retrouver les commerces, les produits, les professionnels et les services autour de soi.",
    goal: "Rendre l'offre locale immédiatement accessible depuis un téléphone.",
    problem:
      "Les informations sur les commerces et les services locaux sont dispersées et rarement à jour, ce qui complique la recherche d'un lieu ou d'un produit proche.",
    solution:
      "Une plateforme unique qui regroupe les établissements, leurs produits et leurs coordonnées, avec une recherche classée par distance et des espaces dédiés aux professionnels.",
    status: "en-production",
    link: { label: "Ouvrir l'application UPK", href: "https://universpk.com" },
  },
];

/** Aucune actualité publiée. Ajouter une entrée ici suffit à alimenter la page. */
export const news: NewsItem[] = [];

export const projectStatusLabels: Record<Project["status"], string> = {
  "en-production": "En production",
  "en-cours": "En cours",
  conceptuel: "Conceptuel",
};
