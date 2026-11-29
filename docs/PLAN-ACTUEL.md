# Plan actuel — 29 novembre 2026

Les vidéos de la recette S24 confirment la pose d’un renfort, l’ouverture des trois
voies, le choix d’un caprice après une victoire et le déblocage par les étoiles.
La branche de recette réunit les PR 164 à 166 et traite les trois défauts relevés
dans le [bilan S24](BILAN-RETOURS-S24-0.41.0.md). La reprise du sans-fin après le
premier roi reste à observer sur le téléphone.

## État du projet

| Cible                    | Dernière preuve disponible                                                                                                                                                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code et CI               | `main` à `041940e` (PR 163), avec 1 109 tests unitaires et la [CI complète verte](https://github.com/zyclope0/snakeattak/actions/runs/46139989255).                                                                                                  |
| Site public              | **0.41.0**, commit `9652233`, vérifié dans [version.json](https://snakeattacktd.com/version.json). [Publication Infomaniak verte](https://github.com/zyclope0/snakeattak/actions/runs/46127029232). Le site est sans publicité.                      |
| Android                  | **0.41.0 / build 65** construit et signé le 28 novembre depuis `077eb7a`. Recette native en attente. D'après le parent, le build **64** était installé sur le S24 le 22 novembre. Des essais ultérieurs ont été réalisés sur des APK de test isolés. |
| Google Play              | La piste fermée **Alpha** existe. La dernière promotion documentée est celle du build **63** le 20 novembre. Le statut actuel de la piste et la disponibilité du code 65 restent à relire dans la Console.                                           |
| Fiche et confidentialité | Dossier FR/EN prêt à relire avec des captures à remplacer. [Politique publique](https://snakeattacktd.com/confidentialite) bilingue, issue de la même source que l'écran hors ligne de l'application.                                                |

## Lot « Lire la bataille »

Le lot met la première consigne du Refuge sur le plateau, rapproche les repères
de voie de leurs antres et ajuste le panneau « Dangers » en paysage. Le sans-fin
affiche le même numéro de vague dans le briefing et dans « Dangers ». Un filet
sombre sépare mieux les serpents qui se croisent. Le compte rendu et la recette
du S24 figurent dans le [bilan du lot](BILAN-LISIBILITE-0.41.0.md).

## Passation depuis le build 64

- **Sauvegardes.** Camp récupérable si une partie du fichier est illisible, copies de secours et avertissement si le stockage échoue. Sur Android, le fichier passe par le partage natif après une question pour adulte. Le parent a essayé l'export vers Drive et la réimportation sur un APK de test.
- **Interface et performance.** Accueil « la clairière », menus harmonisés, bouton Retour Android, images allégées et rendu limité à 60 images par seconde. Le parent a confirmé le plafond sur son S24 lors d'un essai antérieur.
- **Jeu.** Le serpent volant et le roi à trois têtes suivent les dessins de l'enfant. Les pommes appartiennent au joueur actif et voyagent dans le fichier familial v7. Elles permettent de découvrir Classic Snake. [PR 157](https://github.com/zyclope0/snakeattak/pull/157)
- **Aventure sans fin.** Cadeaux visibles au camp et pendant les vagues. La v2 adoptée par le parent s'applique aux nouvelles parties. Les anciennes sauvegardes gardent leur v1. Les simulations reproduisent le réglage approuvé, et l'objectif de menace sur les vagues 7 à 12 reste à mesurer en jeu. [PR 159](https://github.com/zyclope0/snakeattak/pull/159) · [PR 162](https://github.com/zyclope0/snakeattak/pull/162)
- **Hygiène.** La croissance de la Grande Expédition utilise des multiplications répétées. Les empreintes historiques restent stables. La recette des missions est revenue en CI et 836 anciens rapports sont sortis du suivi Git. [PR 160](https://github.com/zyclope0/snakeattak/pull/160) · [PR 161](https://github.com/zyclope0/snakeattak/pull/161)

## Feuille de route

Le [lot « Étoiles et caprices »](BILAN-ETOILES-CAPRICES-0.41.0.md) indique la
mission et le nombre d’étoiles à viser quand les seuls autocollants restants
demandent un caprice encore fermé.

| Ordre                                      | Travail et dépendances                                                                                                                                                                                                 | Critère de fin                                                                                                                                                                                                           |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **P0 — Stabiliser**                        | Correctifs livrés dans le candidat. Revoir les défauts confirmés dans [l'audit du 28 novembre](AUDIT-2026-11-28.md), avec un test ciblé pour chaque régression corrigée.                                               | `npm run verify`, `npm run test:browser`, recettes de sauvegarde et d'Android concernées vertes. Anciennes sauvegardes et anciens codes de départ compatibles.                                                           |
| **P0 — Qualifier le build 65**             | AAB et APK signés contrôlés au commit `077eb7a`. Terminer la [recette native](ANDROID-BUILD-65.md) sur appareil ou émulateur accéléré.                                                                                 | AAB, APK dérivé, manifeste et empreintes traçables. Démarrage en mode avion, reprise après fermeture, export et import, Retour et paysage vérifiés. Sauvegardes préservées lors d'une mise à jour à signature identique. |
| **P1 — Mettre à jour Alpha**               | Relire la piste, les pays, le groupe et le dernier code utilisé dans Play Console. Après qualification, importer l'AAB correspondant et les [notes FR/EN](BILAN-0.41.0.md#notes-de-version-google-play).               | Le nouveau code est visible et installable depuis le lien du groupe existant. Les testeurs voient les notes. L'état de la piste est consigné.                                                                            |
| **P1 — Actualiser le dossier Play**        | Intégrer l'icône approuvée et refaire la bannière et les captures FR/EN à partir du jeu actuel. Relire le public cible, la classification et la Sécurité des données avec les éléments du build exact.                 | `npm run store:check -- --draft` sans erreur. Avant production, justificatifs et tâches obligatoires de la Console terminés. [Dossier Google Play](publication/README.md)                                                |
| **P2 — Jouer sur le S24 avec les enfants** | Sur le Refuge, observer le départ, la lecture des entrées et le premier caprice. Essayer ensuite une pomme, le retour du combat spécial et la reprise du sans-fin v1 et v2.                                            | Retours datés sur les commandes, la lisibilité de la pomme, le rythme après le premier roi et les pertes. Toute modification d'équilibrage reste soumise à mesure et accord du parent.                                   |
| **P3 — Réduire la dette restante**         | Mesurer les décisions d'IA liées à `Math.exp` sous Chromium et WebKit. Raccourcir les fonctions d'interface à partir de régressions reproductibles. Réexaminer Phaser à part après résolution du démarrage du plateau. | Pour chaque lot, résultat mesuré avant/après, empreintes moteur préservées, budgets web et Android respectés et plateau jouable en développement comme en production.                                                    |

## Mode d'emploi

- Préserver les règles et la direction artistique. L'icône pâte à modeler et papier mâché reste la référence. Garder mot pour mot les noms et annonces choisis par le fils. [AGENTS.md](../AGENTS.md) · [GAME_DESIGN.md](../GAME_DESIGN.md)
- Garder les règles déterministes, le rendu et l'interface séparés, ainsi que les données locales. [Architecture](ARCHITECTURE.md)
- Publier le site sur Infomaniak via « Publier le site » sur un `main` vert. Android utilise son propre paquet hors ligne, sans publicité, achat ni contenu réservé au site. [Site](SITE.md) · [Android](ANDROID.md)
- Faire relire les lots qui touchent aux sauvegardes, aux règles, à la CI ou à la publication. Sur les PR, jouer les recettes utiles localement. Après fusion, la CI complète vérifie `main`.

Les décisions du parent restent dans [le relevé du 23](DECISIONS-2026-11-23.md), [celui du 24](DECISIONS-2026-11-24.md) et les bilans de [Classic Snake](BOSS-CACHE.md) et de [l'aventure sans fin](BILAN-INFINI-LOT-C-2026-11-27.md). Le [plan du 21 au 28 novembre](archive/PLAN-ACTUEL-2026-11-21-au-28.md) conserve la chronologie complète. La [passation du 10 novembre](PASSATION-CLAUDE-CODE.md) décrit l'état historique de la v0.36.2.
