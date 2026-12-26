# AGENTS.md — Vitrine UPK

Mémoire de travail pour toute IA intervenant sur ce dépôt. Complète `docs/AUDIT_PHASE1.md`.

## Règles absolues

- Dépôt unique : `benwahab/Vitrine-UPK`, branche `main` **exclusivement**. Aucune branche, aucune PR.
- Ne jamais modifier `benwahab/UPK` (application) : ni code, ni auth, ni base, ni DNS de production.
- `https://universpk.com` = application UPK. `https://www.universpk.com` = vitrine. Aucune redirection entre les deux.
- Tableau de bord uniquement à la racine de `https://admin.universpk.com` (aucun chemin `/admin`).
- Aucun stockage des messages de contact.
- Ne jamais inventer une information institutionnelle (date, fondateur, téléphone, e-mail, client, chiffre, certification).
- Ne jamais déclarer un test réussi sans l'avoir exécuté, ni un site publié sans vérification.
- Toute mutation Cloudflare (DNS, domaine, Worker, Pages) exige une autorisation explicite du propriétaire.

## État

- Phase 1 (audit) : terminée — `docs/AUDIT_PHASE1.md`.
- Phases 2 à 6 : réalisées (fondation, design system, pages, formulaire, SEO de base).
  Détail et tâches restantes : `docs/AI_HANDOFF.md`.
- CI GitHub Actions verte (typecheck, lint, format, tests unitaires, build, e2e).
- Lighthouse 12 sur le build local : accueil mobile 95/100/100/100, desktop 100/100/100/100,
  contact mobile 96/100/100/100, CLS 0.
- Langage visuel refondu le 24/12/2026 (halo orange, pastille de navigation, bento, panneau
  clair, bandeau « lever de soleil »). Thème sombre par défaut. Voir `docs/ARCHITECTURE.md` §5.
- La CI publie le Worker `vitrine-upk` à chaque push sur `main`.
- Tableau de bord (code dans `src/admin/`, API sous `/api/` sur `admin.universpk.com`) : contenus
  dans la base D1, médias dans R2, mode maintenance, connexion par code e-mail.

## Commandes

- `npm run dev` — serveur local (5173).
- `npm run typecheck` / `npm run lint` / `npm test` — contrôles.
- `npm run build` — vitrine + tableau de bord (`build/client/_admin`) + `404.html` + `sitemap.xml`.
- `npm run dev:admin` — interface du tableau de bord seule.
- `npm run e2e` — Playwright (desktop + mobile, axe-core inclus).

## Pièges constatés

- Les Pages Functions ne supportent **pas** le binding `send_email` (sous-ensemble de bindings
  uniquement). L'endpoint utilise donc une API HTTP (`EMAIL_PROVIDER=resend|brevo`).
- `@fontsource-variable/inter` embarque 8 sous-ensembles : n'importer que
  `files/inter-latin-wght-normal.woff2` via `@font-face` dans `src/styles/app.css`.
- L'alias `~/*` doit être déclaré à la fois dans `tsconfig.json`, `vite.config.ts` et
  `vitest.config.ts`.
- `wrangler` n'est pas une dépendance du projet (son peer optionnel `vitest` casse `npm ci`
  selon la version de npm) : l'utiliser via `npx wrangler`.
- `public/theme-init.js` force le thème sombre par défaut : ne pas réintroduire
  `prefers-color-scheme`, le thème clair est un choix explicite du visiteur.
- Un SVG sans attributs `width`/`height` provoque un CLS important (0,19 mesuré) : toujours
  donner les dimensions intrinsèques, même quand le CSS fixe la taille.
- Le bandeau `.cta-sunrise` et le bouton blanc posé dessus sont les seules couleurs en dur ;
  partout ailleurs, passer par les jetons de `tokens.css`.
- Le dépôt distant est au format d'objet **SHA-256** : `actions/checkout` échoue
  (`fatal: mismatched algorithms`). Les workflows font un `git clone` explicite.
- Les boutons utilisent `bg-action` (`#C4002F`) et non `bg-brand` : `#FF1744` + texte blanc ne
  passe pas le contraste AA (vérifié par axe-core dans les tests e2e).

## Identité visuelle (source : `packages/ui/src/tokens.css` d'UPK)

- Clair : fond `#FFFFFF`, texte `#0B0B0C`, principal `#FF1744`, texte accentué `#C4002F`, secondaire `#F3F4F6`, texte secondaire `#5B6470`, bordures `#E4E6EA`, champs `#CDD1D7`.
- Sombre : fond `#0B0B0C`, texte `#FFFFFF`, principal `#FF6B35`, secondaire `#1F1F21`, texte secondaire `#A1A1A6`, bordures `#2A2A2C`, champs `#3A3A3D`, carte `#151516`.
- `#FF1744` sur blanc = 3,85:1 → réservé aux aplats et éléments non textuels. Texte rouge = `#C4002F` (6,20:1).
- Ne pas utiliser `packages/ui/src/tokens.ts` (vestige avec un vert OKLCH) ni l'orange d'authentification `#E45B35`.
- Logo officiel : `upk-logo.png` (432 × 184, raster, transparent). Ne pas recolorer ni redessiner. Aucun SVG fourni à ce jour.
- Inter est déclarée par UPK mais jamais chargée (aucun `@font-face`). Décision vitrine : auto-héberger Inter en woff2.

## Faits vérifiés sur l'infrastructure

- `www.universpk.com` est actuellement une _custom domain_ du Worker `upk` (production) : la bascule vers Pages est une mutation de production.
- Aucun projet Cloudflare Pages n'existe (compte `e354b8c45c7d099a846d530af7e84014`, zone `universpk.com`).
- Email Routing Cloudflare actif (MX `route1/2/3.mx.cloudflare.net`), SPF `~all`, DMARC `p=reject`, aucun CAA.
- UPK déclare déjà un binding `send_email` avec l'expéditeur `no-reply@universpk.com`.
- Seul contact public constaté dans UPK : `universpk1@gmail.com`.
- Le jeton Cloudflare disponible ne permet pas la lecture des enregistrements DNS.
