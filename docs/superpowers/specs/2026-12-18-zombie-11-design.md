# Serpent zombie, révision 11 — fiche de conception

Date : 18 décembre 2026. Suite de la [fiche du serpent zombie](2026-12-17-serpent-zombie-design.md).

## Souhait du créateur

Rapporté par le parent : le fils ne veut pas d’une chance sur deux. Un allié mordu par le zombie
qui meurt, tué ou non par le zombie, est infecté et se change en serpent. Il veut aussi des
zombies plus résistants : la transformation arrive trop rarement.

## Décisions du parent

1. Tout allié mordu qui tombe se relève, à coup sûr. Le héros et la palissade restent à part.
2. La morsure s’efface encore à la fin de la vague ou avec un bandage.
3. Le jeu peut devenir plus dur : les facteurs des niveaux Normal et Difficile ne changent pas.
4. Vie du serpent zombie : ×2,5 celle d’un serpent simple (×1,5 en révision 10), choisie
   après la mesure ci-dessous. Vitesse, morsure et places dans les vagues ne changent pas.

Ces règles forment la révision 11 et le sans-fin version 6. Les parties, codes de départ
(`AVENTURE-E`) et sauvegardes (version 21) de la révision 10 gardent leurs règles ; un nouveau
départ prend `AVENTURE-F` et la sauvegarde de version 22. Les niveaux gardent leur suffixe
`L1` et `L2`.

## Mesure (vrai moteur, aventure classique)

150 parties par case, joueurs automatiques « fils », « enfant » et « parent ». Chaque case donne
les alliés relevés en serpent par partie, puis le taux de victoires.

| Réglage                  | fils F      | fils N     | fils D     | enfant F   | parent F    |
| ------------------------ | ----------- | ---------- | ---------- | ---------- | ----------- |
| Révision 10 (50 %, ×1,5) | 0,24 · 99 % | 1,5 · 84 % | 2,2 · 65 % | 1,9 · 85 % | 4,0 · 60 %  |
| 100 %, ×1,5              | 0,57 · 99 % | 2,9 · 81 % | 4,6 · 57 % | 4,0 · 86 % | 8,1 · 57 %  |
| 100 %, ×2                | 0,79 · 99 % | 3,8 · 81 % | 5,5 · 50 % | 5,0 · 80 % | 10,1 · 45 % |
| **100 %, ×2,5 (retenu)** | 1,1 · 99 %  | 4,5 · 75 % | 6,5 · 39 % | 5,8 · 75 % | 10,2 · 44 % |
| 100 %, ×3                | 1,4 · 97 %  | 4,4 · 77 % | 7,0 · 31 % | 6,9 · 66 % | 10,8 · 40 % |

F, N, D : Facile, Normal, Difficile. En Normal et Difficile, « enfant » et « parent » perdaient
déjà presque toutes leurs parties. Avec 150 parties, un taux varie de 4 à 8 points d’une mesure
à l’autre.

## Mesure du sans-fin (version 6 contre version 5)

48 parties par case ; part des parties où le premier roi tombe (version 5 entre parenthèses).

| Niveau    | fils         | enfant      | parent      |
| --------- | ------------ | ----------- | ----------- |
| Facile    | 100 % (98 %) | 77 % (94 %) | 50 % (73 %) |
| Normal    | 83 % (96 %)  | 15 % (27 %) | 6 % (10 %)  |
| Difficile | 67 % (69 %)  | 0 % (4 %)   | 0 % (4 %)   |

En Facile, « fils » bat encore une médiane de 9 rois, comme en version 5.

Limite : ces joueurs automatiques ne sont pas le fils. Sa séance de jeu reste à faire.
