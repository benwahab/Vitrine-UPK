# Sécurité — site vitrine Univers PK

## 1. Périmètre

Les pages sont statiques. La partie serveur comprend `POST /api/contact`, les contenus et médias
publics, et le tableau de bord de `admin.universpk.com`. La surface d'attaque comprend :

1. les dépendances JavaScript livrées au navigateur ;
2. l'endpoint du formulaire et l'API du tableau de bord ;
3. les secrets Cloudflare ;
4. les en-têtes HTTP.

L'application UPK n'est jamais concernée par ces réglages : elle possède son propre
déploiement, ses propres en-têtes et sa propre configuration.

## 2. Secrets

| Nom                                             | Type          | Où                                                                 |
| ----------------------------------------------- | ------------- | ------------------------------------------------------------------ |
| `TURNSTILE_SECRET_KEY`                          | secret        | Cloudflare (Worker vitrine-upk > Settings > Variables and Secrets) |
| `RATE_LIMIT_SALT`                               | secret        | Cloudflare                                                         |
| `CONTACT_TO`, `CONTACT_FROM`, `ALLOWED_ORIGINS` | configuration | `wrangler.toml` / Cloudflare                                       |
| `VITE_TURNSTILE_SITE_KEY`                       | public        | `.env` de build (clé publique Turnstile)                           |

Règles :

- aucun secret dans le dépôt, dans `src/` ou dans `public/` ;
- `.env` et `.dev.vars` sont ignorés par Git ;
- la clé publique Turnstile est la seule valeur exposée au navigateur, par conception.

## 3. Validation du formulaire

La validation est **partagée** entre le navigateur et le serveur
(`src/lib/contact-validation.ts`), ce qui garantit des règles identiques :

- nom : 2 à 80 caractères, une seule ligne ;
- e-mail : format vérifié, 254 caractères maximum, refus des sauts de ligne et caractères de
  contrôle (protection contre l'injection d'en-têtes e-mail) ;
- organisation : 120 caractères maximum, facultative ;
- sujet : 3 à 140 caractères, une seule ligne ;
- message : 20 à 4000 caractères.

Le serveur revalide systématiquement, même si le navigateur a déjà validé.

## 4. Injection d'en-têtes e-mail

- L'adresse fournie par le visiteur n'est jamais utilisée comme expéditeur : elle sert
  uniquement de `Reply-To`.
- Les retours chariot sont refusés dans tous les champs d'une seule ligne.
- L'objet de l'e-mail est préfixé et construit côté serveur.

## 5. Anti-spam

| Mesure                  | Mise en œuvre                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Champ piège             | `website`, masqué en CSS, non focalisable ; s'il est rempli, la requête renvoie 200 sans envoi                           |
| Turnstile               | Vérification serveur via `siteverify`, jeton obligatoire                                                                 |
| Limitation de fréquence | KV : 5 envois par heure et par adresse IP **hachée** (SHA-256 + sel) ; refus 503 si KV ou le sel est absent/inaccessible |
| Taille du corps         | 16 Ko maximum                                                                                                            |
| Type de contenu         | `application/json` obligatoire                                                                                           |
| Origine                 | `Origin` ou `Referer` doit figurer dans `ALLOWED_ORIGINS`                                                                |

Si le binding KV ou le sel de hachage est absent, le serveur échoue fermé (503) et n'envoie aucun e-mail. Une indisponibilité de KV pendant la lecture ou l'écriture doit également produire une erreur 503, jamais contourner la limite.

La limite basée sur KV reste une protection anti-abus pratique, mais KV est éventuellement cohérent et ne fournit pas une incrémentation atomique : elle ne constitue donc pas un compteur strict face à des requêtes simultanées. Si une garantie stricte devient nécessaire, il faudra discuter d'un stockage atomique (par exemple Durable Objects) avant d'ajouter ce service.

Aucun CAPTCHA visible n'est affiché tant que Turnstile fonctionne en mode invisible.

## 6. Données personnelles

