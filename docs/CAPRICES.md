# Caprices des serpents — catalogue et compatibilité

Les trente-six défis et leur interface sont livrés. Ce document conserve le catalogue,
les valeurs et les mesures d’origine ; ce n’est pas un backlog. Les travaux et décisions
à venir sont dans [le plan actuel](PLAN-ACTUEL.md). La
[version intégrale avant cette mise à jour](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/docs/CAPRICES.md)
conserve notamment le plan d’interface de la 0.36 et son ancien état de livraison.

## Annotation 0.36.2 — nouveaux départs uniquement

Les tableaux historiques ci-dessous restent la référence de la révision 1.
La révision 2 approuvée applique cinq changements : `carrefour-grand` count 1,2 ;
`sonnette-grand` hp 1,75 ; `refuge-createur-moyen` shellEvery 2, shellHp 5,
shellArmor 0,7, shellSpeed 0,6 et shellBite 1,5 ;
`trois-ponts-createur-moyen` et `course-createur-moyen` shellEvery 2,
shellHp 5, shellArmor 0,6 (shellSpeed 0,5 conservé). Le bite global reste 1.
Seules les carapaces frappent plus fort au refuge ; représailles 2/3 et entrée
au cristal 9 restent identiques. Les noms **et annonces** français du fils
restent exacts, y compris en anglais. Codes et camps historiques gardent leurs
valeurs ; voir le [bilan 0.36.2](archive/BILAN-0.36.2.md).

