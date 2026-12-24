# AI_HANDOFF — état du projet vitrine Univers PK

Document destiné à la personne ou à l'agent qui reprend le projet.

## 1. Résumé

Le site vitrine corporate d'Univers PK est développé dans `benwahab/Vitrine-UPK`, branche
`main` uniquement. Il est indépendant de l'application UPK (`benwahab/UPK`), qui n'a **jamais**
été modifiée.

- Site vitrine : `https://www.universpk.com` (à publier)
- Application UPK : `https://universpk.com` (existante, à préserver)

## 2. Décisions validées

| Décision                                                                        | Statut                               |
| ------------------------------------------------------------------------------- | ------------------------------------ |
| Stack React + React Router 7 (mode framework, `ssr: false`) + Vite + Tailwind 4 | appliquée                            |
| Pré-rendu statique de toutes les pages                                          | appliqué                             |
| Aucun dashboard, aucun espace de connexion, aucune base de données              | appliqué                             |
| Contenus en fichiers TypeScript dans le dépôt                                   | appliqué                             |
| Palette officielle reprise de `packages/ui/src/tokens.css` d'UPK                | appliqué                             |
| `bg-action` = `#C4002F` pour les boutons (contraste AA)                         | appliqué                             |
| Formulaire : Worker Cloudflare dédié + Turnstile + honeypot + KV                | appliqué                             |
| Envoi natif Cloudflare Email Service depuis le binding `EMAIL`                 | configuré dans le dépôt               |
| Expéditeur `contact@universpk.com` et destinataire `universpk1@gmail.com`      | validés et configurés                 |
| Worker vitrine dédié, aucun DNS modifié                                         | code ajouté ; Cloudflare à finaliser |

## 3. Travaux terminés

- **Phase 1 — Audit** : `docs/AUDIT_PHASE1.md` (technologies d'UPK, palette réelle,
  incohérences de tokens, logo, polices, activités, informations manquantes, architecture,
  risques domaine).
- **Phase 2 — Fondation** : projet indépendant, TypeScript strict, Vite, Tailwind, ESLint,
  Prettier, Vitest, Playwright, CI GitHub Actions.
- **Phase 3 — Design system** : jetons clair/sombre, typographie Inter (sous-ensemble latin),
  boutons, cartes, badges, en-tête, pied de page, page d'en-tête de section, bascule de thème.
- **Phase 4 — Pages** : accueil, à propos, activités, solutions, réalisations, actualités,
  contact, mentions légales, confidentialité, 404.
- **Phase 5 — Formulaire** : validation partagée, fonction serveur complète, anti-spam,
  limitation de fréquence, gestion des erreurs, tests.
- **Phase 6 — SEO/performance (partiel)** : métadonnées, canonique, Open Graph, sitemap,
  robots, image de partage, police unique, cache long.

## 4. Tâches restantes

| #   | Tâche                                                                            | Bloqué par                      |
| --- | -------------------------------------------------------------------------------- | ------------------------------- |
| 1   | Fournir les coordonnées officielles (téléphone, WhatsApp, adresse, e-mail dédié) | propriétaire                    |
| 2   | Fournir l'identité légale (raison sociale, RCCM/NIF, siège, représentant)        | propriétaire                    |
| 3   | Configurer les secrets Turnstile et le sel anti-abus du Worker                    | propriétaire                    |
| 5   | Associer `www.universpk.com` au Worker vitrine-upk                               | **autorisation explicite**      |
| 6   | Tests réels du formulaire (ordinateur, Android, iPhone)                          | tâche 3                         |
| 7   | Mesurer Lighthouse sur la version publiée                                        | tâche 5                         |
| 8   | Données structurées `Organization` (après coordonnées)                           | tâche 1                         |
| 9   | Compléter mentions légales et politique de confidentialité                       | tâches 1 et 2                   |
| 10  | Publier une première actualité                                                   | propriétaire                    |

## 5. Problèmes connus

1. **`www.universpk.com` appartient actuellement au Worker `upk`.** Le transférer vers le Worker vitrine-upk
   est une mutation de production : elle exige une autorisation et un plan de retour arrière
   (`docs/DEPLOYMENT.md` §8 et §10).
2. **Le formulaire ne peut pas envoyer tant que les secrets de protection ne sont pas
   configurés.** Sans `TURNSTILE_SECRET_KEY` ou sans KV/sel anti-abus, l'endpoint renvoie
   503 : c'est volontaire (échec explicite plutôt que faux succès). Cloudflare Email Sending
   est activé pour `universpk.com`, et les enregistrements DNS du sous-domaine d'envoi sont
   au statut `ready`.
3. **Configuration Worker à finaliser** : l'entrée src/worker.ts et wrangler.toml ciblent vitrine-upk ; le Worker Cloudflare placeholder existant s'appelle encore upk-vitrine. Le raccordement Workers Builds, le KV dédié et les secrets ne sont pas encore configurés.
4. **Mentions légales incomplètes** : la page est en `noindex` et affiche un encadré « à
   confirmer ».
5. **Lighthouse mesuré en local uniquement** : mobile 94/100/100/100 et desktop
   100/100/100/100 sur l'accueil. La mesure sur le domaine publié reste à faire.
6. **Postinstall esbuild/workerd bloqué par npm** dans l'environnement de développement
   (`npm install-scripts approve esbuild workerd` si `wrangler dev` est nécessaire).
7. **Incohérences de tokens de l'application UPK** (documentées, non corrigées) :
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
