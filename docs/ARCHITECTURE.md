# Architecture — site vitrine Univers PK

## 1. Principes

- Le site vitrine est un projet **autonome**. Il ne partage ni code, ni déploiement, ni
  configuration avec l'application UPK.
- `https://www.universpk.com` sert la vitrine. `https://universpk.com` continue de servir
  l'application UPK. Aucune redirection n'est créée entre les deux.
- Un Worker Cloudflare dédié nommé `vitrine-upk` sert le site et son endpoint de contact.
- `https://admin.universpk.com` sert le tableau de bord, par le même Worker.
- Les contenus par défaut sont en TypeScript ; le tableau de bord peut les remplacer (base D1,
  médias R2).

## 2. Stack retenue

| Choix                                               | Version | Rôle                                                  |
| --------------------------------------------------- | ------- | ----------------------------------------------------- |
| React + React Router (mode framework, `ssr: false`) | 7.18.x  | Pages pré-rendues en HTML au build.                   |
| TypeScript strict                                   | 5.9.x   | Vérification statique stricte.                        |
| Vite                                                | 7.3.x   | Build dans `build/client`.                            |
| Tailwind CSS                                        | 4.2.x   | Design system et jetons de thème.                     |
| Vitest + Testing Library                            | 5.1.x   | Tests unitaires du validateur, de l'API et du Worker. |
| Playwright + axe-core                               | 1.66.x  | Parcours utilisateurs, responsive et accessibilité.   |
| Cloudflare Workers + Static Assets                  | —       | Sert les fichiers statiques et exécute les API.       |

Le monorepo de l'application UPK n'est pas reproduit : il n'y a qu'une application, un
`package.json` et une sortie de build.

## 3. Organisation des fichiers

```text
Vitrine-UPK/
├── functions/api/contact.ts     Logique POST /api/contact (validation, anti-spam, e-mail)
├── functions/api/admin*.ts      API du tableau de bord et connexion par code
├── _admin/index.html            Page d'entrée du tableau de bord
├── migrations/                  Schéma D1
├── public/                      Logo, icônes, robots.txt, _headers, theme-init.js
├── scripts/postbuild.mjs        Génère 404.html et sitemap.xml après le build
├── src/
│   ├── worker.ts                Entrée du Worker Cloudflare vitrine-upk
│   ├── admin/                   Tableau de bord
│   ├── components/              Composants d'interface réutilisables
│   ├── content/                 Contenus éditoriaux versionnés dans Git
│   ├── layouts/                  Structure commune du site
│   ├── lib/                     SEO et validation du formulaire
│   ├── routes/                  Une page par route
│   ├── styles/                  app.css et tokens.css
│   └── root.tsx, routes.ts      Document HTML et table des routes
├── tests/unit/                  Tests Vitest
├── tests/e2e/                   Tests Playwright
├── wrangler.toml                Configuration Worker + Static Assets
└── docs/                        Documentation du projet
```

## 4. Pages et routes

| Route               | Fichier                       | Rôle                               |
| ------------------- | ----------------------------- | ---------------------------------- |
| `/`                 | `routes/home.tsx`             | Accueil                            |
| `/a-propos`         | `routes/a-propos.tsx`         | Mission, vision, approche          |
| `/activites`        | `routes/activites.tsx`        | Domaines d'intervention            |
| `/solutions`        | `routes/solutions.tsx`        | Solutions numériques               |
| `/realisations`     | `routes/realisations.tsx`     | Projets et réalisations documentés |
| `/actualites`       | `routes/actualites.tsx`       | Actualités                         |
| `/contact`          | `routes/contact.tsx`          | Formulaire et coordonnées          |
| `/mentions-legales` | `routes/mentions-legales.tsx` | Informations légales à confirmer   |
| `/confidentialite`  | `routes/confidentialite.tsx`  | Données traitées                   |
| `*`                 | `routes/not-found.tsx`        | Page 404                           |

Les routes publiques sont pré-rendues dans `build/client`. La page `404.html` est produite par
`scripts/postbuild.mjs` et servie par le comportement `not_found_handling = "404-page"` des
Static Assets Cloudflare.

### Langues

