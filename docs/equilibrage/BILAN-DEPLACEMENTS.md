# Bilan — les alliés marchent droit et s’aident aux ponts (9 décembre 2026)

Demande du parent : quand un allié attaque près d’un pont, ceux de derrière ne doivent plus
rester immobiles, et les déplacements doivent être corrigés, pour les nouvelles parties.

## Ce qui change

- **Aide au pont.** Un serpent retenu sur un pont devient une cible pour les alliés de sa voie,
  pour les alliés mobiles et pour tous ceux qui l’ont à portée. Un garde va plus loin de sa
  place pour aider ; un garde d’une autre voie reste à la sienne. Un tireur attend toujours un
  serpent qui traverse sans être arrêté.
- **Marche.** Un allié va droit au but quand la voie est libre, contourne les rochers au plus
  court, garde toute sa vitesse et se retourne moins. La cour du roi marche de la même façon.
- **Vie des serpents**, pour compenser (`WALK_HP`) : ×1,1 en mission et en défi, ×1,2 dans la
  Grande Expédition, l’Aventure classique et l’Aventure sans fin.

Les nouveaux départs utilisent la révision 9, les chemins 4, l’expédition v8 et le sans-fin v4.
Une partie commencée, un ancien camp ou un ancien code garde ses règles. Classic Snake garde
son réglage propre et l’ancienne marche.

## Déplacements mesurés

Parties simulées sur le vrai moteur, mêmes graines avant et après.

| Mesure                                              | Avant  | Après  |
| --------------------------------------------------- | ------ | ------ |
| Voisins sans cible pendant un combat au pont        | 32,2 % | 18,1 % |
| Parmi eux, ceux qui ont ce serpent à portée         | 0,4 %  | 0,2 %  |
| Demi-tours faits moins de 0,35 s après le précédent | 28 %   | 7 %    |
| Images où un allié est dans un rocher               | 0      | 0      |

Les voisins encore sans cible sont, dans les exemples relevés, les gardes d’une autre voie.

## Difficulté mesurée

Parties gagnées par les joueurs automatiques de `npm run balance:modes`, avant → après.

| Mode (parties par case)  | petit   | moyen    | enfant    | parent    | expert    |
| ------------------------ | ------- | -------- | --------- | --------- | --------- |
| Six missions (216)       | 68 → 69 | 99 → 100 | 100 → 100 | 100 → 100 | 100 → 100 |
| Petits défis (432)       | 66 → 67 | 99 → 100 | 100 → 100 | 99 → 99   | 100 → 100 |
| Moyens défis (432)       | 31 → 34 | 95 → 99  | 98 → 96   | 92 → 94   | 97 → 97   |
| Grands défis (432)       | 3 → 1   | 63 → 84  | 78 → 76   | 68 → 74   | 69 → 81   |
| Aventure classique (120) | 0 → 0   | 1 → 2    | 93 → 88   | 70 → 74   | 65 → 99   |

| Autre mode                                 | Joueur   | Avant | Après |
| ------------------------------------------ | -------- | ----- | ----- |
| Grande Expédition, arrivées (60)           | apprenti | 0 %   | 2 %   |
|                                            | moyen    | 17 %  | 38 %  |
|                                            | expert   | 42 %  | 43 %  |
| Aventure sans fin, au moins un roi (40)    | enfant   | 95 %  | 83 %  |
|                                            | parent   | 78 %  | 75 %  |
|                                            | fils     | 100 % | 98 %  |
|                                            | expert   | 90 %  | 98 %  |
| Aventure sans fin, au moins cinq rois (40) | enfant   | 93 %  | 83 %  |
|                                            | parent   | 53 %  | 65 %  |
|                                            | fils     | 100 % | 98 %  |
|                                            | expert   | 8 %   | 18 %  |

Sans renfort, l’expert gagnait 100 % des aventures classiques et le joueur moyen arrivait au
bout de 67 % des expéditions. Avec ×1,35, le joueur « enfant » tombait à 78 % dans l’Aventure
classique : cette valeur a été écartée.

## Limites

- L’expert gagne nettement plus souvent l’Aventure classique. Aucun réglage de vie essayé ne
  garde à la fois l’expert et l’enfant à leur ancien niveau.
- Ce sont des joueurs automatiques. Aucun enfant n’a encore joué avec ces règles.

Pour rejouer l’ancien et le nouveau :

```sh
REVISION=8 PATHS=3 SETS=2 CLASSIC=120 PROFILES=expert,moyen,petit,enfant,parent npm run balance:modes -- avant.json
SETS=2 CLASSIC=120 PROFILES=expert,moyen,petit,enfant,parent npm run balance:modes -- apres.json
VERSION=7 SEEDS=30 PATHS=calme,brave npm run balance:expedition -- expedition-avant.json
```
