# Vitrine-UPK — site corporate d'Univers PK

Site vitrine corporate d'Univers PK, indépendant de l'application UPK.

- Vitrine : `https://www.universpk.com`
- Application UPK (existante, non concernée par ce dépôt) : `https://universpk.com`

## Stack

React 19 · React Router 7 (mode framework, `ssr: false`, pages pré-rendues) · Vite 7 ·
TypeScript strict · Tailwind CSS 4 · **Cloudflare Worker autonome** avec Static Assets.

Le Worker porte le nom `vitrine-upk`. Il sert les pages statiques et exécute uniquement
`POST /api/contact`. Il ne partage aucune configuration avec le Worker de l'application UPK.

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
| `npx wrangler dev`     | Prévisualisation locale du Worker et de ses assets               |
| `npx wrangler deploy`  | Déploiement du Worker (action autorisée uniquement)              |

## Structure

```text
functions/api/contact.ts   Logique serveur du formulaire (validation, anti-spam, e-mail)
public/                    Logo, icônes, robots.txt, _headers, theme-init.js
src/worker.ts              Entrée du Worker vitrine-upk
src/components/            Composants d'interface
src/content/               Contenus éditoriaux (aucun CMS, aucun dashboard)
src/lib/                   SEO, validation du formulaire
src/routes/                Pages
src/styles/                tokens.css (palette officielle) et app.css (thème Tailwind)
tests/unit, tests/e2e      Tests
docs/                      Documentation projet
wrangler.toml               Configuration du Worker et de ses Static Assets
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

Le code du Worker indépendant et son routage local sont présents. Aucune publication en
production ni mutation de domaine n'a été effectuée. Le namespace KV, les secrets du formulaire
et le raccordement GitHub/Cloudflare restent à configurer. Le domaine `www.universpk.com`
reste actuellement associé à l'application existante jusqu'à une opération séparée autorisée.

## Règles du projet

- Branche `main` uniquement.
- Aucune modification de l'application UPK (`benwahab/UPK`).
- Aucune redirection entre l'apex et `www`.
- Aucun dashboard, aucun stockage des messages de contact.
- Aucune information institutionnelle inventée.
- Aucun déploiement ni changement de domaine sans autorisation explicite.