9 novembre 2026. Catalogue validé par le fils le jour même, avec le parent. Document
de suivi pour le parent : [Caprices des serpents — liste à valider](https://claude.ai/artifact/BcvDr6KNm4sj8yGoV6r3oF).

Chacune des six missions reçoit deux rangées de trois défis : les caprices des
serpents, variantes de règles annoncées comme les lubies de serpents gourmands, et le
défi du créateur, inventé par le fils. Le petit s'ouvre dès que la mission est gagnée, le moyen
à 2 étoiles, le grand à 3 étoiles. Un caprice change des nombres ou retire une aide ;
les six règles du fils restent vraies (soldats autonomes, achat avec les récompenses,
œufs qui éclosent, roi à trois têtes, serpents qui cherchent la voie la moins défendue,
pas de résurrection). Aucun minuteur de retour, série de jours ou achat n’est ajouté ;
ce constat de conception ne remplace pas une classification officielle.

## Sources exécutables

Le catalogue et les règles sont dans `src/caprices.ts`, les départs dans
`src/missions.ts` et les effets dans `src/game.ts` et les modules de règles.
`tests/caprices.test.ts` contrôle le catalogue et les invariants ;
`scripts/caprices-lab.mjs` (`npm run balance:caprices`) mesure les défis et les missions
normales avec des joueurs automatiques. Un caprice inconnu ou attaché à une autre
mission rend le `MissionRun` invalide.

## Caprices des serpents

| Id                  | Nom                          | Règles                                       |
| ------------------- | ---------------------------- | -------------------------------------------- |
| `refuge-petit`      | Serpents pressés             | cadence × 0,55                               |
| `refuge-moyen`      | Méga serpent                 | serpents × 2, PV × 1,5                       |
| `refuge-grand`      | La tempête                   | serpents × 1,75, PV × 1,75, morsures × 2     |
| `trois-ponts-petit` | Bourse trouée                | bourse × 0,5                                 |
| `trois-ponts-moyen` | Blindcrocs                   | morsures × 3, PV × 2                         |
| `trois-ponts-grand` | Grandes rafales de serpents  | serpents × 1,75, PV × 1,75, morsures × 2,5   |
| `course-petit`      | Rafales de serpents          | vitesse × 1,4, PV × 0,8                      |
| `course-moyen`      | La petite tempête            | serpents × 1,5, PV × 1,5, morsures × 2,5     |
| `course-grand`      | Le roi s'invite              | roi, morsures × 2, PV × 1,5, serpents × 1,25 |
| `coquilles-petit`   | Pique-nique d'œufs           | 2 œufs de plus (3 au plus), éclosion × 0,6   |
| `coquilles-moyen`   | Grosse fringale              | serpents × 2                                 |
| `coquilles-grand`   | La tempête                   | serpents × 1,5, PV × 1,5, morsures × 1,5     |
| `sonnette-petit`    | Deux copains seulement       | 2 sortes d'alliés                            |
| `sonnette-moyen`    | Crocs pointus                | morsures × 1,5                               |
| `sonnette-grand`    | Serpents costauds            | PV × 2                                       |
| `carrefour-petit`   | Plus de miel !               | ni goûter ni miel collant                    |
| `carrefour-moyen`   | Un seul copain               | 1 sorte d'allié                              |
| `carrefour-grand`   | Le roi et sa grande fringale | roi, serpents × 1,5                          |

Noms et annonces sont ceux du fils ; ne pas les reformuler sans son accord. Leviers en
réserve dans le moteur, non utilisés : `smart` (« Serpents malins », refusé le 9 novembre)
et `noHealers`. La rangée du créateur ci-dessous fait partie des trente-six défis livrés.

## Le défi du créateur

Inventé par le fils le 9 novembre 2026, nommé avec lui. Rangée `createur`, mêmes règles
de déblocage. Ids `<mission>-createur-<niveau>`.

| Niveau    | Nom              | Annonce                              | Règles                                                                      |
| --------- | ---------------- | ------------------------------------ | --------------------------------------------------------------------------- |
| Facile    | La tirelire      | Garde des pièces dans la banque !    | un tiers de la bourse de départ reste à la banque, non dépensable           |
| Moyen     | Les carapaces    | Lents, mais durs comme des pierres ! | un serpent sur trois : vitesse × 0,5, blindage 50 %, PV × 3 (× 4 en 5 et 6) |
| Difficile | La grande charge | On fonce, on mord, on tient !        | tous les serpents plus rapides, plus solides et plus mordants               |

| Mission   | Tirelire (pièces bloquées) | Grande charge (vitesse, PV, morsures) |
| --------- | -------------------------- | ------------------------------------- |
| Refuge    | 150                        | × 2, × 2, × 3                         |
| Ponts     | 200                        | × 1,8, × 2, × 3                       |
| Course    | 250                        | × 1,5, × 2, × 2,5                     |
| Coquilles | 300                        | × 1,4, × 1,75, × 2                    |
| Sonnette  | 350                        | × 1,2, × 1,3, × 1,3                   |
| Carrefour | 450                        | × 1,15, × 1,25, × 1,25                |

La réserve bloque aussi la réparation du cristal et l'entraînement du héros sous le
seuil. Les carapaces sont les serpents 3, 6, 9… de chaque vague (pas le roi ni les
éclosions). L’interface affiche les pièces bloquées dans la bourse. La protection se
lit sur les figurines agrandies qui portent une coquille en terre cuite.

Joueur moyen, part de victoires (facile / moyen / difficile) : 100/100/78, 100/100/74,
100/100/74, 100/100/48, 98/93/67, 94/89/44 pour les missions 1 à 6.

## Difficulté mesurée

3 888 parties, 54 départs par point (3 terrains, 3 attaques, 2 couvées, 3 graines). Joueur
moyen : 99 % de victoires en mission normale, 56 % en moyenne avec le grand caprice.
Détail et graphique dans le document de suivi. Les trois joueurs automatiques ne sont pas
des enfants : recaler après les premières parties réelles.

## Interface livrée

Les deux rangées et leur déblocage par étoiles, le choix facultatif des sortes d’alliés,
la reprise de ces choix, les carnets avec autocollants, les codes avec caprice et les
résultats sont implémentés. La tirelire affiche la réserve ; les carapaces sont visibles.
Le [bilan 0.36.0](archive/BILAN-0.36.0.md) conserve la recette de leur première livraison.
Les raffinements ultérieurs sont référencés dans [l’index](README.md) et le
[plan actuel](PLAN-ACTUEL.md).

Les **36 noms et les 36 annonces restent exactement français, y compris dans
l’interface anglaise**. Les menus et les explications autour sont traduits en anglais.
La voix est facultative, sur action explicite et seulement si une voix française locale
est disponible ; aucune génération ou service payant.

## Versions et sauvegardes

Ne pas confondre révision des règles, format du camp, code de départ et fichier familial :

- **Règles des caprices.** Les tableaux et mesures ci-dessus décrivent la révision 1.
  Les cinq changements de la révision 2 sont consignés en tête. Les nouveaux départs de
  mission utilisent cette révision et les règles de chemin courantes ; un ancien départ
  conserve ses valeurs. Depuis le 22 décembre 2026, un nouveau départ amène aussi le zombie
  dans l’avant-dernière vague et le rhinocéros dans la dernière (`newcomers`). Les noms et
  annonces n’ont pas changé.
- **Camp.** Le format 8 a introduit les caprices et `capriceKindsChosen`. Les camps de
  révision 2 utilisent le format 9 ou, avec leurs règles de chemin, les formats 16, 18, 20 et 24.
  Le lecteur accepte les formats 1 à 24 ; il ne réécrit pas leurs règles. Le format 20
  porte les missions où les alliés marchent droit et s’aident aux ponts ; le format 24, les
  nouvelles, qui amènent aussi le rhinocéros et le zombie. Voir `src/checkpoints.ts` et
  `tests/caprices-persistence-036.test.ts`, `tests/distance-revisions.test.ts`.
- **Codes de départ.** Le code 3 a introduit le suffixe de caprice ; les codes 1/2 restent
  lisibles sans caprice. Les règles ultérieures sont nommées par leur propre code, dont
  4 pour la révision 2, D pour ses chemins actuels (B avant le 9 décembre) et H pour les
  départs qui amènent le rhinocéros et le zombie ; le lecteur conserve les codes
  antérieurs. Ce code décrit un départ, pas une armée sauvegardée. Voir
  `src/departures.ts` et `tests/departures-025.test.ts`.
- **Joueurs et carnets.** Jusqu’à quatre joueurs locaux ont chacun leur aventure et leurs
  étoiles. À l’intérieur de chaque joueur, le format historique de carnet accepte un à
  huit carnets de trente-six cases (noms de vingt-quatre caractères au plus) ; ces carnets
  ne sont pas des profils de campagne supplémentaires. Le propriétaire d’un défi est
  conservé pendant sa reprise ou son réessai. Voir `src/players.ts`,
  `src/capriceAlbums.ts`, `tests/players.test.ts` et `tests/caprices-albums-036.test.ts`.
- **Fichier familial.** Les carnets sont transportés depuis le format 4. Les formats 6/7
  portent aussi les aventures et records annexes, le 7 ajoutant les pommes ; les formats
  1 à 7 restent lisibles. L’export utilise le format nécessaire au contenu : « format 4 »
  ne désigne donc plus à lui seul le fichier courant. Le fichier porte le joueur actif,
  pas tous les joueurs de l’appareil. L’import remplace, il ne fusionne pas et n’invente
  aucune réussite. Voir `src/familyBackup.ts`, `src/familyExtras.ts`,
  `tests/family-extras.test.ts` et `tests/caprices-albums-036.test.ts`.

Une évolution de valeur demande une mesure et l’accord du parent, avec préservation des
anciens départs. Une modification des noms ou annonces du fils demande aussi son accord.
Les résultats des joueurs automatiques ci-dessus sont des mesures historiques, pas des
tests avec des enfants ni une preuve du niveau de difficulté de chaque version actuelle.
