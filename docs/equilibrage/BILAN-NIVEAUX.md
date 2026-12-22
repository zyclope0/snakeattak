# Bilan : trois niveaux (Facile, Normal, Difficile)

Backlog 7.3. Fiche validée par le parent le 18 décembre 2026 :
[fiche](../archive/superpowers/specs/2026-12-18-niveaux-design.md).

## Règle

Aventure classique et sans fin de la révision 10. Le niveau se choisit sur la page de
l’aventure classique ; le dernier choix est gardé par joueur. Seuls les serpents changent
(`src/difficulty.ts`), roi, cour et serpents relevés compris :

| Niveau    | Vie   | Morsure |
| --------- | ----- | ------- |
| Facile    | ×1    | ×1      |
| Normal    | ×1,45 | ×1,05   |
| Difficile | ×1,6  | ×1,2    |

Pièces, cristal, vagues et règles ne changent pas. Facile est le jeu d’avant : ses codes,
sauvegardes, records et empreintes sont inchangés.

## Mesures (vrai moteur, `scripts/balance-modes.mjs`, 18 décembre)

Aventure classique, 150 parties par joueur et par essai, `ONLY_CLASSIC=1 LEVEL=…`.

| Essai (vie / morsure)   | fils       | enfant     | parent    |
| ----------------------- | ---------- | ---------- | --------- |
| Facile (révision 10)    | 99,3 %     | 85,3 %     | 60,0 %    |
| Normal 1,25 / 1,1       | 92,7 %     | 31,3 %     | 17,3 %    |
| Normal 1,32 / 1,1       | 91,3 %     | 24,7 %     | 14,0 %    |
| Normal 1,15 / 1,4       | 82,7 %     | 8,0 %      | 7,3 %     |
| Normal 1,5 / 1          | 88,7 %     | 14,7 %     | 7,3 %     |
| **Normal 1,45 / 1,05**  | **84,0 %** | **14,7 %** | **9,3 %** |
| Difficile 1,5 / 1,2     | 68,0 %     | 3,3 %      | 2,7 %     |
| Difficile 1,56 / 1,2    | 64,7 %     | 1,3 %      | 1,3 %     |
| Difficile 1,35 / 1,8    | 33,3 %     | 0,0 %      | 0,7 %     |
| Difficile 1,5 / 1,35    | 53,3 %     | 2,0 %      | 1,3 %     |
| Difficile 1,9 / 1,05    | 51,3 %     | 0,7 %      | 0,0 %     |
| **Difficile 1,6 / 1,2** | **64,7 %** | **0,7 %**  | **2,0 %** |

Les cibles du parent (fils : Normal 85 %, Difficile 60 %, à 5 points près) sont atteintes.
Le profil « enfant » chute bien plus que prévu (attendu vers 60 % et 30 %) : il ne garde pas
assez de réserve pour des serpents plus solides. La vie pèse moins sur lui que la morsure.

Sans-fin v5, 48 parties par joueur :

| Niveau    | fils : rois (médiane) | fils : 1er roi battu | enfant : 1er roi battu | parent : 1er roi battu |
| --------- | --------------------- | -------------------- | ---------------------- | ---------------------- |
| Facile    | 9                     | 98 %                 | 94 %                   | 73 %                   |
| Normal    | 8                     | 96 %                 | 27 %                   | 10 %                   |
| Difficile | 8                     | 69 %                 | 4 %                    | 4 %                    |

## Preuves

- `tests/difficulty.test.ts` : facteurs, modes permis, code `AVENTURE-E-…-L1/L2-…`,
  sauvegarde, étoiles et records par niveau, anciens formats lus comme Facile.
- `tests/engine-traces.test.ts` : empreintes « classique r10 normal » et « difficile » ;
  toutes les autres inchangées.
- `npm run verify` (1 160 tests), `test:browser`, `test:locale`, `test:endless`,
  `test:discovery`. Captures de la page à 780×360, 812×375 et 1280×800 (FR et EN), sans
  défilement, boutons de 48 px de haut.

## Limites

- Aucun essai sur appareil physique ; pas de séance avec le fils.
- Les chapitres 2 et 3 ne se rejouent qu’en Facile (leurs camps sont ceux de Facile).
- Pas de badge de niveau pendant la bataille : le niveau se lit sur la page de l’aventure.
