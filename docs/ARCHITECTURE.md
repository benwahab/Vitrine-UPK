# Architecture — site vitrine Univers PK

## 1. Principes

- Le site vitrine est un projet **autonome**. Il ne partage ni code, ni déploiement, ni
  configuration avec l'application UPK.
- `https://www.universpk.com` sert la vitrine. `https://universpk.com` continue de servir
  l'application UPK. Aucune redirection n'est créée entre les deux.
- Un Worker Cloudflare dédié nommé `vitrine-upk` sert le site et son endpoint de contact.
- Aucun dashboard, aucun espace de connexion, aucune base de données applicative.
- Les contenus vivent dans le dépôt, sous forme de fichiers TypeScript typés.

## 2. Stack retenue

| Choix                                               | Version | Rôle                                                        |
| --------------------------------------------------- | ------- | ----------------------------------------------------------- |
| React + React Router (mode framework, `ssr: false`) | 7.18.x  | Pages pré-rendues en HTML au build.                         |
| TypeScript strict                                   | 5.9.x   | Vérification statique stricte.                              |
| Vite                                                | 7.3.x   | Build dans `build/client`.                                  |
| Tailwind CSS                                        | 4.2.x   | Design system et jetons de thème.                           |
| Vitest + Testing Library                            | 5.1.x   | Tests unitaires du validateur, de l'API et du Worker.       |
| Playwright + axe-core                               | 1.66.x  | Parcours utilisateurs, responsive et accessibilité.         |
| Cloudflare Workers + Static Assets                  | —       | Sert les fichiers statiques et exécute `POST /api/contact`. |

Le monorepo de l'application UPK n'est pas reproduit : il n'y a qu'une application, un
`package.json` et une sortie de build.

## 3. Organisation des fichiers

```text
Vitrine-UPK/
├── functions/api/contact.ts     Logique POST /api/contact (validation, anti-spam, e-mail)
├── public/                      Logo, icônes, robots.txt, _headers, theme-init.js
├── scripts/postbuild.mjs        Génère 404.html et sitemap.xml après le build
├── src/
│   ├── worker.ts                Entrée du Worker Cloudflare vitrine-upk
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

## 5. Design system

- `src/styles/tokens.css` reprend la palette officielle de `packages/ui/src/tokens.css` de
  l'application UPK.
- `src/styles/app.css` mappe les variables dans Tailwind.
- Les boutons utilisent `bg-action` (`#C4002F` en thème clair) pour le contraste AA.
- Inter est servi localement en WOFF2.

## 6. Routage du Worker

```text
Requête entrante
  └─ Worker src/worker.ts
       ├─ /api/contact
       │    └─ handleContact() dans functions/api/contact.ts
       │         1. contrôle de l'origine et du type/taille du corps
       │         2. honeypot
       │         3. limitation KV (5 envois/heure/IP hachée)
       │         4. vérification Turnstile
       │         5. validation serveur
       │         6. envoi e-mail via le binding natif Cloudflare Email Service (`EMAIL`)
       └─ toutes les autres routes
            └─ binding ASSETS → build/client
```

Le Worker ne sert pas l'application UPK. Il n'a qu'un endpoint dynamique et des fichiers
statiques. Aucun message n'est écrit dans une base ou un fichier ; les journaux ne contiennent
que l'identifiant de requête, le statut et la durée.

Le navigateur n'affiche un succès qu'après une réponse positive de l'envoi serveur.

## 7. Variables et secrets

Voir `.env.example`, `docs/SECURITY.md` et `docs/DEPLOYMENT.md`. La clé publique
`VITE_TURNSTILE_SITE_KEY` est intégrée au build. Les secrets et variables d'exécution sont
configurés dans le Worker Cloudflare, jamais dans le dépôt.

## 8. Décisions d'architecture

| Décision                  | Motif                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------- |
| Pré-rendu statique        | Aucun serveur Node à maintenir, temps de réponse minimal, SEO complet.             |
| Worker avec Static Assets | Un seul Worker dédié sert le site et le formulaire ; pas de projet Pages distinct. |
| Pas de CMS ni dashboard   | Les contenus sont versionnés dans Git, conformément au cahier des charges.         |
| Un seul endpoint serveur  | Le formulaire est la seule fonctionnalité nécessitant du code serveur.             |
| Turnstile + honeypot + KV | Protection anti-abus sans CAPTCHA intrusif en usage normal.                        |
| Cloudflare Email Service  | Binding natif `EMAIL`, sans fournisseur tiers ni clé API e-mail.                   |

## 9. Limites connues

Cloudflare KV est éventuellement cohérent et ne fournit pas d'incrémentation atomique. La
limitation de fréquence est une barrière anti-abus pratique, pas un compteur strict face à des
requêtes simultanées. Le Worker échoue fermé (503) si KV est absent ou indisponible. Une
protection strictement atomique nécessiterait une décision distincte avant l'ajout d'un autre
service Cloudflare.