Le français est servi sans préfixe, l'anglais sous `/en` et l'arabe (de droite à gauche) sous
`/ar`, toutes les pages étant pré-rendues. Les traductions sont dans `src/lib/translations.ts`,
indexées par le texte français. `public/theme-init.js` suit la langue du téléphone à la première
visite. En anglais et en arabe, un contenu du tableau de bord n'est utilisé que s'il est saisi
dans cette langue (sauf les actualités).

## 5. Design system

### 5.1. Jetons et thèmes

- `src/styles/tokens.css` contient la palette officielle (thèmes clair et sombre) reprise de
  `packages/ui/src/tokens.css` de l'application UPK, plus les jetons propres à la vitrine
  (halo, filet, verre, rayon de pastille).
- `src/styles/app.css` mappe ces variables dans `@theme` Tailwind : `bg-surface`, `text-ink`,
  `bg-action`, `text-brand-text`, `border-hairline`, `bg-card`, etc.
- `bg-brand` (`#FF1744`) reste réservé aux aplats décoratifs. Les boutons utilisent
  `bg-action` (`#C4002F` en thème clair, `#FF6B35` en thème sombre) car le rouge vif avec texte
  blanc ne dépasse pas le ratio de contraste AA (3,85:1). Voir `docs/AUDIT_PHASE1.md` §3 et
  `docs/SECURITY.md` §7.
- Inter est servi en un seul fichier WOFF2 (sous-ensemble latin), préchargé depuis `root.tsx`.

### 5.2. Langage visuel

Le site applique un langage de page d'accueil technique et sombre, cohérent avec la couleur
principale sombre d'UPK (`#FF6B35`) et son fond `#0B0B0C` :

| Élément             | Mise en œuvre                                                             |
| ------------------- | ------------------------------------------------------------------------- |
| Fond                | `#0B0B0C` avec halo orange (`.ambient-glow`) et trame (`.grid-veil`)      |
| Navigation          | pastille flottante en verre (`.nav-shell`), CTA en pastille               |
| Titres              | centrés, `letter-spacing` négatif (`.display-title`)                      |
| Libellés de section | pastille avec point d'accent (`.eyebrow-pill`)                            |
| Cartes              | bento arrondi, dégradé chaud, halo au survol (`.bento`)                   |
| Rupture de rythme   | panneau clair crème (`.panel-light`) qui redéfinit localement les jetons  |
| Appel au contact    | bandeau dégradé « lever de soleil » (`.cta-sunrise`)                      |
| Visuels d'ambiance  | circuits (`circuit-hero.tsx`) et globe Afrique/Niger (`africa-globe.tsx`) |

Le thème **sombre est le thème par défaut** (décision du 23/12/2026) : c'est le rendu de
référence. Le thème clair reste disponible via le sélecteur du bandeau et conserve les jetons
clairs d'UPK. `public/theme-init.js` applique le thème avant le premier rendu pour éviter tout
scintillement ; il ne dépend plus de `prefers-color-scheme`.

Le panneau `.panel-light` fonctionne en redéfinissant les variables CSS sur son sous-arbre :
les composants Tailwind (`bg-card`, `text-ink`, `border-hairline`…) s'y adaptent sans variante
supplémentaire.

### 5.3. Composants

| Composant              | Rôle                                                                 |
| ---------------------- | -------------------------------------------------------------------- |
| `announcement-bar.tsx` | bandeau d'information, lien vers l'application                       |
| `header.tsx`           | pastille de navigation, menu mobile, CTA                             |
| `footer.tsx`           | plan du site, coordonnées, mentions légales, halo                    |
| `africa-globe.tsx`     | globe précalculé (Natural Earth via world-atlas), Niger mis en avant |
| `circuit-hero.tsx`     | puce centrale et circuits animés                                     |
| `word-reveal.tsx`      | titres révélés mot à mot                                             |
| `intro.tsx`            | ouverture avec le logo, une fois par visite                          |
| `card.tsx`             | `Card`, `CardTitle`, `CardText`, `CardMedia`, `Badge`                |
| `button.tsx`           | boutons en pastille (`primary`, `secondary`, `ghost`)                |
| `section.tsx`          | `Section`, `SectionHeading` (alignement gauche ou centré)            |
| `page-hero.tsx`        | en-tête de page interne avec halo                                    |

Aucune police, image ou feuille de style n'est chargée depuis un domaine tiers.

### 5.4. Mouvement

Le site est animé sans bibliothèque : tout repose sur des transitions et des animations CSS
pilotées par le compositeur (`transform`, `opacity`), jamais par des écouteurs de défilement.

