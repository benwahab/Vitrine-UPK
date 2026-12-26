# SEO — site vitrine Univers PK

## 1. Domaine canonique

- Canonique : **`https://www.universpk.com`**.
- `https://universpk.com` n'est **jamais** déclaré comme canonique par le site vitrine : ce
  domaine sert l'application UPK.
- Toutes les pages déclarent `<link rel="canonical">` en absolu, construit par
  `src/lib/seo.ts` (`SITE_URL`).

## 2. Métadonnées par page

Chaque route définit son titre, sa description et sa canonique via `pageSeo()` :

| Page                | Titre                                                       |
| ------------------- | ----------------------------------------------------------- |
| `/`                 | `Univers PK — Le numérique qui rapproche les opportunités.` |
| `/a-propos`         | `À propos \| Univers PK`                                    |
| `/activites`        | `Nos activités \| Univers PK`                               |
| `/solutions`        | `Nos solutions \| Univers PK`                               |
| `/realisations`     | `Réalisations \| Univers PK`                                |
| `/actualites`       | `Actualités \| Univers PK`                                  |
| `/contact`          | `Contact \| Univers PK`                                     |
| `/mentions-legales` | `Mentions légales \| Univers PK` (`noindex`)                |
| `*`                 | `Page introuvable \| Univers PK` (`noindex`)                |

Chaque page possède un seul `<h1>`, puis une hiérarchie `h2`/`h3` cohérente.

Le français est sans préfixe ; l'anglais et l'arabe ont leurs propres adresses (`/en`, `/ar`).
Chaque page déclare sa canonique et les alternatives `hreflang` (`src/lib/seo.ts`).

## 3. Open Graph et Twitter

Chaque page expose :

- `og:type`, `og:site_name`, `og:locale` (`fr_FR`), `og:title`, `og:description`, `og:url` ;
- `og:image` (`/og-default.png`, 1200×630), `og:image:width`, `og:image:height`, `og:image:alt` ;
- `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`.

L'image `public/og-default.png` a été générée à partir du logo officiel et de l'accroche.

## 4. Sitemap

`scripts/postbuild.mjs` génère `build/client/sitemap.xml` avec les seules pages indexables :

`/`, `/a-propos`, `/activites`, `/solutions`, `/realisations`, `/actualites`, `/contact`.

Chaque page y figure en français, sous `/en` et sous `/ar`.

Les pages légales en attente et la 404 en sont exclues (`noindex`).

## 5. Robots

`public/robots.txt` :

```text
User-agent: *
Allow: /

Sitemap: https://www.universpk.com/sitemap.xml
```

## 6. URLs et redirections

- URLs propres, sans paramètre, sans extension ; préfixes `/en` et `/ar` pour les traductions.
- Pas de slash final superflu (React Router normalise).
- Aucune redirection entre `www` et l'apex : les deux servent des applications différentes.
- Les URL inconnues renvoient `404.html` avec un statut HTTP 404.

## 7. Données structurées

Aucune donnée structurée `LocalBusiness` ou `Organization` n'est publiée pour l'instant :
elle exigerait des informations vérifiées (adresse, téléphone, immatriculation) qui ne sont
pas encore confirmées.

À ajouter dès que le propriétaire aura fourni ces éléments :

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Univers PK",
  "url": "https://www.universpk.com",
  "logo": "https://www.universpk.com/logo/upk-logo.png",
  "email": "<adresse confirmée>",
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "NE",
    "addressLocality": "<ville confirmée>"
  }
}
```

## 8. Performance et indexation

- Pages pré-rendues en HTML : le contenu est présent sans exécution JavaScript.
- Un seul fichier de police (WOFF2, sous-ensemble latin, ~48 Ko).
- CSS unique (~28 Ko) et JavaScript minimal.
- Images : logo PNG officiel et icônes ; aucune image décorative lourde.
- `_headers` applique un cache long et immuable sur `/assets/*`.

## 9. Suivi

- Aucun outil d'analyse d'audience n'est installé : pas de cookie, pas de bandeau de
  consentement artificiel.
- Si une mesure d'audience est ajoutée plus tard, elle devra être documentée dans
  `docs/SECURITY.md` et la politique de confidentialité, et un consentement devra être mis en
  place si nécessaire.

## 10. À faire avant la mise en ligne

1. Déclarer le site dans Google Search Console et Bing Webmaster Tools (propriété
   `https://www.universpk.com`).
2. Soumettre `https://www.universpk.com/sitemap.xml`.
3. Vérifier que `universpk.com` (application) n'est pas impacté dans les outils de recherche.
4. Mesurer Lighthouse sur la version publiée et consigner les résultats réels.
5. Compléter les données structurées lorsque les coordonnées seront confirmées.
