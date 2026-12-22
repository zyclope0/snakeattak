# Trois niveaux : Facile, Normal, Difficile — fiche

Backlog 7.3. Décisions du parent le 18 décembre 2026.

## Pourquoi

Le jeu est devenu facile : en révision 10, le profil « fils » du simulateur gagne 99 % de ses
aventures. Le parent veut garder le jeu actuel pour qui le trouve juste et offrir deux niveaux
plus durs, sans casser les anciennes parties.

## Décidé par le parent

- **Levier** : les serpents sont plus solides (plus de vie, morsure un peu plus forte). Les
  pièces, le cristal, les vagues et les règles ne changent pas.
- **Modes** : l’aventure classique et l’aventure sans fin. Missions, caprices et expéditions
  ne changent pas.
- **Cibles** (profil « fils », vrai moteur) : Facile 99 % (le jeu actuel, intact),
  **Normal 85 %**, **Difficile 60 %**, à 5 points près. Le profil « enfant » est relevé pour
  information (attendu vers 60 % et 30 %).
- **Records séparés par niveau** : chaque niveau garde ses étoiles d’aventure et ses records
  de sans-fin, avec un badge Facile / Normal / Difficile.

## Approches

1. **Retenue** : un niveau porté par la partie. Il est écrit dans le code de départ seulement
   s’il n’est pas Facile, gardé dans la sauvegarde de la partie, et appliqué comme un
   multiplicateur de vie et de morsure à l’apparition de chaque serpent (roi, cour et serpents
   relevés compris), comme le sans-fin le fait déjà par roi. Codes, sauvegardes et empreintes
   d’aujourd’hui ne bougent pas : ils valent Facile.
2. Écartée : une révision d’équilibrage par niveau. Elle consomme deux lettres de code par
   niveau et multiplie les règles à relire.

## Choix de Claude (à corriger si besoin)

- Le choix se fait sur l’écran de départ d’une nouvelle aventure classique et d’un nouveau
  sans-fin : trois boutons d’au moins 48 px, Facile par défaut, dernier choix retenu par joueur.
- Les trois niveaux sont ouverts dès le début (le fils a déjà battu King Snake).
- Le sans-fin s’ouvre comme aujourd’hui, dès qu’un dernier chapitre est réussi à n’importe quel
  niveau.
- Valeurs mesurées, codées et validées par le parent le 18 décembre (voir le [bilan](../../../equilibrage/BILAN-NIVEAUX.md)) : Normal vie ×1,45 et
  morsure ×1,05 ; Difficile vie ×1,6 et morsure ×1,2. Valeurs de départ à mesurer : Normal vie ×1,25 et morsure ×1,1 ; Difficile vie ×1,5 et
  morsure ×1,2. Elles seront ajustées par la mesure, puis soumises au parent avant le code final.
- Textes : « Facile / Normal / Difficile », en anglais « Easy / Normal / Hard ».

## Hors du lot

Les autres modes, l’or, un AAB Android, la publication (version groupée, accord du parent).

## Preuves attendues

- 150 parties par profil et par niveau sur le vrai moteur, aventure et sans-fin.
- Empreintes de `tests/engine-traces.test.ts` inchangées pour Facile ; une nouvelle empreinte
  par niveau.
- Lecture des anciens codes, sauvegardes et records (sans niveau = Facile).
- `npm run verify`, `test:browser`, recettes concernées, captures à 780×360, 812×375 et
  1280×800.
