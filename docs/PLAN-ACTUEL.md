# Plan actuel — 3 décembre 2026

Les vidéos de la recette S24 confirment la pose d’un renfort, l’ouverture des trois
voies, le choix d’un caprice après une victoire et le déblocage par les étoiles.
Les correctifs du [bilan S24](BILAN-RETOURS-S24-0.41.0.md) sont intégrés
à `main` et au build 66. Le parent a validé sur son S24 le parcours du premier
roi de l’Aventure sans fin v3, y compris le choix du cadeau et la reprise.
[Retour S24](BILAN-0.41.0.md#retour-s24--premier-roi-de-laventure-sans-fin)

## État du projet

| Cible                    | Dernière preuve disponible                                                                                                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code et CI               | `main` à `733319c1` (PR 177 à 179), avec 1 140 tests unitaires et la [CI complète verte](https://github.com/zyclope0/snakeattak/actions/runs/47138442753).                                                                                      |
| Site public              | **0.41.0**, commit `733319c1` vérifié dans [build-info.json](https://snakeattacktd.com/build-info.json). [Publication Infomaniak verte](https://github.com/zyclope0/snakeattak/actions/runs/47143167365). Le site est sans publicité.           |
| Android                  | **0.41.0 / build 66** construit dans le cloud depuis `87bee2d`, dérivé de `9f39d9c`, puis signé avec la clé d’envoi d’origine. [Preuves de construction et de signature](ANDROID.md#build-66--livraison-play). Recette native du 66 en attente. |
| Google Play              | Le parent confirme la publication du build **66** le 29 novembre. Disponibilité de la mise à jour sur le S24 et état détaillé de la piste **Alpha** à confirmer.                                                                                |
| Fiche et confidentialité | Dossier FR/EN prêt à relire avec des captures à remplacer. [Politique publique](https://snakeattacktd.com/confidentialite) bilingue, issue de la même source que l'écran hors ligne de l'application.                                           |

## Audit du démarrage Android

Le lot de démarrage prépare un accueil utilisable pendant que le rendu reste
en attente du premier combat. Le contrôle du paquet protège cette séparation
et mesure les dépendances du menu et du premier plateau. Le
[bilan](BILAN-0.41.0.md#audit-du-démarrage-android) donne la comparaison.
Le 3 décembre, le parent a confirmé que la recette sur le Galaxy S24 est
passée avec l’APK de test du commit `180b25ae`. Les chronos natifs n’ont pas
été communiqués. Le lot est documenté dans la
[PR 180](https://github.com/zyclope0/snakeattak/pull/180).

## Qualification Android de Double Couronne et Serpents Vitaminés

Les APK de test Double Couronne et Serpents Vitaminés sont qualifiés dans
Chromium hors ligne avec les fichiers réellement embarqués. La mise à jour
entre les deux conserve le profil actif, son camp et la partie v6 en cours.
La recette des deux combats sur ces APK reste à documenter sur le S24.
Le [bilan](BILAN-0.41.0.md#qualification-android--double-couronne-et-serpents-vitaminés)
consigne aussi le contrôle renforcé des imports de démarrage.

## Candidat « Serpents Vitaminés »

Dans la Grande Expédition v7, ce défi remplace Rafales de serpents sur le
Chemin Tranquille de la troisième étape de la Vallée des Sifflements. Le
parent a confirmé l’emplacement et le principe. Les serpents avancent 18 %
plus vite et ont 10 % de vie en plus que leurs équivalents ordinaires. Le
[bilan](BILAN-0.41.0.md#candidat--serpents-vitaminés) consigne les mesures et
la recette. Le prochain défi à cadrer avec le créateur est Réveil Difficile.

## Candidat « Double Couronne »

Le parent a confirmé que le jumeau de Madame Gloups arrive sur une autre voie
à la fin de la dernière vague. La Grande Expédition v6 intègre cette rencontre
sur la dernière étape du Marais. Les versions v1 à v5 rejouent leur plan d’origine.
Le [bilan](BILAN-0.41.0.md#candidat--double-couronne) donne le réglage, les mesures
et la recette.

## Lot « Les Ponts Mouillés »

La première étape du Marais Glouglou de la Grande Expédition v5 présente un
pont submergé pendant ses deux premières vagues. Il rouvre au camp avant la
troisième. Le même indicateur guide la collision, la carte et « Dangers ».
La v5 remplace La tirelire sur cette étape et garde le même tirage de décor et
de combat. Les expéditions commencées conservent leur version.
[Bilan et recette S24](BILAN-0.41.0.md#candidat--les-ponts-mouillés)

Le parent a validé le déroulement du défi sur le site. La finition graphique
rend le tablier visible sous l’eau et élargit le courant autour du pont.
[Bilan de la finition](BILAN-0.41.0.md#finition-graphique--les-ponts-mouillés)

## Lot « Lire, poser, lancer »

La [PR 172](https://github.com/zyclope0/snakeattak/pull/172) publie la pause à position fixe,
le retour après une pose refusée, les voies annoncées au camp et un dock plus étroit en petit paysage.
Le [bilan du lot](BILAN-0.41.0.md#candidat--lire-poser-lancer) donne les mesures et
la recette du S24.

## Lot « Carapaces »

Le [prototype du serpent jaune à lunettes](https://github.com/zyclope0/snakeattak/pull/173)
est en ligne. La [PR 174](https://github.com/zyclope0/snakeattak/pull/174) décline
sa coquille bombée sur les huit silhouettes
protégées par le caprice **Les carapaces**, y compris celles des anciens départs.
Le WebP transparent de 7 256 octets est partagé. L’appui tient compte du profil de
chaque serpent, du côté et des deux poses du parapluie. Une petite coquille de même
couleur apparaît pendant le chargement du WebP.

Le parent a confirmé sur le S24 que les carapaces du vert et du jaune se repèrent
en mouvement dans le groupe du Refuge. Le [bilan](BILAN-0.41.0.md#candidat--les-carapaces-sur-les-huit-silhouettes)
rassemble les vérifications. La [provenance](../public/assets/illustrated/PROVENANCE.md)
retrouve le modèle du prototype.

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

Le [lot « Distances stables »](BILAN-0.41.0.md#candidat--distances-stables)
introduit un calcul commun aux nouveaux départs. Les 41 scénarios du banc
concordent entre Chromium et WebKit pour les résultats et les voies. Le build
66 publié garde ses règles. Le parent a validé la recette physique du sans-fin
v3 sur l’APK de test `8f233cc2`.

Le [lot « Cadeaux après le roi »](BILAN-0.41.0.md#candidat--cadeaux-après-le-roi)
rend les cartes et la reprise accessibles en paysage avec les marges Android.
Il s’appuie sur le candidat avec distances stables pour la prochaine recette S24.

Les deux lots ci-dessus sont en ligne depuis le commit `4b1b8001`.
Le [lot « Sauvegardes à deux onglets »](BILAN-0.41.0.md#candidat--sauvegardes-à-deux-onglets)
protège les écritures du même profil. Les six scénarios sont verts en CI et le
site public a repris le camp exact après fermeture du premier onglet. Le
chargement des effets à la première bataille laisse 9 426 octets de marge
dans `bootstrap` sur le site au commit `bf9d60b`.

Le [lot « Étoiles et caprices »](BILAN-ETOILES-CAPRICES-0.41.0.md) indique la
mission et le nombre d’étoiles à viser quand les seuls autocollants restants
demandent un caprice encore fermé.

| Ordre                                      | Travail et dépendances                                                                                                                                                                                 | Critère de fin                                                                                                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0 — Stabiliser**                        | Correctifs livrés dans le candidat. Revoir les défauts confirmés dans [l'audit du 28 novembre](AUDIT-2026-11-28.md), avec un test ciblé pour chaque régression corrigée.                               | `npm run verify`, `npm run test:browser`, recettes de sauvegarde et d'Android concernées vertes. Anciennes sauvegardes et anciens codes de départ compatibles.                         |
| **P0 — Lire, poser, lancer**               | Recette du candidat sur S24. Comparer la lisibilité de la voie, le retour de pose et la pause au démarrage de la vague.                                                                                | Quatre gestes suffisent pour jouer après un recrutement. Les commandes restent en place et les marges du téléphone laissent le plateau visible.                                        |
| **P0 — Qualifier le build 66**             | Suivre la [recette native](ANDROID.md#build-66--livraison-play) avec le build 66 sur le S24.                                                                                                           | Démarrage en mode avion, reprise après fermeture, export et import, Retour et paysage vérifiés. Sauvegardes conservées lors de la mise à jour Play.                                    |
| **P1 — Confirmer Alpha**                   | Le parent a publié le 66. Vérifier la version distribuée et son installation depuis la piste de test.                                                                                                  | Le build 66 est visible et installable depuis le lien du groupe existant. Les testeurs voient les notes de version.                                                                    |
| **P1 — Actualiser le dossier Play**        | Intégrer l'icône approuvée et refaire la bannière et les captures FR/EN à partir du jeu actuel. Relire le public cible, la classification et la Sécurité des données avec les éléments du build exact. | `npm run store:check -- --draft` sans erreur. Avant production, justificatifs et tâches obligatoires de la Console terminés. [Dossier Google Play](publication/README.md)              |
| **P2 — Jouer sur le S24 avec les enfants** | Sur le Refuge, observer le départ, la lecture des entrées et le premier caprice. Essayer ensuite une pomme, le retour du combat spécial et la reprise du sans-fin v1 et v2.                            | Retours datés sur les commandes, la lisibilité de la pomme, le rythme après le premier roi et les pertes. Toute modification d'équilibrage reste soumise à mesure et accord du parent. |
| **P3 — Réduire la dette restante**         | Le chargement à la demande des effets donne de la marge au lot multi-onglets. Rendre le banc Chromium/WebKit relançable et réexaminer Phaser séparément.                                               | Budgets vérifiés sur les variantes. Plateau, effets et résultat utilisables en développement et dans les distributions prévues.                                                        |

## Mode d'emploi

- Préserver les règles et la direction artistique. L'icône pâte à modeler et papier mâché reste la référence. Garder mot pour mot les noms et annonces choisis par le fils. [AGENTS.md](../AGENTS.md) · [GAME_DESIGN.md](../GAME_DESIGN.md)
- Garder les règles déterministes, le rendu et l'interface séparés, ainsi que les données locales. [Architecture](ARCHITECTURE.md)
- Publier le site sur Infomaniak via « Publier le site » sur un `main` vert. Android utilise son propre paquet hors ligne, sans publicité, achat ni contenu réservé au site. [Site](SITE.md) · [Android](ANDROID.md)
- Faire relire les lots qui touchent aux sauvegardes, aux règles, à la CI ou à la publication. Sur les PR, jouer les recettes utiles localement. Après fusion, la CI complète vérifie `main`.

Les décisions du parent restent dans [le relevé du 23](DECISIONS-2026-11-23.md), [celui du 24](DECISIONS-2026-11-24.md) et les bilans de [Classic Snake](BOSS-CACHE.md) et de [l'aventure sans fin](BILAN-INFINI-LOT-C-2026-11-27.md). Le [plan du 21 au 28 novembre](archive/PLAN-ACTUEL-2026-11-21-au-28.md) conserve la chronologie complète. La [passation du 10 novembre](PASSATION-CLAUDE-CODE.md) décrit l'état historique de la v0.36.2.
