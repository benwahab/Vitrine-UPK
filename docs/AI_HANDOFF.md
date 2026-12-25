# AI_HANDOFF — état du projet vitrine Univers PK

Document destiné à la personne ou à l'agent qui reprend le projet.

## 1. Résumé

Le site vitrine corporate d'Univers PK est développé dans `benwahab/Vitrine-UPK`, branche
`main` uniquement. Il est indépendant de l'application UPK (`benwahab/UPK`), qui n'a **jamais**
été modifiée.

- Site vitrine : `https://www.universpk.com` (à publier)
- Application UPK : `https://universpk.com` (existante, à préserver)

## 2. Décisions validées

| Décision                                                                        | Statut                           |
| ------------------------------------------------------------------------------- | -------------------------------- |
| Stack React + React Router 7 (mode framework, `ssr: false`) + Vite + Tailwind 4 | appliquée                        |
| Pré-rendu statique de toutes les pages                                          | appliqué                         |
| Aucun dashboard, aucun espace de connexion, aucune base de données              | appliqué                         |
| Contenus en fichiers TypeScript dans le dépôt                                   | appliqué                         |
| Palette officielle reprise de `packages/ui/src/tokens.css` d'UPK                | appliqué                         |
| `bg-action` = `#C4002F` pour les boutons (contraste AA)                         | appliqué                         |
| Formulaire : Cloudflare Pages Function + Turnstile + honeypot + KV              | appliqué                         |
| Envoi d'e-mail par API HTTP (Resend ou Brevo)                                   | appliqué (fournisseur à choisir) |
| Aucune mutation Cloudflare, aucun DNS modifié                                   | respecté                         |
| Langage visuel sombre (halo orange, pastille de navigation, cartes bento)       | appliqué (24/12/2026)            |
| Thème sombre par défaut, thème clair conservé via le sélecteur                  | appliqué                         |

## 3. Travaux terminés

- **Phase 1 — Audit** : `docs/AUDIT_PHASE1.md` (technologies d'UPK, palette réelle,
  incohérences de tokens, logo, polices, activités, informations manquantes, architecture,
  risques domaine).
- **Phase 2 — Fondation** : projet indépendant, TypeScript strict, Vite, Tailwind, ESLint,
  Prettier, Vitest, Playwright, CI GitHub Actions.
- **Phase 3 — Design system** : jetons clair/sombre, typographie Inter (sous-ensemble latin),
  boutons, cartes, badges, en-tête, pied de page, page d'en-tête de section, bascule de thème.
  Refonte du 24/12/2026 : bandeau d'information, pastille de navigation flottante, héros centré
  avec sphère de points, cartes bento, panneau clair de rupture, bandeau « lever de soleil »
  pour l'appel au contact, pied de page avec halo. Détail : `docs/ARCHITECTURE.md` §5.
- **Phase 4 — Pages** : accueil, à propos, activités, solutions, réalisations, actualités,
  contact, mentions légales, confidentialité, 404.
- **Phase 5 — Formulaire** : validation partagée, fonction serveur complète, anti-spam,
  limitation de fréquence, gestion des erreurs, tests.
- **Phase 6 — SEO/performance (partiel)** : métadonnées, canonique, Open Graph, sitemap,
  robots, image de partage, police unique, cache long.

## 4. Tâches restantes

| #   | Tâche                                                                            | Bloqué par                 |
| --- | -------------------------------------------------------------------------------- | -------------------------- |
| 1   | Fournir les coordonnées officielles (téléphone, WhatsApp, adresse, e-mail dédié) | propriétaire               |
| 2   | Fournir l'identité légale (raison sociale, RCCM/NIF, siège, représentant)        | propriétaire               |
| 3   | Configurer les secrets Turnstile et le sel anti-abus du Worker                   | propriétaire               |
| 5   | Associer `www.universpk.com` au Worker vitrine-upk                               | **autorisation explicite** |
| 6   | Tests réels du formulaire (ordinateur, Android, iPhone)                          | tâche 3                    |
| 7   | Mesurer Lighthouse sur la version publiée                                        | tâche 5                    |
| 8   | Données structurées `Organization` (après coordonnées)                           | tâche 1                    |
| 9   | Compléter mentions légales et politique de confidentialité                       | tâches 1 et 2              |
| 10  | Publier une première actualité                                                   | propriétaire               |

