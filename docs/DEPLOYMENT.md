# Déploiement — site vitrine Univers PK

> Aucune publication en production ni mutation de domaine n'a été effectuée.
> La cible du dépôt est le Worker Cloudflare indépendant nommé vitrine-upk.

## 1. Cibles impératives

| Ressource             | Destination                        |
| --------------------- | ---------------------------------- |
| Dépôt                 | benwahab/Vitrine-UPK               |
| Branche               | main uniquement                    |
| Worker vitrine        | vitrine-upk                        |
| Site vitrine          | https://www.universpk.com          |
| Application existante | https://universpk.com → Worker upk |

Ne jamais modifier le Worker upk ni l'association de l'apex universpk.com.

## 2. Domaine : précaution obligatoire

www.universpk.com et universpk.com sont actuellement associés au Worker existant upk.
Déplacer www vers vitrine-upk est une mutation de production.

Avant ce transfert :

1. relire les domaines personnalisés et routes du Worker upk ;
2. consigner l'état permettant un retour arrière ;
3. vérifier la vitrine sur son URL workers.dev ;
4. obtenir l'autorisation explicite pour déplacer uniquement www ;
5. confirmer que l'apex reste attaché à upk.

Aucune redirection entre l'apex et www ne doit être créée.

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

wrangler.toml définit le nom vitrine-upk, l'entrée src/worker.ts et les Static Assets
servis depuis build/client. Le Worker route /api/contact vers la fonction serveur et
transmet les autres requêtes au binding ASSETS.

Prévisualisation locale :

\`\`\`bash
npm run build
npx wrangler dev
\`\`\`

Déploiement, uniquement après autorisation explicite :

\`\`\`bash
npm run build
npx wrangler deploy
\`\`\`

Le Worker doit d'abord être testé sur workers.dev. Aucun domaine personnalisé ne doit être
raccordé avant la vérification.

## 5. Connexion GitHub / déploiement continu

La cible souhaitée est benwahab/Vitrine-UPK, branche main, Worker vitrine-upk.

| Paramètre      | Valeur                  |
| -------------- | ----------------------- |
| Repository     | benwahab/Vitrine-UPK    |
| Branch         | main                    |
| Build command  | npm ci && npm run build |
| Deploy command | npx wrangler deploy     |
| Worker         | vitrine-upk             |

La connexion Workers Builds et le jeton dédié doivent être vérifiés. Ne pas réutiliser le
jeton d'un autre projet. Le déploiement automatique n'est pas encore configuré.

## 6. Secrets, variables et KV

À configurer dans le Worker Cloudflare, jamais dans Git :

| Nom                     | Type              | Rôle                             |
| ----------------------- | ----------------- | -------------------------------- |
| TURNSTILE_SECRET_KEY    | secret            | Vérification serveur Turnstile   |
| RATE_LIMIT_SALT         | secret            | Sel du hachage d'IP              |
| CONTACT_TO              | variable          | universpk1@gmail.com             |
| CONTACT_FROM            | variable          | contact@universpk.com            |
| ALLOWED_ORIGINS         | variable          | https://www.universpk.com        |
| VITE_TURNSTILE_SITE_KEY | variable de build | Clé publique Turnstile           |

Créer un namespace KV dédié à la vitrine, sans réutiliser celui d'un autre projet :

\`\`\`bash
npx wrangler kv namespace create VITRINE_UPK_RATE_LIMIT
\`\`\`

Renseigner son identifiant dans wrangler.toml sous [[kv_namespaces]] avec le binding
RATE_LIMIT. Tant que KV ou le sel manque, l'API renvoie 503 et n'envoie aucun message.

L'envoi utilise le binding natif Cloudflare Email Service `EMAIL`, déclaré dans
`wrangler.toml` avec `[[send_email]]`. Aucun fournisseur tiers ni clé API d'e-mail n'est
utilisé. Le domaine `universpk.com` est déjà activé pour Email Sending et son statut DNS
est `ready`. Le destinataire et l'expéditeur validés sont configurés dans `[vars]`.
Aucun secret ne doit être copié dans le dépôt.

## 7. Domaine personnalisé

Cette étape requiert une autorisation explicite.

1. Vérifier vitrine-upk sur workers.dev.
2. Vérifier que upk sert toujours l'apex.
3. Retirer uniquement www.universpk.com du Worker upk.
4. Associer www.universpk.com au Worker vitrine-upk.
5. Vérifier DNS, HTTPS, contenu et formulaire.
6. Confirmer que universpk.com sert toujours l'application UPK.

Ne jamais supprimer ni modifier l'association de universpk.com.

## 8. Vérifications après raccordement

\`\`\`bash
curl -sI https://www.universpk.com
curl -sI https://universpk.com
\`\`\`

Contrôler la vitrine sur www, l'application sur l'apex, les certificats HTTPS, l'absence de
redirection entre les domaines, le sitemap, robots.txt, le statut 404, les en-têtes de
sécurité et l'envoi réel d'un e-mail. Effectuer aussi un test mobile Android.

## 9. Retour arrière

En cas de problème après le transfert de www :

1. retirer www.universpk.com du Worker vitrine-upk ;
2. réassocier uniquement www au Worker upk selon l'état consigné avant l'opération ;
3. vérifier l'application sur www et sur l'apex ;
4. conserver le Worker vitrine et son dépôt.

## 10. État actuel

- Entrée Worker et configuration Static Assets : ajoutées au dépôt.
- Worker placeholder créé antérieurement : nom Cloudflare à harmoniser avec vitrine-upk.
- Connexion GitHub Workers Builds : non confirmée.
- Namespace KV dédié et secrets : à configurer.
- Domaine www : toujours associé à l'ancien Worker upk.
- Apex universpk.com : doit rester sur l'application UPK.
- Aucun déploiement de la vitrine ni changement DNS effectué.
