# Vitrine UPK — site corporate d'Univers PK

Site vitrine corporate d'Univers PK, indépendant de l'application UPK.

- Vitrine : `https://www.universpk.com`
- Application UPK (existante, non concernée par ce dépôt) : `https://universpk.com`

## Stack

React 19 · React Router 7 (mode framework, `ssr: false`, pages pré-rendues) · Vite 7 ·
TypeScript strict · Tailwind CSS 4 · Cloudflare Pages + une Pages Function pour le formulaire.

## Démarrage

```bash
npm ci
cp .env.example .env   # facultatif en développement
npm run dev            # http://localhost:5173
```

## Commandes

| Commande               | Rôle                                                             |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Serveur de développement                                         |
| `npm run build`        | Build statique dans `build/client` (+ `404.html`, `sitemap.xml`) |
| `npm run typecheck`    | Génération des types de routes + `tsc --noEmit`                  |
| `npm run lint`         | ESLint                                                           |
| `npm run format:check` | Vérification Prettier                                            |
| `npm test`             | Tests unitaires (Vitest)                                         |
| `npm run e2e`          | Tests Playwright (desktop + mobile)                              |
| `npm run preview`      | Prévisualisation du build                                        |

## Structure

```text
functions/api/contact.ts   Endpoint du formulaire (validation, anti-spam, envoi e-mail)
public/                    Logo, icônes, robots.txt, _headers, theme-init.js
src/components/            Composants d'interface
src/content/               Contenus éditoriaux (aucun CMS, aucun dashboard)
src/lib/                   SEO, validation du formulaire
src/routes/                Pages
src/styles/                tokens.css (palette officielle) et app.css (thème Tailwind)
tests/unit, tests/e2e      Tests
docs/                      Documentation projet
```

## Documentation

- [Audit Phase 1](docs/AUDIT_PHASE1.md) — analyse de l'application UPK, palette réelle, risques
- [Architecture](docs/ARCHITECTURE.md)
- [Sécurité](docs/SECURITY.md)
- [Déploiement](docs/DEPLOYMENT.md)
- [SEO](docs/SEO.md)
- [Contenus](docs/CONTENT.md)
- [Tests](docs/TESTING.md)
- [Reprise du projet](docs/AI_HANDOFF.md)

## État

Phases 1 à 6 réalisées (audit, fondation, design system, pages, formulaire, SEO de base).
Aucune mise en production n'a été effectuée : l'association de `www.universpk.com` et les
secrets d'envoi d'e-mail attendent l'autorisation et les informations du propriétaire.

## Règles du projet

- Branche `main` uniquement.
- Aucune modification de l'application UPK (`benwahab/UPK`).
- Aucune redirection entre l'apex et `www`.
- Aucun dashboard, aucun stockage des messages de contact.
- Aucune information institutionnelle inventée.