- Aucun stockage applicatif des messages de contact (la base D1 ne contient que les contenus du
  site et le journal d'administration).
- L'adresse IP n'est jamais conservée en clair : seul un hachage salé est stocké, avec une
  expiration d'une heure.
- Les journaux ne contiennent ni nom, ni e-mail, ni contenu du message : uniquement
  `requestId`, statut HTTP et durée.
- Le contenu des messages est conservé par la messagerie du destinataire et traité par Cloudflare
  Email Service selon ses conditions de service et de conservation.

## 6 bis. Tableau de bord

- Une seule adresse autorisée ; code à 6 chiffres envoyé par e-mail, valable 5 minutes, usage
  unique, 5 essais maximum.
- Demandes de code limitées par IP hachée (5 par 15 minutes) et espacées de 60 secondes.
- Session de 8 heures dans un cookie `__Host-` (`HttpOnly`, `Secure`, `SameSite=Strict`) ; seul
  le hachage du jeton est conservé dans KV.
- Les requêtes de modification exigent l'origine `https://admin.universpk.com`.
- La durée de conservation du journal `admin_audit_log` reste à définir.

## 7. En-têtes HTTP (`public/_headers`)

| En-tête                      | Valeur                                                                                                                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Content-Security-Policy`    | `default-src 'self'` ; `script-src 'self' <empreintes sha256 des scripts inline> https://challenges.cloudflare.com` ; `style-src 'self' 'unsafe-inline'` ; `img-src 'self' data:` ; `connect-src 'self' https://challenges.cloudflare.com` ; `frame-ancestors 'none'` ; `object-src 'none'` |
| `Strict-Transport-Security`  | `max-age=31536000; includeSubDomains`                                                                                                                                                                                                                                                       |
| `X-Content-Type-Options`     | `nosniff`                                                                                                                                                                                                                                                                                   |
| `X-Frame-Options`            | `DENY`                                                                                                                                                                                                                                                                                      |
| `Referrer-Policy`            | `strict-origin-when-cross-origin`                                                                                                                                                                                                                                                           |
| `Permissions-Policy`         | `geolocation=(), microphone=(), camera=(), payment=()`                                                                                                                                                                                                                                      |
| `Cross-Origin-Opener-Policy` | `same-origin`                                                                                                                                                                                                                                                                               |

Remarques :

- `'unsafe-inline'` n'est autorisé que pour les **styles** (attribut `style` des visuels).
  Aucun `'unsafe-inline'` n'est accordé aux scripts.
- React Router écrit le contexte d'hydratation dans des scripts inline : `scripts/postbuild.mjs`
  calcule l'empreinte SHA-256 de chacun d'eux (toutes pages confondues) et l'ajoute à
  `script-src` dans `build/client/_headers`. Sans ces empreintes, le navigateur bloque
  l'hydratation et la page reste inerte malgré un rendu correct. La CI vérifie leur présence.
- Cloudflare Web Analytics est injecté par la zone sur les réponses HTML ; la CSP le bloque
  volontairement (aucun traceur tiers sans consentement). Le seul effet visible est un message
  dans la console du navigateur.
- La CSP doit être revérifiée si Turnstile ou un outil d'analyse est ajouté.
- `X-Frame-Options: DENY` et `frame-ancestors 'none'` empêchent toute intégration du site dans
  une iframe tierce.

## 8. Sécurité du build

- Dépendances installées avec `npm ci` (versions verrouillées par `package-lock.json`).
- Aucun script tiers, aucune police distante, aucun CDN : le site ne charge que ses propres
  fichiers et Turnstile.
- `npm audit` doit être exécuté avant chaque mise en production.

## 9. Réponses d'erreur

Les erreurs techniques ne sont jamais renvoyées au navigateur : les réponses se limitent à un
code (`origin_not_allowed`, `rate_limited`, `delivery_failed`, …). Le détail reste dans les
journaux Cloudflare, sans donnée personnelle.

## 10. À faire avant la mise en production

1. Configurer les secrets Cloudflare `TURNSTILE_SECRET_KEY` et `RATE_LIMIT_SALT`.
2. Activer Turnstile sur le domaine `www.universpk.com` uniquement.
3. Vérifier la CSP en conditions réelles (aucune erreur dans la console du navigateur).
4. Tester la limitation de fréquence avec une adresse IP réelle.
5. Vérifier que `ALLOWED_ORIGINS` ne contient ni domaine de prévisualisation public, ni `*`.
