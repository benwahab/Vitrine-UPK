# AI_HANDOFF — état du projet vitrine Univers PK

Document destiné à la personne ou à l'agent qui reprend le projet.

## 1. Résumé

Le site vitrine corporate d'Univers PK est développé dans `benwahab/Vitrine-UPK`, branche
`main` uniquement. Il est indépendant de l'application UPK (`benwahab/UPK`), qui n'a **jamais**
été modifiée.

- Site vitrine : `https://www.universpk.com` (publié par la CI)
- Tableau de bord : `https://admin.universpk.com`
- Application UPK : `https://universpk.com` (existante, à préserver)

## 2. Décisions validées

| Décision                                                                        | Statut                           |
| ------------------------------------------------------------------------------- | -------------------------------- |
| Stack React + React Router 7 (mode framework, `ssr: false`) + Vite + Tailwind 4 | appliquée                        |
| Pré-rendu statique de toutes les pages                                          | appliqué                         |
| Tableau de bord sur `admin.universpk.com`, base D1, médias R2                   | appliqué                         |
| Contenus par défaut en TypeScript, remplaçables depuis le tableau de bord       | appliqué                         |
| Palette officielle reprise de `packages/ui/src/tokens.css` d'UPK                | appliqué                         |
| `bg-action` = `#C4002F` pour les boutons (contraste AA)                         | appliqué                         |
| Formulaire : Cloudflare Pages Function + Turnstile + honeypot + KV              | appliqué                         |
| Envoi d'e-mail par API HTTP (Resend ou Brevo)                                   | appliqué (fournisseur à choisir) |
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

## 4. État opérationnel vérifié — 27 décembre 2026

- Dépôt et branche : `benwahab/Vitrine-UPK`, `main` uniquement.
- Dernier commit vérifié au moment de cette mise à jour : `bcaa23fb0a99122b5fb72399ec589a2a8b006ae41bfb9ecae7a89386603ab16f`.
- CI GitHub Actions : exécution `52153174012` terminée avec succès. Les jobs qualité/tests/build, Playwright et déploiement Cloudflare sont tous au vert.
- Worker déployé : `vitrine-upk`. La version observée est active à 100 %.
- Domaines personnalisés observés actifs : `www.universpk.com` et `admin.universpk.com`.
- Ressources liées observées : assets, D1 `vitrine-upk-content`, KV `VITRINE_UPK_RATE_LIMIT`, R2 `vitrine-upk-media` et binding d'envoi d'e-mail Cloudflare.
- L'application `https://universpk.com` reste un projet distinct : ne pas modifier son dépôt, son Worker ni ses ressources.

### Travaux encore à réaliser ou à confirmer

1. Compléter les coordonnées officielles et l'identité légale uniquement après réception des informations du propriétaire.
2. Confirmer les secrets et variables de protection du formulaire dans l'environnement de production, sans jamais afficher leurs valeurs.
3. Effectuer un envoi réel du formulaire et vérifier la réception dans la boîte cible.
4. Renforcer les tests automatisés du CMS : création, modification, publication, persistance, bibliothèque média, réglages et affichage mobile. Le test E2E d'administration actuel couvre principalement l'accès OTP et l'ouverture du tableau de bord avec API simulée ; il ne prouve pas le fonctionnement réel du CMS.
5. Refaire une mesure Lighthouse sur les domaines publiés. Les chiffres historiques ci-dessous ne sont pas une mesure du 27 décembre.
6. Finaliser les mentions légales et la politique de confidentialité après validation des informations légales.
7. Ajouter les données structurées Organization lorsque les informations officielles nécessaires seront disponibles.
8. Publier une actualité uniquement lorsque son contenu aura été fourni et validé par le propriétaire.

Les domaines et ressources ci-dessus ont été lus en mode vérification. Toute modification DNS, de domaine personnalisé, de binding ou de ressource Cloudflare reste soumise à autorisation explicite.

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

1. **Répartition des domaines vérifiée le 27 décembre 2026** : `https://universpk.com` renvoie
   un 307 interne vers `/fr` et sert l'application UPK (« UPK — Votre guide local ») ;
   `https://www.universpk.com` sert la vitrine (Worker `vitrine-upk`, déployé par la CI). Aucune
   redirection croisée n'a été observée. Toute modification de cette répartition (DNS, route de
   Worker, domaine personnalisé) reste une mutation de production à autoriser explicitement.
2. **Le formulaire ne peut pas envoyer tant que les secrets de protection ne sont pas
   configurés.** Sans `TURNSTILE_SECRET_KEY` ou sans KV/sel anti-abus, l'endpoint renvoie
   503 : c'est volontaire (échec explicite plutôt que faux succès). Cloudflare Email Sending
   est activé pour `universpk.com`, et les enregistrements DNS du sous-domaine d'envoi sont
   au statut `ready`.
3. **Configuration Worker** : l'entrée `src/worker.ts` et `wrangler.toml` ciblent `vitrine-upk`. Le Worker déployé observé sur Cloudflare porte ce nom ; ses domaines personnalisés et bindings sont visibles dans le diagramme Cloudflare. Ne pas réutiliser les anciennes notes indiquant un Worker placeholder `upk-vitrine`. Les valeurs des secrets ne sont pas lisibles par cet audit et ne doivent pas être supposées configurées sur la seule base de l'existence du Worker.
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
10. **Tableau de bord.** Il vit à la racine de
    `https://admin.universpk.com` ; le chemin `/admin` a été supprimé le 26/12/2026. Page
    d'entrée `_admin/index.html`, code `src/admin/`, API `/api/*` de ce seul domaine. Contenus
    dans la base D1 (`migrations/0001_admin_content.sql`), médias dans R2. Aucune table de
    messages de contact.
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
5. Ne jamais ajouter de base de données de messages ; le tableau de bord reste limité à
   `admin.universpk.com`.
6. Ne jamais inventer une coordonnée, un client, un partenaire, un chiffre ou une date.
7. Ne jamais déclarer une fonctionnalité terminée ou un test réussi sans l'avoir exécuté.
8. Ne jamais exposer un secret dans le JavaScript public ou dans le dépôt.
9. Ne jamais supprimer un fichier de contenu sans justification écrite.
10. Toute publication sur `main` déclenche la CI et peut déployer en production ; demander l'accord du propriétaire avant le push.

## 8. Points d'entrée du code

| Sujet               | Fichier                                                             |
| ------------------- | ------------------------------------------------------------------- |
| Palette             | `src/styles/tokens.css`                                             |
| Thème Tailwind      | `src/styles/app.css`                                                |
| Contenus            | `src/content/site.ts`, `src/content/content.ts`                     |
| Tableau de bord     | `src/admin/`, `_admin/index.html`, `functions/api/admin*.ts`        |
| SEO                 | `src/lib/seo.ts`                                                    |
| Formulaire (client) | `src/components/contact-form.tsx`                                   |
| Validation partagée | `src/lib/contact-validation.ts`                                     |
| Endpoint            | `functions/api/contact.ts`                                          |
| En-têtes HTTP       | `public/_headers`                                                   |
| Build               | `vite.config.ts`, `react-router.config.ts`, `scripts/postbuild.mjs` |
