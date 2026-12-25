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
 * Expertises de l'entreprise : elles couvrent les projets propres et les
 * solutions numériques conçues pour des clients ou partenaires.
 */
export const activities: Activity[] = [
  {
    title: "Conception et conseil numérique",
    description:
      "Nous aidons à clarifier les besoins, définir la bonne approche et transformer une idée en un produit numérique cohérent, utile et réalisable.",
    highlights: ["Cadrage des besoins", "Conception fonctionnelle", "Expérience utilisateur"],
  },
  {
    title: "Développement de solutions sur mesure",
    description:
      "Nous concevons et développons des applications, plateformes web et logiciels adaptés aux objectifs et aux réalités de chaque organisation.",
    highlights: ["Applications et plateformes", "Outils métiers", "Solutions adaptées aux usages"],
  },
  {
    title: "Exploitation et évolution des produits",
    description:
      "Nous assurons l'exploitation de nos solutions, leur amélioration continue et l'accompagnement nécessaire à leur utilisation dans la durée.",
    highlights: ["Mise en production", "Maintenance et évolutions", "Accompagnement"],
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
