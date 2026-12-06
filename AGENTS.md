# Instructions du projet — La Conquête des Serpents

## Avant de commencer

Lis le [plan actuel](docs/PLAN-ACTUEL.md) pour l’état des versions et l’ordre des lots,
puis [la référence de conception](GAME_DESIGN.md) et, pour le code,
[l’architecture](docs/ARCHITECTURE.md). L’[index](docs/README.md) mène aux procédures
et aux preuves. Réponds au parent en français.

La Conquête des Serpents est un jeu de défense imaginé par un enfant et réalisé avec
sa famille. Préserve le ton, les règles confirmées et le rôle du créateur. Le
[prototype V4](public/prototype-v4.html), le dessin et les maquettes d’origine sont
conservés. Le produit maintenu est le jeu Phaser 3, TypeScript et Vite.

## Règles de contribution

- Les règles restent déterministes et indépendantes de Phaser, du DOM et du réseau.
  Aucun `Math.random` dans le moteur. Si une empreinte de
  `tests/engine-traces.test.ts` change, vérifier la partie rejouée.
- Préserver la lecture des anciennes sauvegardes et des codes de départ pris en
  charge. Une nouvelle règle ou valeur d’équilibrage validée appartient à une
  révision ou à une version de mode adaptée. Mesurer sur le vrai moteur
  (`npm run balance:caprices`, `npm run balance:modes` ou le banc du mode).
- Demander l’accord du parent avant toute modification de règles ou d’équilibrage,
  fusion dans `main`, publication, dépense, ajout de SDK ou d’appel réseau,
  décision d’identifiant d’application ou réécriture de l’historique Git. Les
  changements qui touchent à la vision ou aux mots du créateur se décident aussi
  avec lui. Garder mot pour mot les noms et les annonces des 36 défis du fils,
  y compris dans l’interface anglaise.
- Pas de prénom d’enfant imposé, de compte de joueur, de serveur de gameplay, de
  hasard payant, de minuteur de retour, de récompense de connexion ou de
  classement entre enfants. La distribution Android reste locale, gratuite, sans
  publicité, sans achat et sans SDK de mesure d’audience. Le site a son propre
  périmètre de [publicité Web](docs/publication/PUBLICITE-WEB-PROPOSITION.md).
- Tenir les secrets hors de Git et des livraisons. Les recettes écrivent leurs
  traces et captures dans `artifacts/`. Les observations de vrais joueurs, les
  mesures de simulation et les relectures techniques ont des preuves distinctes.
  Les conseils s’appuient sur des relectures et des sources identifiables, sans
  retours de joueurs inventés.

## Interface

- Tutoyer, écrire court et conserver le vocabulaire du jeu. Les textes
  d’interface passent par `src/texts/fr/` et `src/texts/en/`, puis par les outils
  décrits dans [l’architecture](docs/ARCHITECTURE.md#textes-hors-du-code).
  Les valeurs affichées viennent de leurs constantes. Contrôler
  `npm run texts:build` et `npm run test:locale` après une évolution des textes.
- Conserver la direction **pâte à modeler et papier mâché**. L’icône Magnific
  est la référence. Contrôler les silhouettes, la distinction alliés et serpents,
  les voies et la lisibilité du plateau. Consulter
  [la direction artistique](GAME_DESIGN.md#direction-artistique) avant toute
  production visuelle.
- Vérifier la suite sur téléphone en paysage à 780×360 et 812×375 et sur ordinateur
  à 1280×800. Les cibles tactiles d’interface visent au moins 48 px. Garder l’ordre
  de cascade entre `src/styles/` et les vues assemblées dans `src/html/`.
- Vérifier le service de génération et sa provenance avant usage, avec un essai
  minimal dans le périmètre autorisé. Toute dépense exige l’accord du parent.

## Livraison

1. Travailler sur une branche par lot et ouvrir une PR vers `main`.
2. Passer `npm run verify` et `npm run test:browser` avant livraison. Jouer les
   recettes de la [CI](.github/workflows/check.yml) qui couvrent les fichiers
   touchés. Ajouter la recette Android ou de sauvegarde quand le lot la concerne.
3. Résumer ce qui est livré, les preuves et les limites de la recette dans le
   [plan actuel](docs/PLAN-ACTUEL.md) et, si nécessaire, le bilan de version.
   Préciser les essais sur appareil physique et les observations des enfants.
4. Publier le Web par [le workflow du site](docs/SITE.md#publier). Qualifier
   Android avec [son guide dédié](docs/ANDROID.md) et mettre à jour ensemble
   `package.json`, `android/app/build.gradle` et les métadonnées de version
   associées quand le lot produit un nouvel AAB.
