/**
 * Post-traitement du build pour Cloudflare Pages :
 * - expose la page 404 pré-rendue à la racine (Pages sert 404.html avec un vrai statut 404) ;
 * - génère sitemap.xml sur le domaine canonique.
 */

import { copyFile, readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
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

/**
 * React Router écrit le contexte d'hydratation dans des scripts inline : la CSP de
 * `_headers` doit donc autoriser leur empreinte exacte, sinon le navigateur bloque
 * l'hydratation et la page reste inerte.
 */
async function collectHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return collectHtmlFiles(path);
      return entry.name.endsWith(".html") ? [path] : [];
    }),
  );
  return files.flat();
}

const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;
const hashes = new Set();

for (const file of await collectHtmlFiles(OUT)) {
  const html = await readFile(file, "utf8");
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const body = match[1];
    if (!body.trim()) continue;
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
}

const headersPath = join(OUT, "_headers");
const headers = await readFile(headersPath, "utf8");
const scriptSrc = "script-src 'self' https://challenges.cloudflare.com";

if (!headers.includes(scriptSrc)) {
  console.error("[postbuild] directive script-src inattendue dans _headers.");
  process.exit(1);
}

await writeFile(
  headersPath,
  headers.replace(
    scriptSrc,
    `script-src 'self' ${[...hashes].join(" ")} https://challenges.cloudflare.com`,
  ),
  "utf8",
);

console.log(
  `[postbuild] 404.html et sitemap.xml écrits dans ${OUT} ; ${hashes.size} empreintes de scripts inline ajoutées à la CSP`,
);
