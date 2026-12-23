# AGENTS.md — Vitrine UPK

Mémoire de travail pour toute IA intervenant sur ce dépôt. Complète `docs/AUDIT_PHASE1.md`.

## Règles absolues

- Dépôt unique : `benwahab/Vitrine-UPK`, branche `main` **exclusivement**. Aucune branche, aucune PR.
- Ne jamais modifier `benwahab/UPK` (application) : ni code, ni auth, ni base, ni DNS de production.
- `https://universpk.com` = application UPK. `https://www.universpk.com` = vitrine. Aucune redirection entre les deux.
- Aucun dashboard, aucun espace de connexion, aucune base de données, aucun stockage des messages de contact.
- Ne jamais inventer une information institutionnelle (date, fondateur, téléphone, e-mail, client, chiffre, certification).
- Ne jamais déclarer un test réussi sans l'avoir exécuté, ni un site publié sans vérification.
- Toute mutation Cloudflare (DNS, domaine, Worker, Pages) exige une autorisation explicite du propriétaire.

## État

- Phase 1 (audit) : terminée — `docs/AUDIT_PHASE1.md`.
- Phases 2 à 8 : non démarrées, en attente de validation des décisions D1–D8 et des informations manquantes (§9 du rapport).

## Identité visuelle (source : `packages/ui/src/tokens.css` d'UPK)

- Clair : fond `#FFFFFF`, texte `#0B0B0C`, principal `#FF1744`, texte accentué `#C4002F`, secondaire `#F3F4F6`, texte secondaire `#5B6470`, bordures `#E4E6EA`, champs `#CDD1D7`.
- Sombre : fond `#0B0B0C`, texte `#FFFFFF`, principal `#FF6B35`, secondaire `#1F1F21`, texte secondaire `#A1A1A6`, bordures `#2A2A2C`, champs `#3A3A3D`, carte `#151516`.
- `#FF1744` sur blanc = 3,85:1 → réservé aux aplats et éléments non textuels. Texte rouge = `#C4002F` (6,20:1).
- Ne pas utiliser `packages/ui/src/tokens.ts` (vestige avec un vert OKLCH) ni l'orange d'authentification `#E45B35`.
- Logo officiel : `upk-logo.png` (432 × 184, raster, transparent). Ne pas recolorer ni redessiner. Aucun SVG fourni à ce jour.
- Inter est déclarée par UPK mais jamais chargée (aucun `@font-face`). Décision vitrine : auto-héberger Inter en woff2.

## Faits vérifiés sur l'infrastructure

- `www.universpk.com` est actuellement une *custom domain* du Worker `upk` (production) : la bascule vers Pages est une mutation de production.
- Aucun projet Cloudflare Pages n'existe (compte `e354b8c45c7d099a846d530af7e84014`, zone `universpk.com`).
- Email Routing Cloudflare actif (MX `route1/2/3.mx.cloudflare.net`), SPF `~all`, DMARC `p=reject`, aucun CAA.
- UPK déclare déjà un binding `send_email` avec l'expéditeur `no-reply@universpk.com`.
- Seul contact public constaté dans UPK : `universpk1@gmail.com`.
- Le jeton Cloudflare disponible ne permet pas la lecture des enregistrements DNS.
