/**
 * Post-traitement du build pour Cloudflare Pages :
 * - expose la page 404 pré-rendue à la racine (Pages sert 404.html avec un vrai statut 404) ;
 * - génère sitemap.xml sur le domaine canonique.
 */

import { copyFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const OUT = "build/client";
const SITE_URL = "https://www.universpk.com";
const INDEXABLE_ROUTES = [
  "/",
  "/a-propos",
  "/activites",
  "/solutions",
  "/realisations",
  "/actualites",
  "/contact",
];

if (!existsSync(OUT)) {
  console.error(`[postbuild] dossier absent : ${OUT}. Lancez le build avant.`);
  process.exit(1);
}

const notFoundSource = join(OUT, "404", "index.html");
if (existsSync(notFoundSource)) {
  await copyFile(notFoundSource, join(OUT, "404.html"));
} else {
  console.error("[postbuild] page 404 pré-rendue introuvable.");
  process.exit(1);
}

const urls = INDEXABLE_ROUTES.map(
  (route) => `  <url><loc>${new URL(route, SITE_URL).toString()}</loc></url>`,
).join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

await writeFile(join(OUT, "sitemap.xml"), sitemap, "utf8");
console.log(`[postbuild] 404.html et sitemap.xml écrits dans ${OUT}`);
