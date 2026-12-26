# Déploiement — site vitrine Univers PK

> La CI publie le Worker `vitrine-upk` à chaque push sur `main`, après les contrôles et les tests.

## 1. Cibles impératives

| Ressource             | Destination                        |
| --------------------- | ---------------------------------- |
| Dépôt                 | benwahab/Vitrine-UPK               |
| Branche               | main uniquement                    |
| Worker vitrine        | vitrine-upk                        |
| Site vitrine          | https://www.universpk.com          |
| Tableau de bord       | https://admin.universpk.com        |
| Application existante | https://universpk.com → Worker upk |

Ne jamais modifier le Worker upk ni l'association de l'apex universpk.com.

## 2. Domaines

`www.universpk.com` et `admin.universpk.com` servent le Worker `vitrine-upk` ; `universpk.com`
reste sur le Worker `upk`. Ne modifier aucun domaine sans autorisation explicite. Aucune
redirection entre l'apex et `www`.

## 3. Build et contrôles

\`\`\`bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
\`\`\`

Le build produit les pages pré-rendues dans build/client, avec 404.html et sitemap.xml.

## 4. Configuration du Worker

wrangler.toml définit le nom vitrine-upk, l'entrée src/worker.ts, les Static Assets de
build/client, le KV `RATE_LIMIT`, la base D1 `CONTENT_DB` et le bucket R2 `MEDIA_BUCKET`.
Le build produit aussi le tableau de bord dans build/client/_admin.

Prévisualisation locale :

\`\`\`bash
npm run build
npx wrangler dev
\`\`\`

## 5. Déploiement continu

Le job `deploy` de `.github/workflows/ci.yml` lance `wrangler deploy` à chaque push sur `main`,
si le secret GitHub `CLOUDFLARE_API_TOKEN` est présent. Un push vaut donc mise en production.

## 6. Secrets, variables et KV

À configurer dans le Worker Cloudflare, jamais dans Git :

| Nom                     | Type              | Rôle                           |
| ----------------------- | ----------------- | ------------------------------ |
| TURNSTILE_SECRET_KEY    | secret            | Vérification serveur Turnstile |
| RATE_LIMIT_SALT         | secret            | Sel du hachage d'IP            |
| CONTACT_TO              | variable          | universpk1@gmail.com           |
| CONTACT_FROM            | variable          | contact@universpk.com          |
| ALLOWED_ORIGINS         | variable          | https://www.universpk.com      |
| VITE_TURNSTILE_SITE_KEY | variable de build | Clé publique Turnstile         |

Sans le namespace KV `RATE_LIMIT` ou le sel, l'API de contact renvoie 503 et n'envoie rien.

L'envoi utilise le binding natif Cloudflare Email Service `EMAIL`, déclaré dans
`wrangler.toml` avec `[[send_email]]`. Aucun fournisseur tiers ni clé API d'e-mail n'est
utilisé. Le domaine `universpk.com` est déjà activé pour Email Sending et son statut DNS
est `ready`. Le destinataire et l'expéditeur validés sont configurés dans `[vars]`.
Aucun secret ne doit être copié dans le dépôt.

## 7. Vérifications après publication

Contrôler la vitrine sur `www`, le tableau de bord sur `admin` (réception du code e-mail,
connexion, enregistrement), l'application sur l'apex, les certificats HTTPS, le sitemap, la
page 404 et l'envoi réel du formulaire.

## 8. Retour arrière

Annuler le commit sur `main` (`git revert`) puis pousser : la CI republie la version précédente.
