# Tests — site vitrine Univers PK

## 1. Commandes

```bash
npm run typecheck    # react-router typegen + tsc --noEmit
npm run lint         # ESLint (TypeScript + règles React)
npm run format:check # Prettier
npm test             # Vitest (tests unitaires)
npm run build        # build de production + postbuild
npm run e2e          # Playwright (desktop + mobile)
```

## 2. Dernière exécution CI vérifiée (27 décembre 2026)

L'exécution GitHub Actions `52153174012`, associée au commit
`bcaa23fb0a99122b5fb72399ec589a2a8b006ae41bfb9ecae7a89386603ab16f`, est terminée avec
succès. Les trois jobs ont réussi : qualité/tests/build, parcours Playwright et déploiement
Cloudflare. Les étapes TypeScript, ESLint, format, tests unitaires, build, préparation Worker
(`wrangler deploy --dry-run`), Playwright et déploiement sont toutes marquées réussies.

Cette vérification confirme le résultat de cette exécution précise ; elle ne remplace pas une
nouvelle exécution après les changements suivants et ne prouve pas les scénarios manuels de
production listés ci-dessous.

## 3. Tests unitaires (`tests/unit/`)

### `contact-validation.test.ts` (10 tests)

Validation partagée navigateur/serveur :

- message valide et normalisation des espaces ;
- formulaire vide → erreurs sur les champs obligatoires ;
- e-mail invalide ;
- e-mail avec saut de ligne (injection d'en-tête) refusé ;
- nom sur plusieurs lignes refusé ;
- message trop court / trop long ;
- caractères de contrôle refusés ;
- organisation facultative ;
- détection du champ piège.

### `contact-function.test.ts` (16 tests)

Fonction `handleContact` (code réel, dépendances réseau injectées) :

- transmission d'un message valide, succès renvoyé seulement après envoi ;
- origine non autorisée (403) et absence d'origine (403) ;
- champ piège → 200 sans envoi ;
- jeton Turnstile manquant (400) ou invalide (403) ;
- erreurs de validation champ par champ (400) ;
- limitation de fréquence : 5 envois puis 429 ;
- échec d'envoi → 502, jamais de faux succès ;
- configuration d'envoi absente → 503 ;
- type de contenu non JSON (415), corps trop volumineux (413), méthode non POST (405) ;
- fournisseur HTTP Resend : URL, `to`, `reply_to`, contenu du message ;
- refus du fournisseur → 502 ; fournisseur inconnu → 502.

### `seo.test.ts` (4 tests)

- canonique sur `https://www.universpk.com` ;
- jamais de canonique sur l'apex ;
- pages en attente en `noindex,nofollow` ;
- format des titres.

## 4. Tests de bout en bout (`tests/e2e/site.spec.ts`)

Profils : `desktop` (Chrome 1440×900) et `mobile` (Pixel 7).

- accueil : titre principal et appel au contact ;
- pour chaque page publique : titre `h1` attendu + canonique `www` ;
- navigation principale (desktop) ;
- menu mobile : ouverture, visibilité, navigation ;
- URL inconnue : statut HTTP 404 et page dédiée ;
- formulaire : erreurs client affichées, `aria-invalid`, message d'e-mail invalide ;
- accessibilité : axe-core (WCAG 2.0/2.1 A et AA) sur `/` et `/contact`, en thème clair et en
  thème sombre → **aucune violation**.

### Couverture actuelle de l'administration

Le test E2E d'administration dans `tests/e2e/site.spec.ts` vérifie le parcours OTP avec des
réponses API simulées, l'absence d'accès avant authentification, l'affichage du titre du
tableau de bord et la présence du bouton de déconnexion. Les tests unitaires
`tests/unit/admin-auth.test.ts` couvrent l'envoi OTP à l'adresse autorisée, le refus de
l'ancien hôte public, la non-divulgation de l'existence d'une adresse autorisée, le refus d'un
code incorrect et l'usage unique du code.

**Limite connue :** les tests automatisés ne couvrent pas encore les opérations CMS de bout en
bout (création, édition, publication, persistance après rechargement), la gestion réelle des
médias, les réglages, le mode maintenance ni le parcours responsive complet du dashboard.
Le test OTP simulé ne valide pas la réception d'un véritable e-mail ni l'authentification en
production.

## 5. Tests manuels à effectuer avant mise en production

Non automatisables ou dépendants de la production :

- [ ] envoi réel d'un message depuis un ordinateur, réception vérifiée dans la boîte cible ;
- [ ] envoi réel depuis Android (clavier, autocomplétion, retour d'erreur) ;
- [ ] envoi réel depuis iPhone ;
- [ ] test de la limite de fréquence (6 envois successifs → message d'attente) ;
- [ ] test Turnstile avec un jeton expiré ;
- [ ] panne du fournisseur d'e-mail (clé invalide) → message d'erreur + repli `mailto` ;
- [ ] vérification qu'aucun message n'est stocké (aucune table, aucun fichier, journaux sans
      contenu) ;
- [ ] lecture au clavier complète (Tab, Entrée, Échap sur le menu mobile) ;
- [ ] affichage avec zoom 200 % ;
- [ ] navigation avec JavaScript désactivé : le contenu pré-rendu reste lisible ;
- [ ] `curl -sI https://www.universpk.com` : en-têtes de sécurité présents ;
- [ ] console du navigateur : aucune violation CSP ;
- [ ] Lighthouse sur la version publiée (performance, accessibilité, bonnes pratiques, SEO).

## 6. Résultats Lighthouse

Mesures historiques Lighthouse 12, sur le build de production servi en local
(`npx serve build/client`), Chromium fourni par Playwright. Ces résultats sont datés et ne
doivent pas être présentés comme une mesure actuelle du site publié.

Dernière campagne (24 décembre 2026, après la refonte du langage visuel) :

| Page | Profil  | Performance | Accessibilité | Bonnes pratiques | SEO |
| ---- | ------- | ----------: | ------------: | ---------------: | --: |
| `/`  | mobile  |      **94** |       **100** |           **96** | 100 |
| `/`  | desktop |     **100** |       **100** |           **96** | 100 |

Les 96 en bonnes pratiques correspondent au seul audit resté en échec : un 404 sur
`/api/public/content`, normal en prévisualisation statique (`npx serve build/client`) puisque
l'API est servie par le Worker.

Mesure historique sur le domaine publié (`https://www.universpk.com`, 25 décembre 2026) :

| Page | Profil  | Performance | Accessibilité | Bonnes pratiques | SEO |
| ---- | ------- | ----------: | ------------: | ---------------: | --: |
| `/`  | mobile  |   **89-91** |       **100** |           **93** | 100 |
| `/`  | desktop |      **99** |       **100** |           **93** | 100 |

LCP 2,97 s (mobile) et 0,75 s (desktop), CLS 0. Les 93 en bonnes pratiques viennent
exclusivement de deux scripts injectés par la zone Cloudflare sur les réponses HTML
(Web Analytics et un extrait inline propre à l'edge) que la CSP bloque volontairement. Le site
fonctionne sans eux ; les faire disparaître suppose de désactiver Web Analytics dans le
tableau de bord Cloudflare, ce qui est une mutation de production à autoriser par le
propriétaire.

LCP mobile : 2,65 s sur l'accueil (2,49 s avant la couche de mouvement ; le titre du héros
n'est plus animé sur mobile précisément pour ne pas repousser le LCP), 2,40 s sur le contact ; CLS : 0. Deux corrections ont été
nécessaires pour y parvenir : dimensions intrinsèques explicites sur la sphère SVG (le CLS
était de 0,19) et préchargement du WOFF2 d'Inter.

Objectifs du cahier des charges : performance 90+, accessibilité 95+, bonnes pratiques 95+,
SEO 95+. Ils sont atteints dans ces conditions.

Limites de ces mesures :

- elles portent sur un serveur local, sans le cache CDN de Cloudflare : les règles de
  `public/_headers` (cache long sur `/assets/*`) ne s'appliquent pas ici, donc la performance
  réelle en production devrait être au moins égale ;
- elles ne remplacent pas une nouvelle mesure sur `https://www.universpk.com` après la
  publication du 27 décembre 2026 ; cette campagne reste à faire ;
- la latence réseau est simulée par Lighthouse, elle n'est pas mesurée depuis le Niger.

## 6 bis. Mouvement

Les parcours Playwright s'exécutent par défaut avec `reducedMotion: "reduce"`
(`playwright.config.ts`) : les animations d'entrée modifient l'opacité des blocs et fausseraient
les mesures de contraste d'axe. Trois tests dédiés réactivent le mouvement
(`test.describe("mouvement")`) et vérifient que :

1. un bloc `.reveal` atteint une opacité > 0,95 après défilement ;
2. le titre du héros finit à l'opacité 1, sans flou résiduel ;
3. le mouvement est bien neutralisé quand l'utilisateur le refuse.

## 7. Intégration continue

`.github/workflows/ci.yml` exécute, à chaque push et pull request sur `main` :

1. `npm ci`, `typecheck`, `lint`, `format:check`, `npm test`, `npm run build` ;
2. vérification de `sitemap.xml`, `404.html` et des empreintes CSP des scripts inline ;
3. `wrangler deploy --dry-run` (compilation du Worker sans publication) ;
4. Playwright (Chromium) avec rapport archivé en cas d'échec ;
5. job `deploy` : `wrangler deploy` du Worker `vitrine-upk` **à chaque push sur `main`**,
   si le secret `CLOUDFLARE_API_TOKEN` est présent. Ce déploiement est donc une mutation de
   production automatique : tout push sur `main` publie. Le job doit être désactivé
   (`if: false`) si le propriétaire souhaite revenir à une publication manuelle.
