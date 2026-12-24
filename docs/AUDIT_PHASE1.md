# Rapport d'audit — Phase 1

**Projet :** site vitrine corporate Univers PK (`benwahab/Vitrine-UPK`)
**Date :** 23 décembre 2026
**Statut :** livrable de PHASE 1 — aucun développement applicatif n'a été réalisé
**Périmètre inspecté :** `benwahab/UPK` (lecture seule), zone Cloudflare `universpk.com` (lecture seule), état public des deux domaines

---

## 0. Résumé exécutif

L'audit confirme trois points structurants qui conditionnent la suite du projet.

1. **Le domaine `www.universpk.com` n'est pas libre : il est aujourd'hui une _custom domain_ du Worker `upk`.** L'application y répond exactement comme sur l'apex (HTTP 200, même CSP, même `307 / → /fr`). Le cahier des charges (« www = vitrine ») est donc **réalisable, mais impose une mutation de production** : retirer `www.universpk.com` des domaines du Worker `upk`, puis l'attacher au projet Pages de la vitrine. Cette opération exige votre autorisation explicite (§15).
2. **L'identité visuelle réelle est le rouge `#FF1744` (thème clair) / `#FF6B35` (thème sombre), pas la palette lavande/violette.** Le fichier `packages/ui/src/tokens.css` est la source de vérité ; `packages/ui/src/tokens.ts` contient une ancienne couleur principale verte en OKLCH **qui n'est plus utilisée**. L'orange `#E45B35` est un traitement local de l'écran d'authentification.
3. **Inter est déclarée mais jamais chargée.** Aucun `@font-face`, aucun fichier de police dans le dépôt, aucun appel à Google Fonts, et la CSP de production n'autorise que `font-src 'self' data:`. En production, l'application s'affiche donc avec les polices système. C'est une décision de design à prendre pour la vitrine (§6).

Deux constats complémentaires :

- **Le seul canal de contact confirmé dans le dépôt est `universpk1@gmail.com`** (`apps/web/src/components/legal-content.ts`, constante `EMAIL`). Aucun téléphone, aucune adresse postale, aucun réseau social officiel n'est renseigné (l'endpoint public `/api/partners` renvoie des liens sociaux vides).
- **Aucune information institutionnelle n'existe dans le dépôt UPK** : ni date de création, ni fondateur, ni siège, ni forme juridique, ni référence client. La vitrine ne peut donc pas être rédigée intégralement sans que vous fournissiez ces éléments (§9).

**Recommandation d'architecture :** React 19 + TypeScript strict + Vite + Tailwind CSS 4, avec **pré-rendu statique au build** (HTML par route), hébergé sur **Cloudflare Pages**, et **une seule fonction serveur** `functions/api/contact.ts` pour le formulaire. Aucun dashboard, aucune base de données. Justification au §10.

---

## 1. Méthode et preuves

Inspection strictement non destructive :

| Contrôle                     | Commande / source                                                                             | Résultat              |
| ---------------------------- | --------------------------------------------------------------------------------------------- | --------------------- |
| Dépôt UPK                    | `git clone --depth 1 https://github.com/benwahab/UPK.git` dans `/tmp`                         | Cloné, jamais modifié |
| Tokens                       | lecture de `packages/ui/src/tokens.css` et `tokens.ts`                                        | §3, §4                |
| Feuille de style applicative | `apps/web/src/styles.css`                                                                     | §3                    |
| Logo                         | `apps/web/public/upk-logo.png`                                                                | §5                    |
| Polices                      | recherche `@font-face`, `.woff/.ttf/.otf`, `fonts.googleapis`, CSP live                       | §6                    |
| Comportement live            | `curl -I https://universpk.com/fr`, `https://www.universpk.com/fr`, `/`, `/fr/a-propos`       | §14                   |
| DNS                          | DNS-over-HTTPS (`cloudflare-dns.com/dns-query`)                                               | §14                   |
| Cloudflare API               | `GET /zones`, `/accounts/.../workers/domains`, `/accounts/.../pages/projects` (lecture seule) | §14                   |
| Canonical / SEO live         | `curl https://universpk.com/fr`, `/robots.txt`, `/sitemap.xml`                                | §16                   |

**Limite rencontrée :** le jeton Cloudflare disponible permet la lecture de la zone, des Workers et des Pages, mais **refuse la lecture des enregistrements DNS** (`GET /zones/{id}/dns_records` → `Authentication error`). Les enregistrements DNS ont donc été relevés via DNS public, ce qui ne permet pas de voir les enregistrements non propagés ni les commentaires/tags Cloudflare.

---

## 2. Technologies réellement utilisées par UPK

Monorepo pnpm + Turborepo, Node ≥ 22, pnpm 12.21.

| Couche         | Technologie                          | Version / preuve                                     |
| -------------- | ------------------------------------ | ---------------------------------------------------- |
| UI             | React                                | `^19.2.0`                                            |
| Routage / SSR  | TanStack Start + TanStack Router     | `1.168.32` / `1.170.18`                              |
| Données client | TanStack Query                       | `^5.101.1`                                           |
| API            | tRPC                                 | `^11.29.7`                                           |
| Runtime        | Cloudflare Workers                   | `wrangler ^4.166.0`, `compatibility_date 2026-11-01` |
| Base           | Cloudflare D1 (SQLite)               | base `upk`                                           |
| Stockage       | Cloudflare R2                        | `upk-photos`, `upk-tiles`                            |
| Routage carto  | Conteneur Valhalla (Durable Object)  | `[[containers]]`                                     |
| Cartographie   | MapLibre GL + PMTiles                | `^5.24.1` / `^4.5.0`                                 |
| CSS            | Tailwind CSS 4 (`@tailwindcss/vite`) | `^4.2.1`                                             |
| Build          | Vite                                 | `8.1.5`                                              |
| Langage        | TypeScript                           | `^5.8.3`                                             |
| Tests          | Playwright                           | `1.55.0`                                             |
| Qualité        | ESLint 9 + Prettier                  | `eslint.config.js`                                   |
| Langues        | fr / en / ar (RTL)                   | `packages/i18n/locales/*.json`                       |

