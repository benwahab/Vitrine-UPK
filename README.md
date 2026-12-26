# Vitrine-UPK — site corporate d'Univers PK

Site vitrine corporate d'Univers PK et son tableau de bord, indépendants de l'application UPK.

- Vitrine : `https://www.universpk.com`
- Tableau de bord : `https://admin.universpk.com`
- Application UPK (existante, non concernée par ce dépôt) : `https://universpk.com`

## Stack

React 19 · React Router 7 (mode framework, `ssr: false`, pages pré-rendues) · Vite 7 ·
TypeScript strict · Tailwind CSS 4 · **Cloudflare Worker autonome** avec Static Assets.

Le Worker porte le nom `vitrine-upk`. Il sert les pages statiques, le formulaire
(`POST /api/contact`), les contenus publiés, les médias et le tableau de bord (base D1,
stockage R2). Il ne partage aucune configuration avec le Worker de l'application UPK.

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
| `npm run dev:admin`    | Interface du tableau de bord seule (sans API)                    |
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
functions/api/admin*.ts    API du tableau de bord et connexion par code e-mail
_admin/index.html          Page d'entrée du tableau de bord
migrations/                Schéma de la base D1
public/                    Logo, icônes, robots.txt, _headers, theme-init.js
src/worker.ts              Entrée du Worker vitrine-upk
src/components/            Composants d'interface
src/admin/                 Tableau de bord (admin.universpk.com)
src/content/               Contenus par défaut du site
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

La vitrine et le tableau de bord sont publiés par la CI à chaque mise à jour de `main`.
Détail et tâches restantes : [Reprise du projet](docs/AI_HANDOFF.md).

## Règles du projet

- Branche `main` uniquement.
- Aucune modification de l'application UPK (`benwahab/UPK`).
- Aucune redirection entre l'apex et `www`.
- Le tableau de bord n'existe que sur `admin.universpk.com` ; aucun chemin `/admin`.
- Aucun stockage des messages de contact.
- Aucune information institutionnelle inventée.
- Aucun déploiement ni changement de domaine sans autorisation explicite.