## 4 bis. Conventions de style à respecter

- Les couleurs viennent exclusivement de `src/styles/tokens.css` ; aucune valeur hexadécimale
  en dur dans les composants (sauf le bandeau `.cta-sunrise` et le bouton blanc posé dessus).
- Les surfaces secondaires utilisent `border-hairline` (et non `border-line`) pour garder un
  filet discret en thème sombre.
- `SectionHeading` est centré par défaut ; passer `align="left"` dans une grille à deux colonnes.
- Toute nouvelle page reprend `PageHero` (halo + trame) puis `Section`.
- Le visuel d'ambiance est généré en SVG/CSS : ne pas importer de photo ou d'illustration
  externe sans autorisation du propriétaire.
- Le modèle de mise en page s'inspire d'une référence vidéo fournie par le propriétaire
  (page d'accueil technique sombre). Aucun élément de marque, texte, logo ou ressource de cette
  référence n'a été copié : seuls le rythme, la hiérarchie et les effets sont repris.

## 5. Problèmes connus

1. **Répartition des domaines vérifiée le 25 décembre 2026** : `https://universpk.com` renvoie
   un 307 interne vers `/fr` et sert l'application UPK (« UPK — Votre guide local ») ;
   `https://www.universpk.com` sert la vitrine (Worker `vitrine-upk`, déployé par la CI). Aucune
   redirection croisée n'a été observée. Toute modification de cette répartition (DNS, route de
   Worker, domaine personnalisé) reste une mutation de production à autoriser explicitement.
2. **Le formulaire ne peut pas envoyer tant que les secrets de protection ne sont pas
   configurés.** Sans `TURNSTILE_SECRET_KEY` ou sans KV/sel anti-abus, l'endpoint renvoie
   503 : c'est volontaire (échec explicite plutôt que faux succès). Cloudflare Email Sending
   est activé pour `universpk.com`, et les enregistrements DNS du sous-domaine d'envoi sont
   au statut `ready`.
3. **Configuration Worker à finaliser** : l'entrée src/worker.ts et wrangler.toml ciblent vitrine-upk ; le Worker Cloudflare placeholder existant s'appelle encore upk-vitrine. Le raccordement Workers Builds, le KV dédié et les secrets ne sont pas encore configurés.
4. **Mentions légales incomplètes** : la page est en `noindex` et affiche un encadré « à
   confirmer ».
5. **La CI publie automatiquement.** Le job `deploy` de `.github/workflows/ci.yml` lance
   `wrangler deploy` sur le Worker `vitrine-upk` à chaque push sur `main`. Toute modification
   poussée sur `main` part donc en production. Les mesures ci-dessous distinguent local et
   publié. Si le propriétaire veut repasser à une publication manuelle, mettre `if: false` sur
   ce job.
6. **Mouvement** : la couche d'animation est en CSS pur (`animation-timeline: view()`,
   View Transitions, keyframes), sans bibliothèque ni écouteur de défilement. Le titre du héros
   n'est pas animé sur mobile pour préserver le LCP. Voir `docs/ARCHITECTURE.md` §5.4.
7. **Lighthouse** : en local, accueil mobile 94/100/96/100 et desktop 100/100/96/100 (CLS 0).
   Sur le domaine publié le 25/12/2026, après la couche de mouvement : mobile 89-91/100/93/100,
   desktop 99/100/93/100 (LCP 3,1 s, TTFB 40 ms). Le budget restant est consommé par le CSS
   (43 Ko) et la police Inter (48 Ko) sous étranglement 4G simulé.
   Le 93 en bonnes pratiques vient de deux scripts injectés par la zone Cloudflare que la CSP
   bloque volontairement (voir `docs/TESTING.md` §6).
