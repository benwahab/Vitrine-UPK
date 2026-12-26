# Contenus — site vitrine Univers PK

## 1. Principe

Les contenus par défaut sont des fichiers TypeScript typés, versionnés dans Git. Le tableau de
bord (`https://admin.universpk.com`) permet de publier des pages, contenus et médias qui les
complètent ou les remplacent.

## 2. Où modifier quoi

| Contenu                                                   | Fichier                  |
| --------------------------------------------------------- | ------------------------ |
| Nom, accroche, description, logo, coordonnées, navigation | `src/content/site.ts`    |
| Activités, solutions, réalisations, actualités            | `src/content/content.ts` |
| Textes des pages                                          | `src/routes/*.tsx`       |
| Palette et thèmes                                         | `src/styles/tokens.css`  |
| Image de partage social                                   | `public/og-default.png`  |

## 3. Informations confirmées (publiées)

| Information    | Valeur                                           | Source                                                      |
| -------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| Nom            | Univers PK                                       | Application UPK                                             |
| Accroche       | « Le numérique qui rapproche les opportunités. » | Cahier des charges                                          |
| Adresse e-mail | `universpk1@gmail.com`                           | `apps/web/src/components/legal-content.ts` de l'application |
| Terrain        | Le Niger, avec l'ambition d'autres marchés       | `legal-content.ts`                                          |
| Langues        | Français, anglais, arabe                         | `packages/i18n`                                             |
| Application    | `https://universpk.com`                          | Audit du domaine                                            |

## 4. Informations manquantes (à confirmer par le propriétaire)

Ces éléments ne sont **pas** publiés tant qu'ils ne sont pas validés. Ils restent à `null`
dans `src/content/site.ts` et les blocs correspondants sont masqués automatiquement.

- [ ] Téléphone officiel
- [ ] Numéro WhatsApp officiel
- [ ] Adresse postale / siège
- [ ] Raison sociale, forme juridique, RCCM / NIF
- [ ] Représentant légal et directeur de la publication
- [ ] Adresse e-mail dédiée au site (`contact@universpk.com` ?) et boîte de réception du
      formulaire
- [ ] Comptes sociaux officiels (LinkedIn, Facebook, Instagram, X)
- [ ] Date de création, fondateur, histoire de l'entreprise
- [ ] Autres domaines d'activité hors numérique (le cas échéant)
- [ ] Références clients, partenaires, chiffres (uniquement s'ils sont vérifiables)
- [ ] Premier contenu d'actualité

**Ne jamais inventer** une coordonnée, un client, un chiffre, une certification ou une date.

## 5. Ajouter une actualité

1. Ouvrir `src/content/content.ts`.
2. Ajouter une entrée dans `news` :

```ts
export const news: NewsItem[] = [
  {
    slug: "ouverture-niamey",
    title: "UPK s'étend à Niamey",
    date: "2027-01-15",
    summary: "Résumé en une phrase.",
    body: ["Premier paragraphe.", "Second paragraphe."],
  },
];
```

3. Vérifier localement (`npm run dev`), puis committer et déployer.

La page `/actualites` et la section d'accueil s'affichent automatiquement dès que la liste
n'est plus vide. La date est affichée telle quelle : utiliser le format ISO `AAAA-MM-JJ`.

## 6. Ajouter une réalisation

Ajouter un objet dans `projects` avec : `slug`, `name`, `summary`, `goal`, `problem`,
`solution`, `status` (`en-production`, `en-cours`, `conceptuel`) et, si elle existe, `link`.

Un projet sans lien externe valide ne doit pas afficher de bouton : le champ `link` est
facultatif.

## 7. Modifier une solution ou une activité

Les listes `solutionModules` et `activities` sont des tableaux simples. Chaque entrée doit
décrire une fonctionnalité **réellement disponible** dans l'application. Toute fonctionnalité
en préparation doit être retirée de ces listes jusqu'à sa mise en production.

## 8. Modifier les coordonnées

Dans `src/content/site.ts` :

```ts
phone: { value: "+227 XX XX XX XX", confirmed: true } as Fact<string>,
```

Les pages `contact` et le pied de page affichent automatiquement la valeur dès qu'elle n'est
plus `null`. Ne passer `confirmed: true` qu'après validation par le propriétaire.

## 9. Règle de rédaction

- Français, ton professionnel, phrases courtes.
- Pas de superlatifs non vérifiables (« leader », « n°1 », « certifié »).
- Les montants sont en FCFA lorsqu'ils sont mentionnés.
- Aucune promesse de fonctionnalité non livrée.