**Conclusion pour la vitrine :** reproduire ce monorepo serait disproportionné. Le socle utile à reprendre est conceptuel : React + TypeScript strict + Vite + Tailwind 4, variables CSS centralisées, attribut `data-theme` pour le thème, attribut `dir` pour le RTL.

---

## 3. Couleurs réellement utilisées

Source unique et effective : `packages/ui/src/tokens.css`, importé par `apps/web/src/styles.css` (`@import "@upk/ui/tokens.css"`).

### Thème clair (`:root`)

| Rôle                   | Variable             | Valeur               | Usage constaté       |
| ---------------------- | -------------------- | -------------------- | -------------------- |
| Fond principal         | `--upk-bg`           | `#FFFFFF`            | `body`               |
| Texte principal        | `--upk-fg`           | `#0B0B0C`            | `body`               |
| Carte                  | `--upk-card`         | `#FFFFFF`            | surfaces             |
| Fond secondaire        | `--upk-muted`        | `#F3F4F6`            | zones neutres        |
| Texte secondaire       | `--upk-muted-fg`     | `#5B6470`            | textes d'appui       |
| **Couleur principale** | `--upk-primary`      | **`#FF1744`**        | boutons, accents     |
| Texte sur principal    | `--upk-primary-fg`   | `#FFFFFF`            | libellés de boutons  |
| **Texte accentué**     | `--upk-primary-text` | **`#C4002F`**        | liens, textes rouges |
| Bordures               | `--upk-border`       | `#E4E6EA`            | séparateurs          |
| Champs                 | `--upk-input`        | `#CDD1D7`            | contours de saisie   |
| Anneau de focus        | `--upk-ring`         | `#FF1744`            | focus                |
| Danger                 | `--upk-danger`       | `oklch(0.45 0.2 25)` | erreurs              |

### Thème sombre (`:root[data-theme="dark"]`)

| Rôle                   | Variable             | Valeur        |
| ---------------------- | -------------------- | ------------- |
| Fond principal         | `--upk-bg`           | `#0B0B0C`     |
| Texte principal        | `--upk-fg`           | `#FFFFFF`     |
| Carte                  | `--upk-card`         | **`#151516`** |
| Fond secondaire        | `--upk-muted`        | `#1F1F21`     |
| Texte secondaire       | `--upk-muted-fg`     | `#A1A1A6`     |
| **Couleur principale** | `--upk-primary`      | **`#FF6B35`** |
| Texte sur principal    | `--upk-primary-fg`   | `#0B0B0C`     |
| Texte accentué         | `--upk-primary-text` | `#FF6B35`     |
| Bordures               | `--upk-border`       | `#2A2A2C`     |
| Champs                 | `--upk-input`        | `#3A3A3D`     |

### Contrastes mesurés (WCAG 2.1, calcul effectué)

| Combinaison             |    Ratio | Verdict                                                                         |
| ----------------------- | -------: | ------------------------------------------------------------------------------- |
| `#FF1744` sur blanc     | **3,85** | AA **large** et composants UI seulement — **insuffisant pour du texte courant** |
| `#C4002F` sur blanc     | **6,20** | AA et AAA texte courant — **c'est la couleur à utiliser pour le texte rouge**   |
| Blanc sur `#FF1744`     |     3,85 | insuffisant pour un libellé de bouton en petite taille                          |
| Blanc sur `#C4002F`     |     6,20 | conforme                                                                        |
| `#5B6470` sur blanc     |     6,00 | conforme                                                                        |
| `#FF6B35` sur `#0B0B0C` |     6,94 | conforme                                                                        |
| `#A1A1A6` sur `#0B0B0C` |     7,65 | conforme                                                                        |

**Règle de conception retenue pour la vitrine :** `#FF1744` pour les aplats, accents et éléments non textuels (≥ 3:1) ; `#C4002F` dès qu'il y a du texte rouge sur fond clair, ou texte blanc sur aplat rouge en petite taille. Cette règle est déjà celle qu'UPK applique via `--upk-primary-text` ; elle est simplement documentée ici pour éviter une régression d'accessibilité.

---

## 4. Incohérences entre les fichiers de tokens