| Effet                    | Mise en œuvre                                                             | Coût                   |
| ------------------------ | ------------------------------------------------------------------------- | ---------------------- |
| Entrée du héros          | `.hero-in` + `--hero-delay` (pastille, titre, texte, boutons, sphère)     | 1 animation, 1,1 s     |
| Révélation au défilement | `.reveal`, `animation-timeline: view()` (aucun JavaScript)                | 0 octet de JS          |
| Échelonnement            | `.reveal-d1`, `.reveal-d2` décalent la plage de la timeline               | —                      |
| Circuits et globe        | impulsions SVG, halo du Niger, montée du globe au défilement              | SVG + CSS              |
| Faisceau du héros        | `.hero-beam`, dégradé flouté qui balaie lentement                         | désactivé sous 640 px  |
| Bandeau défilant         | `.marquee` / `.marquee-track`, deux copies, translation de −50 %          | pause au survol        |
| Changement de page       | View Transitions de React Router (`viewTransition` sur les liens du menu) | natif, sans dépendance |

Deux garde-fous de performance :

- **Titre du héros sur mobile** : son animation est désactivée (`animation: none`) parce que
  tout délai d'opacité sur le plus grand élément de contenu repousse le LCP mesuré. Le reste du
  héros s'anime normalement.
- **`prefers-reduced-motion`** : les révélations sont placées dans un `@media (prefers-reduced-motion: no-preference)`
  et la règle globale neutralise toute animation restante. Sans support de `animation-timeline`,
  aucun bloc n'est masqué : le contenu reste visible, l'animation est un enrichissement.

Les durées et la courbe sont centralisées dans `src/styles/tokens.css`
(`--motion-ease`, `--motion-fast`, `--motion-base`, `--motion-slow`).

## 6. Routage du Worker

```text
admin.universpk.com
  ├─ /                 page du tableau de bord (build/client/_admin)
  ├─ /api/*            API du tableau de bord (connexion, contenus, médias, maintenance)
  ├─ /media/*          aperçu des médias
  ├─ /assets/*, /robots.txt, /favicon.ico
  └─ autres chemins    404

www.universpk.com
  ├─ /api/public/content   contenus publiés (D1)
  ├─ /api/contact          formulaire (origine, honeypot, KV, Turnstile, e-mail)
  ├─ /media/*              médias (R2)
  ├─ /_admin*              404
  └─ autres chemins        binding ASSETS
```

Toutes les requêtes passent d'abord par le Worker (`run_worker_first` dans `wrangler.toml`),
sauf `/assets/*`, `/icons/*`, `/logo/*` et `/theme-init.js`. Le mode maintenance couvre donc
toutes les pages, les API et les médias de la vitrine, pas le tableau de bord. Si la base D1 est
indisponible, les pages statiques restent servies et les API et médias répondent 503. Aucun
message de contact n'est écrit dans une base.

## 7. Variables et secrets

Voir `.env.example`, `docs/SECURITY.md` et `docs/DEPLOYMENT.md`. La clé publique
`VITE_TURNSTILE_SITE_KEY` est intégrée au build. Les secrets et variables d'exécution sont
configurés dans le Worker Cloudflare, jamais dans le dépôt.

## 8. Décisions d'architecture

| Décision                  | Motif                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------- |
| Pré-rendu statique        | Aucun serveur Node à maintenir, temps de réponse minimal, SEO complet.             |
| Worker avec Static Assets | Un seul Worker dédié sert le site et le formulaire ; pas de projet Pages distinct. |
| Tableau de bord séparé    | Build Vite distinct, servi à la racine de `admin.universpk.com`.                   |
| Turnstile + honeypot + KV | Protection anti-abus sans CAPTCHA intrusif en usage normal.                        |
| Cloudflare Email Service  | Binding natif `EMAIL`, sans fournisseur tiers ni clé API e-mail.                   |

## 9. Limites connues

Cloudflare KV est éventuellement cohérent et ne fournit pas d'incrémentation atomique. La
limitation de fréquence est une barrière anti-abus pratique, pas un compteur strict face à des
requêtes simultanées. Le Worker échoue fermé (503) si KV est absent ou indisponible. Une
protection strictement atomique nécessiterait une décision distincte avant l'ajout d'un autre
service Cloudflare.
