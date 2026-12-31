# Cadrage de la 0.45.0 : quatre créations

Préparation du 30 décembre 2026 pour les tâches 2.1 à 2.3 du [backlog](BACKLOG.md). Aucun pouvoir,
aucune valeur et aucune vague ne sont décidés ici. Les phrases du créateur se recopient mot pour mot.

## La fiche à remplir

| Création            | Ce qu’elle fait, avec ses mots | Ce qui permet de la battre ou la limite | Accord du parent |
| ------------------- | ------------------------------ | --------------------------------------- | ---------------- |
| Diplodocus (allié)  | À recueillir                   | À recueillir                            | Non              |
| Serpent poison      | À recueillir                   | À recueillir                            | Non              |
| Serpent hypnotiseur | À recueillir                   | À recueillir                            | Non              |
| Serpent marcheur    | À recueillir                   | À recueillir                            | Non              |

## Ce que le jeu fait déjà

| Création    | À connaître avant de choisir                                                                                                                                                                                                                                                                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diplodocus  | Cinq grands dinosaures ont déjà un rôle : charge (tricératops), protection (stégosaure), morsure (tyrannosaure), voile et nage (spinosaure), passage au contact (petit dinosaure). Le créateur veut que le spinosaure reste la meilleure unité.                                                                               |
| Poison      | Les règles et l’aide disent que le cracheur agit « une seule fois, sans poison qui dure ». Un poison qui dure serait donc une règle nouvelle, à écrire pour ce serpent seulement. Le cobra royal et le mamba noir blessent déjà leur tueur. Un soin efface déjà la morsure du zombie.                                         |
| Hypnotiseur | Le serpent à sonnette fait déjà hésiter les alliés proches pendant 0,8 seconde, sans les faire s’attaquer entre eux. « Les Ensorcelés », un défi d’Expédition proposé mais pas fait, retourne un allié quelques secondes contre ses amis. Si l’hypnotiseur fait la même chose, il faudra trouver une autre idée pour ce défi. |
| Marcheur    | Le vif et le serpent ninja sont déjà rapides, la sauterelle saute par-dessus les alliés, le rhinocéros charge, le serpent volant passe au-dessus des alliés au sol. Ses pattes doivent lui donner autre chose, ou il doit être assumé comme un serpent simple et amusant.                                                     |

## La place dans les vagues

Aventure classique, révision 12, calculé avec `variantFor` et `flyingVariant`, dans l’ordre du
moteur (de N à 1). Une place « simple » est tenue par un
serpent normal, un vif ou une carapace : les nouveaux serpents ont pris ces places-là d’abord.

| Vague | Serpents | Places simples restantes |
| ----: | -------: | -----------------------: |
|     1 |        5 |                        5 |
|     2 |        6 |                        6 |
|     3 |        8 |                        8 |
|     4 |        9 |                        8 |
|     5 |       10 |                        7 |
|     6 |       12 |                        4 |
|     7 |       13 |                        3 |
|     8 |       14 |                        0 |
|     9 |       16 |                        1 |
|    10 |       17 |                        0 |
|    11 |       18 |                        0 |
|    12 |       20 |                        0 |

Trois serpents de plus ne tiennent donc pas en fin d’aventure sans choisir :

1. **Les faire venir plus tôt**, entre les vagues 4 et 7. Le début devient plus varié et plus dur.
2. **Partager les places** : la graine de la partie décide quels serpents spéciaux viennent. Les
   parties se ressemblent moins et la difficulté varie davantage.
3. **Remplacer des spécialistes** nombreux en fin de partie, comme les parapluies ou les zombies.
4. **Agrandir les vagues**, ce qui rend la fin plus dure.

Recommandation à mesurer d’abord : la première solution, avec un seul nouveau serpent par vague.

## Les images