| #   | Constat                                                                                                                                 | Fichier                                        | Décision proposée                                                                                                                                                                                                                        |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Couleur principale **verte** `oklch(0.52 0.14 155)`                                                                                     | `packages/ui/src/tokens.ts` (`colors.primary`) | **Ne pas utiliser.** Le module exporte des constantes qui ne sont pas consommées par `styles.css` ; c'est un vestige. La vitrine ne reprend ni ce vert ni ce fichier.                                                                    |
| 2   | Deux rouges différents : `#FF1744` (clair) / `#FF6B35` (sombre)                                                                         | `tokens.css`                                   | **Conserver tel quel.** C'est un choix délibéré (rouge « candy » sur blanc, orange plus chaud sur noir), et non une erreur. La vitrine applique la même bascule par `data-theme`.                                                        |
| 3   | Orange d'authentification `#E45B35`, `#C94728`, encre `#202A35`, dégradés `#FBE5D4→#E97854`                                             | `apps/web/src/styles.css` (`.upk-auth-*`)      | **Hors identité corporate.** Traitement local à l'écran de connexion. Non repris par la vitrine (le cahier des charges l'exclut explicitement).                                                                                          |
| 4   | `--upk-card` sombre = `#151516`, absent du tableau du cahier des charges                                                                | `tokens.css`                                   | **Signaler.** Le cahier des charges liste 7 valeurs sombres ; `tokens.css` en contient 8. `#151516` est une nuance de carte, sans impact. À trancher : la vitrine reprend `#151516` (fidélité au code) plutôt que d'inventer une valeur. |
| 5   | `--upk-danger` en OKLCH alors que tout le reste est en hexadécimal                                                                      | `tokens.css`                                   | Incohérence de format sans impact visuel. La vitrine utilisera une valeur unique documentée.                                                                                                                                             |
| 6   | `tokens.ts` définit `radius`/`space`/`breakpoints` qui ne sont pas la source des espacements réels (Tailwind 4 est utilisé directement) | `packages/ui/src/tokens.ts`                    | Vestige. Ne pas importer.                                                                                                                                                                                                                |

**Aucune correction n'est apportée au dépôt UPK.** Ces points sont documentés ici, conformément à la consigne « signaler avant de décider ».

---

## 5. Logo et ressources graphiques

| Élément          | Constat                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Logo principal   | `apps/web/public/upk-logo.png` — **PNG 432 × 184 px**, RGBA (transparence), mot-symbole « UPK » rouge avec dégradé et biseau brillant |
| Format vectoriel | **Absent** — aucun SVG dans le dépôt                                                                                                  |
| Favicons         | `icon-192.png`, `icon-512.png`, `icon-maskable-192/512.png`, `apple-touch-icon.png`, dossier `splash/`                                |
| Image sociale    | `og-default.png` (1200 × 630) — propre à l'application                                                                                |
| Autres           | `manifest.webmanifest`, `offline.html` (indique `width="432" height="183"` pour le logo)                                              |

**Conséquences pratiques :**

- Le logo est **raster et brillant**. Il s'affiche correctement sur fond blanc ou clair. Sur fond sombre `#0B0B0C`, le rouge `#FF1744` reste lisible mais le reflet et le biseau peuvent produire un halo ; à vérifier visuellement avant de placer le logo sur un aplat sombre.
- **Ne pas recolorer, ne pas redessiner, ne pas détourer.** Utiliser le fichier tel quel, en préservant le ratio 432:184.
- Prévoir des déclinaisons de taille (192 px de large pour le header mobile, 240–320 px pour le desktop) et une version `favicon` dérivée des icônes existantes.
- **Demande à formuler au propriétaire :** fourniture d'un **SVG officiel** (et, si elle existe, d'une version monochrome/blanche pour fond sombre). Sans SVG, la vitrine utilisera le PNG en `srcset` avec des tailles pré-rendues, sans ré-encodage destructif.

---

## 6. Polices : déclarées vs réellement chargées

| Déclaration                                               | Où                               | Réalité                                              |
| --------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- |
| `Inter, system-ui, -apple-system, sans-serif`             | `--upk-font-sans` (`tokens.css`) | **Inter n'est jamais chargée**                       |
| `"Noto Naskh Arabic", "IBM Plex Sans Arabic", serif`      | `--upk-font-arabic`              | **Jamais chargées**                                  |
| `[dir="rtl"] { --upk-font-sans: var(--upk-font-arabic) }` | `tokens.css`                     | Bascule RTL correcte, mais vers des polices absentes |

Preuves de l'absence de chargement :

- aucun `@font-face` dans le dépôt ni dans le HTML servi (comptage : **0**) ;
- aucun fichier `.woff`, `.woff2`, `.ttf`, `.otf` dans le dépôt ;
- aucun `<link>` vers Google Fonts / Fontsource ;
- CSP de production : `font-src 'self' data:` — une police distante serait de toute façon bloquée ;
- rendu réel : `system-ui` → Roboto sur Android, SF sur iPhone, Segoe UI sur Windows.

**Décision à valider (§20, décision D3) :**

| Option                                                                                                           | Avantage                                                                                      | Inconvénient                                               |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **A. Auto-héberger Inter** (woff2, sous-ensemble latin, 2 graisses ou variable, `font-display: swap`, `preload`) | Rend enfin vraie la typographie déclarée ; rendu identique sur tous les appareils ; ~40–90 Ko | Poids supplémentaire, à budgéter                           |
| B. Conserver la pile système                                                                                     | 0 octet, LCP minimal                                                                          | Rendu variable selon l'OS ; s'écarte de la police déclarée |

**Recommandation : A**, avec un seul fichier variable Inter en `woff2` (sous-ensemble latin), préchargé, et `font-display: swap`. L'arabe n'est utile que si la vitrine est multilingue (§20, décision D2).

---

## 7. Composants graphiques utilisables comme référence (sans couplage)

`packages/ui` ne contient **que** `tokens.css`, `tokens.ts` et `index.ts` : il n'existe pas de bibliothèque de composants partagée. Les composants sont dans `apps/web/src/components/` (28 fichiers) et sont liés à l'application (tRPC, requêtes, cartes).

Éléments de langage visuel réellement observés, à réimplémenter côté vitrine :

| Élément           | Conventions constatées                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bouton primaire   | `rounded-xl`, `px-5 py-3`, `text-sm font-bold`, `bg-[var(--upk-primary)]`, texte `--upk-primary-fg`, `hover:brightness-105`, `disabled:opacity-60` |
| Bouton secondaire | bordure `--upk-primary`/25, fond `--upk-primary`/5                                                                                                 |
| Rayons            | `rounded-xl` (cartes/boutons), `rounded-full` (pastilles, réseaux sociaux)                                                                         |
| Bordures          | `1px` `--upk-border`                                                                                                                               |
| Texte d'appui     | `--upk-muted-fg`, 11–13 px                                                                                                                         |
| Thème             | bascule par `data-theme` sur `<html>` (`theme-toggle.tsx`)                                                                                         |
| RTL               | `dir="rtl"` sur `<html>`, police basculée                                                                                                          |
| Focus             | anneau `--upk-ring`                                                                                                                                |
| Anti-spam         | `TurnstileWidget` (`components/turnstile.tsx`) — Cloudflare Turnstile déjà en place                                                                |
| Accessibilité     | `aria-label` sur les liens sociaux, `aria-hidden` sur les SVG décoratifs, `prefers-reduced-motion` respecté dans `offline.html`                    |

