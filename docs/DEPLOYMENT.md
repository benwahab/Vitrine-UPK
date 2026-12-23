# Déploiement — site vitrine Univers PK

> **Aucune opération de production n'a été effectuée à ce stade.**
> Tout changement DNS, toute association de domaine et toute publication exigent
> l'autorisation explicite du propriétaire du projet.

## 1. Prérequis

- Compte Cloudflare ayant accès à la zone `universpk.com`.
- Projet Cloudflare Pages **distinct** de l'application UPK.
- Node.js 22 ou plus récent.
- Accès au dépôt `benwahab/Vitrine-UPK` (branche `main` uniquement).

## 2. Point de vigilance : `www.universpk.com` est déjà utilisé

L'audit (voir `docs/AUDIT_PHASE1.md` §11) a établi que `www.universpk.com` est un domaine
personnalisé du Worker `upk`, au même titre que l'apex `universpk.com` et
`superadmin.universpk.com`.

Conséquences :

- associer `www.universpk.com` au projet Pages **retire** ce nom du Worker : c'est une
  mutation de production ;
- cette opération ne peut être faite qu'après validation explicite du propriétaire ;
- l'apex `universpk.com` doit rester attaché au Worker de l'application, sans exception ;
- aucune redirection ne doit être créée entre l'apex et `www`.

## 3. Build

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

Le build produit :

- `build/client/` : le site statique pré-rendu (à publier) ;
- `build/client/404.html` : page d'erreur servie avec un statut 404 ;
- `build/client/sitemap.xml` : plan du site sur le domaine canonique.

## 4. Création du projet Pages

```bash
npx wrangler pages project create vitrine-upk --production-branch main
```

Ou via le tableau de bord : **Workers & Pages → Create → Pages → Connect to Git**, dépôt
`benwahab/Vitrine-UPK`, branche `main`.

Paramètres de build :

| Paramètre              | Valeur                        |
| ---------------------- | ----------------------------- |
| Framework preset       | None (commande personnalisée) |
| Build command          | `npm ci && npm run build`     |
| Build output directory | `build/client`                |
| Node version           | 22 (`NODE_VERSION=22`)        |

## 5. Secrets et variables

À définir dans **Settings → Variables and Secrets** du projet Pages :

| Nom                       | Type          | Rôle                                                             |
| ------------------------- | ------------- | ---------------------------------------------------------------- |
| `VITE_TURNSTILE_SITE_KEY` | texte (build) | Clé publique Turnstile                                           |
| `TURNSTILE_SECRET_KEY`    | secret        | Vérification serveur Turnstile                                   |
| `CONTACT_TO`              | texte         | Boîte de réception (à confirmer par le propriétaire)             |
| `CONTACT_FROM`            | texte         | Expéditeur vérifié chez le fournisseur                           |
| `EMAIL_PROVIDER`          | texte         | `resend` ou `brevo`                                              |
| `EMAIL_API_KEY`           | secret        | Clé API du fournisseur                                           |
| `RATE_LIMIT_SALT`         | secret        | Sel du hachage d'IP                                              |
| `ALLOWED_ORIGINS`         | texte         | `https://www.universpk.com` (+ `http://localhost:5173` en local) |

Créer le namespace KV de limitation de fréquence :

```bash
npx wrangler kv namespace create RATE_LIMIT
```

Puis ajouter le binding `RATE_LIMIT` (nom de variable `RATE_LIMIT`) au projet Pages.

`VITE_TURNSTILE_SITE_KEY` doit être présent **au moment du build** : il est intégré au
JavaScript. Les autres valeurs ne sont lues qu'à l'exécution, côté serveur.

## 6. Choix du fournisseur d'e-mail

Les Pages Functions ne supportent pas le binding `send_email` (sous-ensemble de bindings
uniquement : KV, D1, R2, Durable Objects, Queues productrices, Workers AI, etc.).
La fonction utilise donc une API HTTP.

| Fournisseur | Avantages                                                    | Contraintes                                                |
| ----------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| Resend      | API simple, journal de livraison, domaine à vérifier         | Vérification du domaine `universpk.com` par DNS (SPF/DKIM) |
| Brevo       | Expéditeur vérifiable par e-mail, offre gratuite quotidienne | Vérification de l'expéditeur, quotas                       |

Le code prend en charge les deux (`EMAIL_PROVIDER=resend|brevo`). Le choix final revient au
propriétaire ; aucune clé n'est fournie dans ce dépôt.

## 7. Prévisualisation

Chaque branche produit une URL `*.pages.dev`. Pour tester la fonction de contact :

```bash
npm run build
npx wrangler pages dev build/client --compatibility-date=2026-12-23
```

Le fichier `.dev.vars` (ignoré par Git) permet de fournir les secrets en local.

Attention : les URL `*.pages.dev` ne doivent pas être ajoutées à `ALLOWED_ORIGINS` en
production, sauf test temporaire explicitement assumé.

## 8. Association du domaine `www`

**Étape soumise à autorisation écrite du propriétaire.**

1. Vérifier l'état actuel : `npx wrangler deployments status` et la section DNS de la zone.
2. Consigner la configuration du Worker `upk` (routes et domaines personnalisés) pour pouvoir
   revenir en arrière.
3. Dans le projet Pages : **Custom domains → Set up a domain → `www.universpk.com`**.
4. Vérifier que l'apex `universpk.com` reste associé au Worker de l'application.
5. Vérifier qu'aucune règle de redirection ne s'applique entre les deux noms.

## 9. Vérifications après publication

```bash
curl -sI https://www.universpk.com | head -20
curl -s https://www.universpk.com | grep -o '<title>[^<]*</title>'
curl -sI https://universpk.com | head -5
```

À contrôler :

- [ ] `www.universpk.com` renvoie 200 et affiche la vitrine ;
- [ ] `universpk.com` renvoie toujours l'application UPK (aucune régression) ;
- [ ] le certificat HTTPS est valide sur les deux noms ;
- [ ] aucune redirection apex ↔ www ;
- [ ] `/sitemap.xml` et `/robots.txt` sont servis ;
- [ ] une URL inconnue renvoie bien un statut 404 ;
- [ ] le formulaire envoie réellement un message (test réel, boîte de réception vérifiée) ;
- [ ] les en-têtes de `_headers` sont appliqués (`curl -sI`) ;
- [ ] la console du navigateur ne signale aucune violation CSP.

## 10. Retour arrière

1. Dans le projet Pages, supprimer le domaine personnalisé `www.universpk.com`.
2. Réassocier `www.universpk.com` au Worker `upk` (domaine personnalisé), comme consigné à
   l'étape 8.2.
3. Vérifier que `www.universpk.com` sert de nouveau l'application.
4. Conserver le projet Pages en place : il peut être republié sans reconstruction.

## 11. Ce qui n'est pas fait par ce dépôt

- Aucune mutation Cloudflare (DNS, Worker, Pages, certificats).
- Aucun envoi d'e-mail réel : les clés et l'adresse de réception restent à fournir.
- Aucune publication sur `www.universpk.com`.
