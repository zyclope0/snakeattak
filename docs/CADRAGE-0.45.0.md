# Cadrage de la 0.45.0 : quatre créations

Préparation du 30 décembre 2026 pour les tâches 2.1 à 2.3 du [backlog](BACKLOG.md), complétée le
1er janvier 2027 avec les fiches remplies. **Le parent a accepté les quatre règles, les places
d’invités et la correction du rhinocéros le 1er janvier 2027.** Elles sont codées (révision 13, sans-fin version 8).

## Les réponses des fiches

Texte repris des fiches remplies le 1er janvier 2027, après la discussion avec le créateur.

| Création            | Ce qu’elle fait                                                                                                               | Ce qui permet de la battre ou la limite                                                                                 | Ce qu’elle dit                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Diplodocus (allié)  | « Il est lent, mais fait quand même d’assez gros dégâts. Grâce à son long cou, il peut aussi attaquer les serpents volants. » | « Il est lent. »                                                                                                        | Rien                               |
| Serpent poison      | « Il empoisonne un allié touché. » Le poison « inflige des dégâts à intervalles réguliers ». Ses pics noirs servent au style. | « Après avoir abattu le serpent, il faut soigner plusieurs fois l’allié empoisonné. »                                   | Rien                               |
| Serpent hypnotiseur | « Il hypnotise un allié : celui-ci se retourne contre son équipe et attaque ses amis. » Un seul allié à la fois.              | Les dinosaures, le tank et les autres machines sont immunisés. « Il faut tuer le serpent ; c’est le seul moyen prévu. » | « Écoute-moi ! » (phrase possible) |
| Serpent marcheur    | « Il peut quitter le chemin et passer d’un chemin à l’autre en traversant le terrain. » Il marche « très vite ».              | « Comme un serpent normal. »                                                                                            | Rien                               |

Pour le parent : arrivée plutôt tôt, après mesure ; Grande Aventure et sans-fin d’abord, missions et
Expédition ensuite, pas forcément les défis existants ; le spinosaure reste le meilleur dinosaure.

## Les règles essayées

Les valeurs et les précisions ci-dessous viennent de l’agent, acceptées par le parent ; ce ne sont pas des mots
du créateur. Deux réponses du créateur manquent : le héros peut-il être hypnotisé, et garde-t-on « Écoute-moi ! » ?

| Création    | Règle essayée                                                                                                           | Précisions                                                                                                                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diplodocus  | 340 pièces, 420 PV, 64 dégâts toutes les 1,6 s, portée 85, vitesse 42, dès la vague 6. Dégâts ×1,5 contre les volants.  | Mordu par un zombie, il se relève en grands crocs, comme les autres grands dinosaures.                                                                                                                     |
| Poison      | Morsure normale, puis 4 PV toutes les 2 s jusqu’à deux soins.                                                           | S’arrête à la fin de la vague. La palissade n’est pas empoisonnée.                                                                                                                                         |
| Hypnotiseur | Regard à 130 de distance, 5 s d’attente avant une nouvelle victime. L’allié frappe l’ami le plus proche à pleine force. | Le héros peut être hypnotisé. Les serpents laissent la victime tranquille. Un soigneur hypnotisé ne soigne plus. Les amis visent l’hypnotiseur en priorité, car le joueur ne peut pas leur donner d’ordre. |
| Marcheur    | Deux fois la vitesse d’un serpent simple. Il coupe à travers le terrain vers la voie la moins gardée.                   | Le miel le ralentit, les rochers et la rivière l’arrêtent.                                                                                                                                                 |

« Les Ensorcelés » reprend la même idée que l’hypnotiseur : ce défi d’Expédition est à repenser.

## Les mesures du 1er janvier

Vrai moteur, révision 12, avec les règles ci-dessus ajoutées en mémoire. 600 parties par ligne : enfant,
parent, expert et fils en Facile, fils en Normal et en Difficile, 100 graines chacun. Le témoin redonne
les parties du jeu actuel. Écarts en points de victoire, avec leur marge. Les nouveaux prennent des [places
d’invités](CONSEIL-SERPENTS-2026-12-31.md) (retrait de parapluies, de zombies et d’un vif), sauf la
ligne « plus tôt ». Un écart mêle donc le nouveau pouvoir et le serpent retiré.

| Essai                                                  |  Facile |   Normal | Difficile |
| ------------------------------------------------------ | ------: | -------: | --------: |
| Poison                                                 |  −1 ± 5 |  −6 ± 12 |   +9 ± 12 |
| Poison plus fort (6 PV toutes les 1,5 s, trois soins)  |  −2 ± 5 |  +4 ± 10 |   +5 ± 11 |
| Marcheur                                               |  −1 ± 5 |  −1 ± 12 |   +5 ± 11 |
| Marcheur plus rapide (×2,4)                            |  +3 ± 5 |  −6 ± 11 |   +6 ± 12 |
| Hypnotiseur, sans priorité                             | −12 ± 6 | −13 ± 12 |   −7 ± 10 |
| Hypnotiseur, visé en priorité                          |  −8 ± 5 | −13 ± 11 |   −1 ± 10 |
| Hypnotiseur, victime à demi-force                      |  −6 ± 5 |  −6 ± 11 |    0 ± 11 |
| Les trois serpents, hypnotiseur sans priorité          | −12 ± 6 | −10 ± 12 |   −8 ± 12 |
| Les trois, plus tôt et sans places d’invités           | −11 ± 5 | −17 ± 12 |   −4 ± 12 |
| **Les quatre créations, hypnotiseur visé en priorité** |  −5 ± 5 | −12 ± 12 |   −3 ± 11 |

- L’hypnotiseur porte presque toute la difficulté. Le poison et le marcheur n’ont pas d’effet net.
- Un joueur simulé qui achète deux grands dinosaures gagne 25 % des parties avec le spinosaure, 22 % avec
  le tyrannosaure et 13 % avec le Diplodocus (100 parties en Facile chacun) : le spinosaure reste devant.
- Non mesuré : missions et Expédition (hors du lot), priorité et demi-force ensemble, intérêt du Diplodocus contre
  les volants seuls, téléphone, vrai enfant.

Scripts et parties brutes : `artifacts/0.45.0-preparation/mesures/`, hors Git.

## Les mesures du vrai code

Six cents parties rejouées le 1er janvier sur la révision 13 codée, après la relecture : un allié
hypnotisé ne subit plus ni la charge du rhinocéros, ni la garde du roi, ni son crachat. Écarts avec la
révision 12 : −5 ± 5 en Facile, −13 ± 12 en Normal, −2 ± 11 en Difficile. Aucune partie bloquée.

Sans-fin, version 8 contre version 7, 100 parties chacune, part des parties qui battent le premier roi :
« parent » en Facile 41 % puis 30 % (−11 ± 11) ; « fils » en Difficile 41 % puis 26 % (−15 ± 11). Sur
30 parties, mesurées avant cette correction, « fils » ne change pas en Facile (93 %) ni en Normal
(73 % puis 77 %).

## Défaut trouvé dans la 0.44.0

Après sa charge, le rhinocéros peut s’arrêter collé à un rocher et ne plus repartir. Sans allié dans
son secteur, la vague ne finit pas. Vu pour deux graines (trois parties sur 8 100) et reproduit sur le moteur du
jeu sans modification. Cause : `overshoot` (`src/engine/rhino.ts`) vérifie que le point est libre, mais pas que
le serpent peut en repartir (`standable`). Corrigé dans `src/engine/movement.ts` (`leaveRock`), pour toutes les
révisions : seul un serpent figé est concerné, et aucune partie de référence ne change.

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
