# Architecture — site vitrine Univers PK

## 1. Principes

- Le site vitrine est un projet **autonome**. Il ne partage ni code, ni déploiement, ni
  dépendance avec l'application UPK.
- `https://www.universpk.com` sert le site vitrine. `https://universpk.com` continue de servir
  l'application UPK. Aucune redirection n'est créée entre les deux.
- Aucun dashboard, aucun espace de connexion, aucune base de données applicative.
- Les contenus vivent dans le dépôt, sous forme de fichiers TypeScript typés.

## 2. Stack retenue

| Choix                                               | Version | Justification                                                                                                                      |
| --------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| React + React Router (mode framework, `ssr: false`) | 7.18.x  | Pages pré-rendues en HTML au build : aucun serveur Node en production, SEO complet, une seule techno pour les pages et le routage. |
| TypeScript strict                                   | 5.9.x   | `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `verbatimModuleSyntax`.                                                    |
| Vite                                                | 7.3.x   | Build rapide, sortie statique directement exploitable par Cloudflare Pages.                                                        |
| Tailwind CSS                                        | 4.2.x   | Jetons de design exposés en variables CSS, aucune duplication de couleurs.                                                         |
| Vitest + Testing Library                            | 5.1.x   | Tests unitaires du validateur et de la fonction de contact.                                                                        |
| Playwright + axe-core                               | 1.66.x  | Parcours utilisateurs, responsive, accessibilité automatisée.                                                                      |
| Cloudflare Pages Functions                          | —       | Un seul endpoint (`/api/contact`) pour l'envoi d'e-mails côté serveur.                                                             |

Le monorepo de l'application UPK n'est pas reproduit : il n'y a qu'une application, un
`package.json` et une sortie de build.

## 3. Organisation des fichiers

```text
Vitrine-UPK/
├── functions/api/contact.ts     Endpoint POST /api/contact (validation, anti-spam, envoi)
├── public/                      Fichiers servis tels quels (logo, icônes, robots.txt, _headers)
│   └── theme-init.js            Application du thème avant le premier rendu
├── scripts/postbuild.mjs        Génère 404.html et sitemap.xml après le build
├── src/
│   ├── components/              Composants d'interface réutilisables
│   ├── content/                 Contenus éditoriaux (site, activités, solutions, projets, actualités)
│   ├── layouts/site-layout.tsx  En-tête, contenu principal, pied de page, lien d'évitement
│   ├── lib/                     SEO, validation du formulaire
│   ├── routes/                  Une page par route
│   ├── styles/                  app.css (Tailwind + thème) et tokens.css (palette)
│   ├── types/content.ts         Types des contenus
│   ├── root.tsx                 Document HTML, métadonnées par défaut, frontière d'erreur
│   └── routes.ts                Table des routes
├── tests/unit/                  Tests Vitest
├── tests/e2e/                   Tests Playwright
└── docs/                        Documentation du projet
```

## 4. Pages et routes

| Route               | Fichier                       | Rôle                                                           |
| ------------------- | ----------------------------- | -------------------------------------------------------------- |
| `/`                 | `routes/home.tsx`             | Accueil : accroche, activités, solutions, réalisation, contact |
| `/a-propos`         | `routes/a-propos.tsx`         | Mission, vision, approche                                      |
| `/activites`        | `routes/activites.tsx`        | Domaines d'intervention                                        |
| `/solutions`        | `routes/solutions.tsx`        | Modules disponibles de la plateforme UPK                       |
| `/realisations`     | `routes/realisations.tsx`     | Projets avec état d'avancement                                 |
| `/actualites`       | `routes/actualites.tsx`       | Actualités (état vide assumé tant qu'aucune n'est publiée)     |
| `/contact`          | `routes/contact.tsx`          | Formulaire et coordonnées                                      |
| `/mentions-legales` | `routes/mentions-legales.tsx` | En attente des informations légales (`noindex`)                |
| `/confidentialite`  | `routes/confidentialite.tsx`  | Données traitées par le formulaire                             |
| `*`                 | `routes/not-found.tsx`        | Page 404 (`noindex`)                                           |

Toutes les routes publiques sont pré-rendues au build dans `build/client`. La page 404 est
copiée en `build/client/404.html` par `scripts/postbuild.mjs`, ce qui permet à Cloudflare Pages
de renvoyer un vrai statut HTTP 404.

## 5. Design system

- `src/styles/tokens.css` contient la palette officielle (thèmes clair et sombre) reprise de
  `packages/ui/src/tokens.css` de l'application UPK.
- `src/styles/app.css` mappe ces variables dans `@theme` Tailwind : `bg-surface`, `text-ink`,
  `bg-action`, `text-brand-text`, `border-line`, etc.
- `bg-brand` (`#FF1744`) reste réservé aux aplats décoratifs. Les boutons utilisent
  `bg-action` (`#C4002F` en thème clair) car le rouge vif avec texte blanc ne dépasse pas le
  ratio de contraste AA (3,85:1). Voir `docs/AUDIT_PHASE1.md` §3 et `docs/SECURITY.md` §7.
- Inter est servi en un seul fichier WOFF2 (sous-ensemble latin), déclaré dans `app.css`.

## 6. Formulaire de contact

```text
Navigateur (React)
  └─ validation locale (src/lib/contact-validation.ts)
       └─ POST /api/contact  (JSON, même origine)
            └─ functions/api/contact.ts
                 1. contrôle de l'origine
                 2. contrôle du type et de la taille du corps (16 Ko)
                 3. champ piège (honeypot) : succès silencieux, aucun envoi
                 4. limitation de fréquence (KV, 5 envois / heure / IP hachée)
                 5. vérification Turnstile (siteverify)
                 6. validation serveur (même module que le navigateur)
                 7. envoi e-mail via fournisseur HTTP (Resend ou Brevo)
                       ou binding natif `EMAIL` si déployé sur un Worker
                 8. réponse JSON : 200, 400, 403, 413, 415, 429, 502, 503
```

Aucune donnée de message n'est écrite sur disque, en base ou dans les journaux. Les journaux
contiennent uniquement `requestId`, statut HTTP et durée.

Le navigateur n'affiche un succès qu'après une réponse HTTP 200 du serveur.

## 7. Variables d'environnement

Voir `.env.example`. Les valeurs réelles sont des secrets Cloudflare ; aucune ne doit être
présente dans le JavaScript public, hormis `VITE_TURNSTILE_SITE_KEY` (clé publique).

## 8. Décisions d'architecture

| Décision                          | Motif                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Pré-rendu statique plutôt que SSR | Aucun serveur à maintenir, temps de réponse minimal, SEO identique.                                   |
| Pas de CMS ni de dashboard        | Exigence du cahier des charges ; les contenus sont versionnés dans Git.                               |
| Un seul endpoint serveur          | Le formulaire est la seule fonctionnalité nécessitant du code serveur.                                |
| Turnstile + honeypot + KV         | Protection proportionnée, sans CAPTCHA intrusif en usage normal.                                      |
| Fournisseur e-mail HTTP           | Les Pages Functions ne supportent pas le binding `send_email` (sous-ensemble de bindings uniquement). |