8. **Ne pas inliner la feuille de style dans le HTML.** Tentative faite le 25/12/2026 :
   remplacer le `<link rel="stylesheet">` par un `<style>` dans chaque page pré-rendue casse
   l'hydratation (React Router possède ce lien via `links()` ; erreur React #418, bascule de
   thème et menu inertes). L'optimisation a été annulée. Si le LCP doit encore baisser,
   passer par un sous-ensemble critique en plus du lien, jamais à sa place.
9. **Postinstall esbuild/workerd bloqué par npm** dans l'environnement de développement
   (`npm install-scripts approve esbuild workerd` si `wrangler dev` est nécessaire).
10. **Tableau de bord `/admin` autorisé par le propriétaire (25/12/2026).** La branche `main`
    contient une route `/admin` (gestion des pages, contenus, médias), une base D1
    (`migrations/0001_admin_content.sql`) et `/api/public/content` qui alimente le site. Le
    cahier des charges §6 interdisait tout dashboard : le propriétaire a levé cette règle pour
    pouvoir gérer les informations affichées. Les tables créées sont `site_pages`,
    `page_translations`, `content_items`, `content_translations`, `media_assets`, `site_settings`
    et `admin_audit_log` : **aucune table de messages de contact**, le §7.6 (aucun stockage des
    demandes) reste donc respecté. L'authentification de l'admin et la rétention des données du
    dashboard restent à documenter dans `docs/SECURITY.md`.
11. **Incohérences de tokens de l'application UPK** (documentées, non corrigées) :
    `tokens.ts` contient une ancienne valeur verte obsolète, l'authentification utilise un
    orange spécifique. Ces valeurs ne sont pas utilisées par la vitrine.

## 6. Procédure de reprise

```bash
git clone https://github.com/benwahab/Vitrine-UPK.git
cd Vitrine-UPK
npm ci
cp .env.example .env        # renseigner VITE_TURNSTILE_SITE_KEY si nécessaire
npm run dev                 # http://localhost:5173
npm run typecheck && npm run lint && npm test && npm run build && npm run e2e
```

Pour tester l'endpoint localement : `npm run build && npx wrangler dev`
avec un fichier `.dev.vars`.

## 7. Règles à ne jamais enfreindre

1. Ne jamais modifier `benwahab/UPK` ni son déploiement.
2. Ne jamais créer de branche : tout se fait sur `main`.
3. Ne jamais modifier les DNS, les domaines personnalisés ou les ressources Cloudflare sans
   autorisation explicite.
4. Ne jamais créer de redirection entre `universpk.com` et `www.universpk.com`.
5. Ne jamais ajouter de dashboard, d'espace de connexion ou de base de données de messages.
6. Ne jamais inventer une coordonnée, un client, un partenaire, un chiffre ou une date.
7. Ne jamais déclarer une fonctionnalité terminée ou un test réussi sans l'avoir exécuté.
8. Ne jamais exposer un secret dans le JavaScript public ou dans le dépôt.
9. Ne jamais supprimer un fichier de contenu sans justification écrite.
10. Ne jamais publier en production sans validation du propriétaire.

## 8. Points d'entrée du code

| Sujet               | Fichier                                                             |
| ------------------- | ------------------------------------------------------------------- |
| Palette             | `src/styles/tokens.css`                                             |
| Thème Tailwind      | `src/styles/app.css`                                                |
| Contenus            | `src/content/site.ts`, `src/content/content.ts`                     |
| SEO                 | `src/lib/seo.ts`                                                    |
| Formulaire (client) | `src/components/contact-form.tsx`                                   |
| Validation partagée | `src/lib/contact-validation.ts`                                     |
| Endpoint            | `functions/api/contact.ts`                                          |
| En-têtes HTTP       | `public/_headers`                                                   |
| Build               | `vite.config.ts`, `react-router.config.ts`, `scripts/postbuild.mjs` |