**Aucun composant de `apps/web` ne doit être copié** : ils dépendent de `@upk/api`, `@upk/domain`, tRPC et du contexte de l'application. La vitrine recrée ses propres primitives (`Button`, `Card`, `Section`, `Header`, `Footer`, `Field`) sur les mêmes tokens.

---

## 8. Activités et solutions réellement présentables

### 8.1 Ce qui est prouvé par le dépôt (donc publiable)

| Élément                                                                                                            | Preuve                                               |
| ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| UPK est une **plateforme numérique de découverte géolocalisée** de commerces, produits, professionnels et services | `legal-content.ts` (« À propos d'UPK »), `README.md` |
| Couverture : **Niger**, avec ambition d'ouverture à d'autres marchés                                               | `legal-content.ts`, `docs/MISSION_AFRIQUE.md`        |
| Recherche **conditionnée par la position GPS** (règle métier non négociable)                                       | `docs/AI_HANDOFF.md` §4                              |
| Trois langues : **français, anglais, arabe (RTL)**                                                                 | `packages/i18n/locales/`                             |
| **PWA installable** (web + mobile), service worker, mode hors ligne                                                | `manifest.webmanifest`, `sw.js`, `offline.html`      |
| **Espaces professionnels** avec catalogue produits (prix FCFA, stock), hébergement, automobile                     | `docs/ESPACES_PROFESSIONNELS.md`                     |
| **Assistant « Ben »** (voix + texte)                                                                               | `packages/i18n/src/assistant.ts`                     |
| **Météo**, **calcul d'itinéraire** (Valhalla), **partage de position**, **publicités locales**                     | routes et composants correspondants                  |
| Contact public : `universpk1@gmail.com`                                                                            | `legal-content.ts` (`EMAIL`)                         |
| Application mobile native : **non livrée** (`apps/mobile` ne contient qu'un README, Play Store différé v1.1)       | `apps/mobile/`                                       |

### 8.2 Ce qui ne doit pas être écrit

- Aucun nombre d'utilisateurs, d'établissements, de villes ou de téléchargements (aucune donnée publique vérifiable).
- Aucun client, partenaire nommé ou référence commerciale (l'endpoint `/api/partners` renvoie une liste vide).
- Aucune « application mobile » téléchargeable.
- Aucune fonctionnalité « en développement » présentée comme disponible.
- Aucune activité d'entreprise autre que le numérique : **le dépôt ne documente rien d'autre**. La page « Nos activités » ne peut donc pas être rédigée sans votre contribution (§9).

### 8.3 Proposition de périmètre pour la page « Nos solutions »

Une seule solution est démontrable : **UPK**. Elle peut être présentée en modules factuels (découverte géolocalisée, fiches établissements, catalogues produits, espaces professionnels, assistant Ben, PWA hors ligne, multilingue fr/en/ar), avec un lien vers `https://universpk.com` — destination exacte, sans paramètre ni redirection.

---

## 9. Informations manquantes (à fournir par le propriétaire)

Aucune de ces informations ne peut être inventée. Elles bloquent la rédaction des pages indiquées.

| #   | Information                                                                                                                                                              | Bloque                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| 1   | Raison sociale, forme juridique, capital, RCCM/NIF, pays                                                                                                                 | Mentions légales, footer              |
| 2   | Adresse du siège (ou mention « domiciliation sur demande »)                                                                                                              | Mentions légales, référencement local |
| 3   | Représentant légal / directeur de publication                                                                                                                            | Mentions légales                      |
| 4   | **Adresse e-mail officielle de réception** — `universpk1@gmail.com` est la seule trace ; une adresse `contact@universpk.com` est possible (Email Routing est déjà actif) | Contact, formulaire                   |
| 5   | Téléphone officiel et numéro WhatsApp Business (aucun dans le dépôt)                                                                                                     | Contact, footer                       |
| 6   | Comptes sociaux officiels (Facebook, TikTok, Instagram, WhatsApp) — **vides aujourd'hui**                                                                                | Footer                                |
| 7   | Date de création, fondateur(s), histoire                                                                                                                                 | À propos                              |
| 8   | Liste des **activités réelles** de l'entreprise (hors UPK)                                                                                                               | Nos activités                         |
| 9   | Projets/réalisations avec état (terminé / en cours / conceptuel)                                                                                                         | Réalisations                          |
| 10  | Actualités (titre, date, image, résumé, contenu) ou décision « page vide »                                                                                               | Actualités                            |
| 11  | Logo **SVG** officiel + variante fond sombre                                                                                                                             | Identité                              |
| 12  | Crédits et droits des photos/illustrations utilisables                                                                                                                   | Toutes pages                          |
| 13  | Langues de la vitrine : FR seule, ou FR/EN/AR                                                                                                                            | Architecture i18n                     |
| 14  | Autorisation de retirer `www` du Worker `upk` (voir §14 et §15)                                                                                                          | Mise en production                    |

---

## 10. Architecture recommandée

### 10.1 Stack

| Choix                           | Décision                                                             | Justification                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React 19                        | Oui                                                                  | Cohérence avec UPK, écosystème, compétences existantes                                                                                                        |
| TypeScript `strict`             | Oui                                                                  | Exigé par le cahier des charges ; `noUncheckedIndexedAccess` activé                                                                                           |
| Vite                            | Oui                                                                  | Build rapide, standard Cloudflare Pages                                                                                                                       |
| Tailwind CSS 4                  | Oui                                                                  | Même majeure qu'UPK (`@tailwindcss/vite`), tokens via variables CSS                                                                                           |
| **Pré-rendu statique au build** | Oui                                                                  | 10 pages corporate : aucun besoin de serveur. HTML complet par route → SEO, Open Graph et LCP bien meilleurs qu'une SPA cliente                               |
| Routeur                         | React Router 7 (data router) avec pré-rendu, **ou** `vite-react-ssg` | Le pré-rendu évite d'introduire un runtime SSR à maintenir                                                                                                    |
| Serveur                         | **Uniquement** `functions/api/contact.ts` (Pages Functions)          | Le formulaire est la seule fonctionnalité dynamique                                                                                                           |
| Base de données                 | **Aucune**                                                           | Interdit par le cahier des charges                                                                                                                            |
| Astro                           | Écarté                                                               | Excellent techniquement, mais le cahier des charges privilégie explicitement React + Vite ; l'écart devrait être justifié sans bénéfice décisif pour 10 pages |

### 10.2 Structure cible (adaptée au besoin réel, sans dossiers vides)

```text
Vitrine-UPK/
├── public/
│   ├── images/            # photos optimisées (AVIF/WebP + fallback)
│   ├── icons/             # favicons dérivés
│   └── logo/              # upk-logo.png (copie), + SVG si fourni
├── src/
│   ├── components/        # Button, Card, Section, Field, Header, Footer, Seo
│   ├── content/           # actualités, réalisations, activités (TS typés)
│   ├── layouts/           # Layout racine (header/footer/skip-link)
│   ├── pages/             # 10 pages
│   ├── styles/            # tokens.css (copie des valeurs UPK) + app.css
│   ├── lib/               # seo, routes, helpers
│   └── types/
├── functions/api/contact.ts
├── tests/                 # unitaires + e2e Playwright
├── docs/                  # ARCHITECTURE, SECURITY, DEPLOYMENT, SEO, CONTENT, TESTING, AI_HANDOFF, AUDIT_PHASE1
├── .github/workflows/ci.yml
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

Pas de dossier `services/` générique : un seul service (`contact`). Pas de `assets/` séparé de `public/` si aucun asset bundlé n'est nécessaire.

### 10.3 Contenus sans dashboard

Les contenus vivent dans `src/content/*.ts` typés (`NewsItem`, `Project`, `Activity`, `Solution`), validés à la compilation. Une actualité = une entrée typée + une image. La mise à jour = commit sur `main` + déploiement. Aucune interface d'administration, aucune base, aucune authentification.

---

## 11. Formulaire de contact — fonctionnement proposé

```text
Visiteur → POST /api/contact (Pages Function)
  1. Vérification de l'origine (Origin/Referer = https://www.universpk.com)
  2. Vérification de la taille de la requête (≤ 16 Ko)
  3. Honeypot vide
  4. Validation Turnstile (siteverify, secret en variable d'environnement)
  5. Limitation de fréquence (KV, clé = SHA-256(IP + sel), 5 / heure)
  6. Validation stricte des champs (longueurs, format e-mail, caractères de contrôle)
  7. Nettoyage des entrées + refus des CR/LF dans les en-têtes
  8. Envoi de l'e-mail (destinataire fixe, Reply-To = visiteur)
  9. Réponse { ok: true } uniquement si le fournisseur a accepté le message
```

| Champ         | Obligatoire | Limite                         |
| ------------- | ----------- | ------------------------------ |
| Nom et prénom | Oui         | 2–80 caractères                |
| E-mail        | Oui         | 254 caractères, format vérifié |
| Organisation  | Non         | 0–120 caractères               |
| Sujet         | Oui         | 3–140 caractères               |
| Message       | Oui         | 20–4 000 caractères            |

Règles non négociables :

- **Destinataire fixe côté serveur** (jamais une valeur fournie par le visiteur).
- `From:` = adresse technique du domaine (`no-reply@universpk.com`) ; `Reply-To:` = adresse du visiteur, après validation.
- **Aucun stockage** : pas de table, pas de fichier, pas de KV de messages. Les journaux se limitent à `{ requestId, status, durationMs, errorCode }`, sans nom, e-mail ni contenu.
- **Aucun succès affiché sans accusé du fournisseur.**
- Messages d'erreur publics : champ manquant, e-mail invalide, message trop long, service indisponible, échec d'envoi — jamais de détail technique.
- En cas d'échec : réessai proposé + adresse e-mail officielle affichée.

---

## 12. Fournisseur d'e-mail — étude et recommandation

Contexte technique constaté sur la zone `universpk.com` :

- MX = `route1/2/3.mx.cloudflare.net` → **Cloudflare Email Routing est déjà activé** ;
- `TXT universpk.com = "v=spf1 include:_spf.mx.cloudflare.net ~all"` ;
- `_dmarc = "v=DMARC1; p=reject;"` → **toute rupture d'alignement SPF/DKIM fait rejeter le message** ;
- le Worker `upk` déclare déjà `[[send_email]] name = "EMAIL"`, `allowed_sender_addresses = ["no-reply@universpk.com"]` et l'utilise pour les e-mails d'authentification ;
- aucun enregistrement CAA (aucune contrainte d'autorité de certification).

| Option                                         | Coût                | Configuration                                                                 | Avantages                                                                                             | Limites                                                                                                                                                                      |
| ---------------------------------------------- | ------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Cloudflare Email Workers (`send_email`)** | inclus              | Aucune (binding existant)                                                     | Aucun fournisseur supplémentaire, aucun DNS à modifier, alignement DMARC natif, même compte que l'app | Quotas d'envoi Cloudflare ; la livraison vers des destinataires arbitraires doit être **testée** (une vérification de destination peut s'appliquer) ; journalisation limitée |
| **B. Resend**                                  | gratuit ~3 000/mois | Clé API + enregistrements DKIM/SPF sur un sous-domaine (`send.universpk.com`) | API simple, bonne délivrabilité, journalisation                                                       | **Écriture DNS nécessaire** (autorisation requise) ; dépendance externe ; risque de collision avec `p=reject` si l'alignement est mal configuré                              |
| **C. Brevo**                                   | gratuit ~300/jour   | Clé API + DKIM                                                                | Offre européenne, journalisation                                                                      | Idem B                                                                                                                                                                       |

**Recommandation : A en priorité**, avec repli documenté sur **B** si le test d'envoi vers une adresse externe échoue en Phase 5. Cette approche minimise les mutations DNS sur une zone qui porte déjà la messagerie et un `p=reject`.

---

## 13. Exigences de sécurité

### 13.1 En-têtes HTTP de la vitrine (propres au projet, à ne pas copier de l'app)

| En-tête                      | Valeur cible                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Content-Security-Policy`    | `default-src 'self'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security`  | `max-age=31536000; includeSubDomains` (jamais `preload` sans décision explicite)                                                                                                                                                                                                                                                                 |
| `X-Content-Type-Options`     | `nosniff`                                                                                                                                                                                                                                                                                                                                        |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                                                                                                                                                                                                                                                                                                                |
| `Permissions-Policy`         | `geolocation=(), microphone=(), camera=(), payment=()`                                                                                                                                                                                                                                                                                           |
| `X-Frame-Options`            | `DENY` (redondant avec `frame-ancestors`, conservé pour les clients anciens)                                                                                                                                                                                                                                                                     |
| `Cross-Origin-Opener-Policy` | `same-origin`                                                                                                                                                                                                                                                                                                                                    |

La CSP sera **testée** (build réel + parcours Playwright) : une CSP non testée est une régression en attente.

### 13.2 Secrets

- Aucun secret dans le dépôt ni dans le bundle client. Uniquement des variables d'environnement Pages (`TURNSTILE_SECRET_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `RATE_LIMIT_SALT`, éventuelle `RESEND_API_KEY`).
- La clé publique Turnstile (`VITE_*`) est publique par nature.
- Aucun `.dev.vars` ni `.env` versionné (`.gitignore` dès la Phase 2).

### 13.3 Données personnelles

- Collecte minimale (5 champs, dont 1 facultatif), finalité unique (répondre à la demande).
- Aucune conservation côté vitrine ; la durée de conservation est celle de la boîte e-mail de destination, à documenter dans la politique de confidentialité.
- Aucun cookie non essentiel → **aucun bandeau de consentement** (conforme à la consigne du cahier des charges).
- Prestataires à citer : Cloudflare (hébergement, Turnstile, e-mail) ; fournisseur d'e-mail retenu.
- Aucune mention de certification ou de conformité non vérifiée.

---

## 14. Déploiement indépendant et état réel des domaines

### 14.1 Constats (lecture seule)

| Élément                            | Constat                                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------- |
| Projets Cloudflare Pages           | **0** — aucun conflit de nom                                                                      |
| Worker `upk` — custom domains      | `universpk.com`, **`www.universpk.com`**, `superadmin.universpk.com` (environnement `production`) |
| Routes de zone (`/workers/routes`) | **vides** → l'attachement se fait par _custom domains_, pas par route                             |
| `GET https://www.universpk.com/fr` | **200**, mêmes en-têtes que l'apex (CSP, HSTS, `permissions-policy` identiques)                   |
| `GET https://www.universpk.com/`   | **307 → /fr** (comme l'apex)                                                                      |
| Redirection apex ↔ www             | **Aucune** (ni l'un ni l'autre ne redirige vers l'autre)                                          |
| DNS apex                           | A `104.21.84.47`, `172.67.186.142` (proxifié)                                                     |
| DNS www                            | A `104.21.84.47`, `172.67.186.142` (proxifié)                                                     |
| NS                                 | `abby.ns.cloudflare.com`, `damiete.ns.cloudflare.com`                                             |
| CAA                                | aucun → Pages pourra émettre ses certificats                                                      |
| MX / SPF / DMARC                   | Email Routing Cloudflare / `~all` / `p=reject`                                                    |
| Plan de zone                       | **Free Website** (pas de WAF avancé ; règles de limitation limitées)                              |

### 14.2 Ce que cela implique

Pour que `www.universpk.com` affiche la vitrine, il faut, dans cet ordre :

1. créer le projet Pages `vitrine-upk` et le déployer sur son domaine `*.pages.dev` (aucun impact production) ;
2. valider entièrement la vitrine sur `*.pages.dev` (recette §18) ;
3. **retirer `www.universpk.com` des custom domains du Worker `upk`** — _mutation de production_ ;
4. **attacher `www.universpk.com` au projet Pages** — Cloudflare crée alors l'enregistrement DNS et le certificat ;
5. vérifier : apex = application, www = vitrine, aucun certificat invalide, aucune redirection croisée.

Les étapes 3 et 4 se font dans la même fenêtre : entre les deux, `www` renvoie une erreur. **Aucune de ces opérations ne sera exécutée sans votre autorisation explicite.**

### 14.3 Prévisualisation

Le cahier des charges interdit les branches Git. La prévisualisation se fera donc par un **second projet Pages** (`vitrine-upk-preview`) alimenté par déploiement direct (`wrangler pages deploy`), ou par le domaine `*.pages.dev` du projet de production avant bascule. Aucune branche, aucune PR.

### 14.4 Retour arrière

En cas de problème après bascule : réattacher `www.universpk.com` au Worker `upk` (opération inverse, ~1 min) et retirer le domaine du projet Pages. Cette procédure sera écrite dans `docs/DEPLOYMENT.md` avec les identifiants de ressources (sans secret).

---

## 15. Risques concernant les domaines et l'application UPK

| #   | Risque                                                                                                                                          | Gravité              | Détail                                                                                                                                                                             | Atténuation                                                                                                                                                                          |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R1  | **`www` est aujourd'hui une custom domain du Worker `upk`**                                                                                     | **Élevée**           | La bascule exige de détacher `www` du Worker. Une erreur de manipulation peut rendre `www` indisponible (l'apex n'est pas affecté).                                                | Fenêtre courte, procédure écrite, retour arrière testé, autorisation explicite                                                                                                       |
| R2  | **UPK fait confiance à l'origine `https://www.universpk.com`** (`apps/web/src/lib/auth.server.ts` : `trustedOrigins` et `baseURL.allowedHosts`) | **Moyenne**          | Après bascule, l'application continuera de considérer `www` comme origine de confiance pour Better Auth, alors que `www` servira un autre contenu.                                 | Ne jamais appeler `/api/auth/*` depuis la vitrine ; **documenter comme risque résiduel**. Le corriger supposerait de modifier UPK → hors périmètre, décision séparée du propriétaire |
| R3  | **Doublons SEO** : `www` sert actuellement l'application avec `canonical = https://universpk.com/...`                                           | Moyenne              | Si Google a indexé des URL `www`, elles renverront 404 après bascule.                                                                                                              | Vérifier la couverture d'indexation avant bascule ; décider du sort des anciennes URL `www` (§16.3)                                                                                  |
| R4  | **Interdiction de redirection entre les deux plateformes** vs hygiène SEO                                                                       | Moyenne              | Le cahier des charges interdit toute redirection apex ↔ www. Une redirection `www/<chemin app> → universpk.com/<chemin>` serait pourtant la bonne pratique pour les anciennes URL. | **Décision propriétaire requise** (§20, D6) : aucune redirection (règle stricte) ou redirections ciblées limitées aux chemins de l'application                                       |
| R5  | `robots.txt` et `sitemap.xml` servis sur `www` par l'application aujourd'hui                                                                    | Faible               | Après bascule, la vitrine doit servir **ses propres** `robots.txt` et `sitemap.xml`.                                                                                               | Fichiers statiques dans `public/`                                                                                                                                                    |
| R6  | Zone en plan **Free**                                                                                                                           | Faible               | Pas de règles WAF avancées ; limitation de fréquence à implémenter applicativement (KV)                                                                                            | Turnstile + KV + honeypot                                                                                                                                                            |
| R7  | `DMARC p=reject`                                                                                                                                | Moyenne              | Un envoi mal aligné est rejeté silencieusement côté destinataire                                                                                                                   | Utiliser Cloudflare `send_email` (aligné) ; tester avant mise en ligne                                                                                                               |
| R8  | Jeton Cloudflare insuffisant pour lire le DNS                                                                                                   | Faible               | Empêche un inventaire DNS exhaustif                                                                                                                                                | Demander un accès lecture DNS ou un export, avant la Phase 8                                                                                                                         |
| R9  | Aucune information institutionnelle vérifiable                                                                                                  | **Élevée (contenu)** | Empêche de rédiger « À propos », « Activités », « Réalisations », mentions légales                                                                                                 | Checklist §9                                                                                                                                                                         |

---

## 16. SEO

### 16.1 Canonique et métadonnées

- Domaine canonique unique de la vitrine : **`https://www.universpk.com`** (`<link rel="canonical">` sur chaque page, `og:url` identique).
- Un `<title>` unique et une `meta description` propre par page.
- Un seul `H1` par page, hiérarchie `H2`/`H3` cohérente.
- URL propres, sans paramètre, sans slash final redondant.
- `lang="fr"` (ou par langue si multilingue), `dir` cohérent.

### 16.2 Fichiers techniques

- `public/robots.txt` : `User-agent: *`, `Allow: /`, `Sitemap: https://www.universpk.com/sitemap.xml`.
- `sitemap.xml` généré au build à partir de la liste des routes (dix URL maximum).
- Données structurées JSON-LD : `Organization` (nom, logo, URL, `sameAs` **uniquement** si des comptes officiels existent, `contactPoint` si e-mail/téléphone confirmés) et `WebSite`. Aucune donnée inventée, aucun `aggregateRating`, aucun `address` non confirmé.
- `404` réelle avec code HTTP 404 (Pages : `public/404.html`).
- Open Graph + Twitter Card par page, image 1200 × 630 propre à la vitrine.

### 16.3 Point d'attention

L'application déclare aujourd'hui `canonical = https://universpk.com/fr` et un `robots.txt` permissif. **Rien ne doit être modifié côté application.** La vitrine se contentera de déclarer son propre canonique sur `www`. Le traitement des anciennes URL `www` de l'application relève de la décision D6.

---

## 17. Performance

Objectifs du cahier des charges : Performance ≥ 90, Accessibilité ≥ 95, Bonnes pratiques ≥ 95, SEO ≥ 95 — **mesurés**, jamais déclarés.

Moyens prévus :

- pré-rendu statique (HTML complet, pas de hydration inutile) ;
- budget JS : ≤ 120 Ko gzip pour la page d'accueil (React + routeur) ;
- polices : un seul fichier `woff2` (Inter, sous-ensemble latin), `preload`, `swap` ;
- images : AVIF + WebP, `srcset`, `loading="lazy"` sauf image du hero, dimensions explicites pour éviter le CLS ;
- logo : tailles pré-rendues, pas de re-encodage répété ;
- CSS : un seul fichier, tokens en variables, Tailwind en mode JIT ;
- aucun script tiers (pas d'analytics par défaut ; si un outil est ajouté plus tard, il faudra une décision et une mention en confidentialité) ;
- cache : `immutable` sur les assets hachés, `max-age` court sur le HTML ;
- mesure : Lighthouse CI sur le build réel, aux formats mobile et desktop, résultats archivés dans `docs/TESTING.md`.

---

## 18. Tests et intégration continue

| Niveau        | Outil                                    | Contenu                                                                                                                                                                               |
| ------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Types         | `tsc --noEmit`                           | TypeScript strict                                                                                                                                                                     |
| Lint          | ESLint 9 + Prettier                      | Style, imports, hooks                                                                                                                                                                 |
| Unitaires     | Vitest + Testing Library                 | Validation du formulaire, fonctions de contenu, génération du sitemap, helpers SEO                                                                                                    |
| Bout en bout  | Playwright                               | 10 pages, navigation, menu mobile, 404, formulaire (succès, e-mail invalide, champs vides, message trop long, double soumission, honeypot, Turnstile absent), responsive 360/768/1280 |
| Accessibilité | axe-core dans Playwright                 | Contrastes, libellés, focus, structure                                                                                                                                                |
| Performance   | Lighthouse CI                            | Seuils du §17, échec du job si non atteints                                                                                                                                           |
| Liens         | Vérification interne + externes          | Aucun lien mort, aucune ressource 404                                                                                                                                                 |
| Sécurité      | `npm audit --omit=dev`, vérification CSP | Aucune violation CSP pendant les parcours                                                                                                                                             |

Workflow GitHub Actions unique : `install → typecheck → lint → test → build → e2e → lighthouse`. Aucun déploiement automatique en production sans validation (§20, D5).

---

## 19. Plan d'exécution proposé

| Phase                         | Livrable                                                                                                                   | Prérequis                         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| **2. Fondation**              | Projet Vite/React/TS/Tailwind, tokens, CI, `.gitignore`, README, `docs/ARCHITECTURE.md`                                    | Validation de ce rapport          |
| **3. Design system**          | Tokens (clair/sombre), logo, typographie, `Button`, `Card`, `Section`, `Header`, `Footer`, `Field`, `Seo`                  | Décisions D1–D3                   |
| **4. Pages**                  | Accueil, À propos, Nos activités, Nos solutions, Réalisations, Actualités, Contact, Mentions légales, Confidentialité, 404 | **Informations §9 (1–10)**        |
| **5. Formulaire**             | `functions/api/contact.ts`, Turnstile, KV, envoi réel, tests                                                               | D4 (e-mail de réception), secrets |
| **6. SEO & perf**             | Canoniques, sitemap, robots, JSON-LD, OG, images, Lighthouse                                                               | Phase 4                           |
| **7. Recette**                | Rapport de tests, captures, résultats Lighthouse, checklist                                                                | Phase 5–6                         |
| **8. Préparation production** | Projet Pages, prévisualisation, plan de bascule `www`, procédure de retour arrière, autorisation                           | D5, D6, accès DNS                 |

---

## 20. Décisions à valider avant la Phase 2

| #      | Décision                                                  | Recommandation                                                                 | Impact si refusée                            |
| ------ | --------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| **D1** | Palette : `#FF1744` / `#FF6B35`, texte rouge en `#C4002F` | Accepter                                                                       | Bloque le design system                      |
| **D2** | Langues de la vitrine                                     | **Français seul** en v1, structure prête pour l'i18n                           | Double/triple le volume de contenu à valider |
| **D3** | Typographie                                               | **Auto-héberger Inter** (woff2, sous-ensemble latin)                           | Rendu dépendant de l'OS                      |
| **D4** | Adresse de réception du formulaire                        | `universpk1@gmail.com` **à confirmer**, ou création de `contact@universpk.com` | Bloque la Phase 5                            |
| **D5** | Déploiement                                               | Cloudflare Pages, validation manuelle avant production                         | —                                            |
| **D6** | Anciennes URL `www` de l'application après bascule        | **Aucune redirection** (règle stricte du cahier des charges), 404 vitrine      | Perte de références indexées sur `www`       |
| **D7** | Logo SVG                                                  | À demander ; sinon PNG tel quel                                                | Qualité visuelle dégradée sur écrans HiDPI   |
| **D8** | Réseaux sociaux                                           | Ne rien afficher tant qu'aucun compte officiel n'est confirmé                  | Footer sans liens sociaux                    |

---

## 21. Ce que cet audit n'a pas pu vérifier

- **Enregistrements DNS détaillés** (le jeton Cloudflare refuse `dns_records`) : les valeurs proviennent du DNS public uniquement.
- **Configuration Email Routing** (destinations vérifiées, règles) : endpoint refusé par le jeton.
- **Capacité réelle d'envoi vers des destinataires arbitraires** via `send_email` : à tester en Phase 5.
- **Indexation Google effective** de `www.universpk.com` : non mesurable depuis cet environnement ; à vérifier dans Search Console avant la bascule.
- **Existence d'un logo SVG** hors dépôt : à confirmer auprès du propriétaire.
- **Historique Git complet d'UPK** : clone superficiel (`--depth 1`), suffisant pour l'audit de l'état courant.

---

_Rapport établi en lecture seule. Aucun fichier du dépôt `benwahab/UPK` n'a été modifié. Aucune ressource Cloudflare n'a été mutée. Aucune donnée n'a été inventée : les informations manquantes sont listées au §9 et attendent votre validation._
