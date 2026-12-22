# Révision 10 — le serpent zombie (17 décembre 2026)

## Ce que le fils a demandé

Rapporté par le parent le 17 décembre : un serpent zombie en pâte à modeler un peu
décrépite. Un allié qu’il a attaqué et qui meurt peut se relever en serpent zombie de sa
classe, par exemple un archer en cracheur. Le jeu étant devenu facile, le parent accepte
un peu plus de difficulté. Pour l’annoncer aux copains, le fils a dit : « Il y a un nouveau
serpent zombie qui transforme nos alliés. C’est trop fun. »

La règle et ses valeurs sont dans
[la fiche validée par le parent](../archive/superpowers/specs/2026-12-17-serpent-zombie-design.md).

## Ce qui est fait

- **Révision 10** de l’aventure classique et **version 5** du sans-fin. Code de départ
  `AVENTURE-E-…`, camp de version 21. Les missions, défis et expéditions ne changent pas.
- **La morsure** : un allié mordu par le Serpent zombie porte un signe (deux crocs noirs sur
  une étiquette vert pâle) jusqu’à la fin de la vague. Un soin efface la morsure.
- **Le réveil** : un allié mordu qui tombe, quel que soit le dernier coup, a une chance sur
  deux de se relever 2,5 s plus tard, à sa place, en serpent de sa classe. Il reste couché,
  vert pâle, pendant ces 2,5 s ; la vague l’attend. Le tirage n’a lieu que pour un allié mordu.
  Le héros et la palissade ne se relèvent jamais ; un serpent relevé ne mord personne en zombie.
- **Le soigneur relevé** rend 20 PV toutes les 3 s au serpent blessé le plus proche,
  sauf le roi, sa cour et le serpent à rouages.
- **Annonce** : à sa première arrivée, le plateau écrit la phrase du fils, en français dans
  les deux langues. Les dangers et l’index des serpents disent sa règle.
- **Dessins** : neuf serpents adaptés sans dépense
  ([provenance](../../public/assets/illustrated/PROVENANCE-SERPENT-ZOMBIE-2026-12-17.md)).

## Mesure (vrai moteur, 150 grandes aventures par joueur, 48 sans-fin)

| Joueur | Révision 9 | Révision 10 |
| ------ | ---------- | ----------- |
| enfant | 88,7 %     | 85,3 %      |
| parent | 74,7 %     | 60,0 %      |
| expert | 99,3 %     | 84,7 %      |
| fils   | 99,3 %     | 99,3 %      |

Sans-fin, parties sur 48 qui battent le premier, le deuxième et le troisième roi :
enfant 41/41/41 en version 4, 45/44/44 en version 5 ; parent 37/33/31, puis 35/30/30.

Les seuils de retour au parent ne sont pas atteints : au plus 8 points de baisse pour l’enfant, 20 pour
le parent et l’expert, et pas 15 points de moins au premier roi du sans-fin. Le sans-fin ne
devient pas plus dur après le premier roi : c’est le lot des niveaux de difficulté (7.3).

## Preuves

- `tests/balance-revision-10.test.ts` : places, morsure, soin, tirage, tableau des classes,
  héros, palissade, contagion, riposte d’un cobra, attente de la vague, camp perdu, place
  loin du cristal et hors des rochers, soigneur, code et sauvegarde.
- `tests/engine-traces.test.ts` : partie de référence de la révision 9, identique sur le code
  d’avant, puis la révision 10 et le sans-fin 5 ; les anciennes empreintes n’ont pas bougé.
- Captures du banc de présentation (scénarios `zombie` et `zombie-arrivee`) à 780×360,
  812×375 et 1280×800, en français et en anglais, dans `artifacts/zombie/`.

## Reste à faire

- La figurine dessinée est faite (306 crédits) ; reste à la faire reconnaître par le fils.
- Faire jouer le fils : il doit reconnaître son serpent.
- Le bloc de la page « Nouveautés », relu avant la publication.