- Les deux planches sont dans `src/assets/illustrated/`
  ([provenance](../public/assets/illustrated/PROVENANCE-DIPLODOCUS-ET-SERPENTS-2026-12-29.md)). Le jeu
  ne les charge pas tant qu’aucun personnage ne les emploie.
- Comparées à treize des serpents existants et aux six autres dinosaures, à 110 et 40 px, les quatre silhouettes se distinguent. À revoir
  sur téléphone : l’orange de l’hypnotiseur, proche du serpent à sonnette et des grands crocs, et
  le marcheur, le plus bas des quatre.
- Le catalogue des alliés passe de 21 à 22 cartes pour 25 cases : le Diplodocus y tient.

## Ce qu’il faudra compléter

Le compilateur refuse un personnage incomplet à quatre endroits : `src/art.ts` (`ALLY_ART`,
`ENEMY_ART`), `src/ui/threatPreview.ts` (`THREAT_DETAILS`), `deploy/characterCopy.ts` et
`deploy/characters.ts` (fiches du site).

Il ne dit rien des endroits suivants, à relire un par un :

- **Tous** : textes français et anglais, révision d’équilibrage, sauvegardes et codes de départ
  (`src/balanceRevision.ts`, `src/checkpoints.ts`, `src/departures.ts`, `src/endless.ts`), taille
  (`actorSize`), annonces des nouveaux venus (`src/render/newcomers.ts`), portraits du site.
- **Serpents** : `src/waves.ts`, `src/flying.ts` (qui peut devenir volant), missions, défis et
  Expédition, bancs de mesure.
- **Diplodocus** : `ALLY_FROM` et `unlockWave`, le mot de sa carte (`SPECIALITIES`), sa démarche
  (`HEAVY`), ses règles (`src/unitRules.ts`) et le serpent qu’il devient s’il est mordu par un
  zombie (`ZOMBIE_OF`). Sans cette dernière ligne, il ne se relèverait jamais.

## Mesurer

Point de départ mesuré le 30 décembre 2026 sur le vrai moteur (règles de la 0.44.0), avant toute
création. Grande aventure : 24 parties par joueur simulé. Sans-fin version 7 : 16 parties, arrêtées
après deux rois. Ces petits échantillons servent à repérer un gros écart ; ils ne disent rien d’un
vrai enfant.

| Joueur simulé | Victoires en grande aventure (Facile, Normal, Difficile) | Vague médiane du sans-fin (Facile, Normal, Difficile) |
| ------------- | -------------------------------------------------------: | ----------------------------------------------------: |
| expert        |                                           38 %, 0 %, 0 % |                                              24, 9, 7 |
| moyen         |                                            0 %, 0 %, 0 % |                                              10, 7, 7 |
| enfant        |                                           54 %, 0 %, 0 % |                                             24, 10, 8 |
| parent        |                                           29 %, 0 %, 0 % |                                              19, 9, 8 |
| fils          |                                         96 %, 75 %, 33 % |                                            24, 24, 12 |

En Normal et en Difficile, plusieurs joueurs simulés tombent déjà entre les vagues 7 et 10. Des
serpents ajoutés entre les vagues 4 et 7 doivent donc être mesurés aux trois niveaux.

```bash
ONLY_CLASSIC=1 CLASSIC=24 LEVEL=0 PROFILES=expert,moyen,enfant,parent,fils \
  node --experimental-strip-types scripts/balance-modes.mjs sortie.json
ENDLESS=1 ENDLESS_FORMULA=v7 ENDLESS_ROUNDS=2 CLASSIC=16 LEVEL=0 PROFILES=expert,moyen,enfant,parent,fils \
  node --experimental-strip-types scripts/balance-modes.mjs sortie.json
```

Refaire ces deux mesures aux niveaux 0, 1 et 2 pour chaque création seule, puis pour les quatre
ensemble. Le banc accepte la version 7 du sans-fin depuis cette préparation. Il s’arrêtait à la 6,
sans le rhinocéros.
