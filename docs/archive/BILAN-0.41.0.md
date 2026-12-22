# Bilan 0.41.0 — candidat Android build 65

Le numéro a été préparé le 23 novembre après la
[décision du parent](../DECISIONS-2026-11-23.md). Ce bilan couvre le contenu du
candidat à partir du code audité le 28 novembre. Le S24 du parent avait reçu
la 0.40.0 / build 64 le 22 novembre. L'export familial de cette version restait
bloqué dans la WebView.

## Depuis le build 64

- **Sauvegardes.** Récupération du reste de l'aventure si un camp est illisible,
  copies de secours et avertissement si le stockage échoue. Sur Android,
  Filesystem et Share ouvrent le partage natif après une question pour adulte.
  Dans la fenêtre familiale, la phrase de résultat et le bouton « Remplacer »
  ont été remis à portée de l'écran.
- **Accueil et commandes.** L'accueil « la clairière » et les menus reprennent
  le style des figurines. Le bouton Retour d'Android ferme les fenêtres et
  respecte la pause. Planches réencodées et rendu plafonné à 60 images par seconde.
- **Jeu.** Nouveaux visuels du serpent volant et du roi à trois têtes, collection
  de pommes par joueur et Classic Snake. Le fichier familial v7 porte les pommes
  et garde la lecture des anciens fichiers. Les nouvelles aventures sans fin
  démarrent en v2, avec un nouveau rythme après le premier roi. Les parties
  existantes continuent avec leur v1.
- **Fiabilité.** Recette des missions de retour en CI et calcul de croissance
  de la Grande Expédition rendu reproductible par multiplications répétées.
  Les empreintes de référence des anciennes parties sont conservées.
- **Information aux familles.** La politique approuvée nomme la version 0.41.0,
  décrit le partage et le cache Android ainsi que les copies avant import. Source
  unique `src/i18n/privacyPolicy.ts`, avec
  `tests/fixtures/politique-approuvee-build-65-2026-11-23.json` comme référence.
  L'application reste gratuite, sans publicité ni achats intégrés.

## Vérifications et limites

- Le site public sert **0.41.0** du commit `9652233`. La
  [CI complète de ce commit](https://github.com/zyclope0/snakeattak/actions/runs/46125045295)
  et le [workflow de publication](https://github.com/zyclope0/snakeattak/actions/runs/46127029232)
  sont verts. La PR 162 consigne **1 104 tests unitaires**, **44 recettes** et
  **120 parties de simulation** reproduisant le réglage approuvé.
- Sur un APK debug, le parent a essayé la question adulte, le partage vers Drive
  et la réimportation. Un essai ultérieur a confirmé l'affichage des messages
  corrigés. Ces essais datent du 23 novembre.
- Le 28 novembre, le candidat signé du commit
  `077eb7aac89f80c285b1b9237c6a377e021fd402` a passé **1 109 tests**,
  la recette navigateur et **15 contrôles hors ligne**. L'AAB de 15 176 721 octets
  porte l'empreinte SHA-256
  `26f067e65fe4b33735fa780450b76990ff0e4fbdcd49cb18d9c70baa7d056a15`.
  Empreintes de l'APK et du mapping dans le rapport de livraison.
- La [recette native du build 65](ANDROID-BUILD-65.md) reste à faire,
  notamment la mise à jour, le démarrage à froid, le partage et la sauvegarde.
  La disponibilité sur Alpha n'est pas confirmée. Voir le [plan actuel](../PLAN-ACTUEL.md).

## Notes de version Google Play

**Français (fr-FR)**

```text
Un nouvel accueil et des menus plus lisibles. Exporte ton aventure depuis Android et retrouve-la sur un autre appareil. Le jeu garde des copies de secours et te prévient si la partie ne peut pas être enregistrée. De nouvelles surprises t’attendent sur le plateau, et les nouvelles aventures sans fin ont un rythme revu après chaque roi.
```

**English (en-US)**

```text
A refreshed home screen and easier-to-read menus. Export your adventure from Android and restore it on another device. The game keeps backup copies and tells you if it can’t save your progress. Look for new surprises on the battlefield, and enjoy a revised pace after each king in new endless adventures.
```

## Candidat — distances stables

L’[audit Chromium/WebKit](lots-2026-11/AUDIT-2026-11-28.md#choix-des-voies-et-distance--29-novembre)
a isolé les écarts du calcul de distance à deux coordonnées. Le nouveau calcul
s’applique au classique r8, aux missions et caprices chemins 3, au sans-fin v3
et à la Grande Expédition v4. Ce sont les mêmes terrains, tirs, règles
et coûts que dans les versions précédentes de ces modes. Les nouveaux codes
classiques portent `A`, ceux des missions `B`. Les anciens codes, camps,
records et Voyages gardent leur propre révision. La navigation conserve un
cache par calcul de distance, pour qu’un nouveau camp ne modifie pas un ancien.

Les 41 scénarios historiques reproduisent leurs anciens résultats et empreintes
sur chacun des deux moteurs. Les 41 scénarios des nouvelles révisions aboutissent
aux mêmes résultats avec les mêmes 10 290 choix de voie et les mêmes 19 reprises
sur Chromium 156 et WebKit 27.2. La reprise après le premier roi est couverte
avec le camp, ses pièces, son cristal et ses cadeaux. Les écarts bruts d’état
subsistent dans 27 scénarios sur 41, en dehors des décisions et résultats
comparés. La mesure reste limitée à ces versions et à cet échantillon.

| Camp Node 24 x64, 63 alliés  | 20 serpents      | 30 serpents      | 40 serpents      |
| ---------------------------- | ---------------- | ---------------- | ---------------- |
| Temps médian par pas v2 → v3 | 0,087 → 0,081 ms | 0,132 → 0,116 ms | 0,145 → 0,137 ms |
| P95 par pas v2 → v3          | 0,231 → 0,197 ms | 0,328 → 0,279 ms | 0,263 → 0,271 ms |

Cinq répétitions par version, 1 800 pas mesurés par scène, mêmes empreintes
finales. Ces mesures ne représentent ni le rendu ni les performances sur S24.

`npm run verify` passe avec 1 119 tests. Les recettes navigateur, missions et
sans-fin passent aussi. `npm run test:locale` valide 529 contrôles bilingues et
`npm run test:mobile-menus` en valide 7 620 sur les menus mobiles et le Voyage.
`npm run test:saves:update` vérifie la reprise d’une sauvegarde du build 63.

L’APK de test est signé avec la clé de débogage et utilise l’identifiant
`com.conqueteserpents.famille.test`. Sur les fichiers extraits de cet APK,
un essai hors ligne a retrouvé les 12 alliés et les 452 pièces du camp importé,
conservé le cadeau Longue-vue après relance de la page et lancé la vague 13.
L’installation et le tactile restent à essayer sur le S24 dans « Serpents
(test) ». Importer le camp d’essai après le premier roi, choisir le cadeau,
fermer complètement l’application, puis revenir au camp et lancer la vague 13.

## Candidat — cadeaux après le roi

En paysage, le panneau des cadeaux interceptait les commandes de pause. Avec
des marges système simulées de 30 px en haut, 24 px en bas et 48 px à gauche et
à droite, les cartes débordaient à 780 × 360. À 568 × 320, elles tenaient en
une seule colonne et les deux dernières étaient hors du panneau au départ.

L’offre laisse place à la pause puis revient avec le même choix et le focus sur
son titre. La disposition mobile garde le titre et le bouton de sortie visibles,
avec les trois cartes sur une ligne. Le remplacement d’un cadeau repart en
haut du panneau, avec cinq cartes et le bouton « Garder mes cadeaux ». Les
règles, les cadeaux et les formats de sauvegarde restent ceux du candidat avec
distances stables.

La recette du sans-fin exerce les choix en français et en anglais à 780 × 360,
812 × 375 et 568 × 320 avec les marges simulées, et le remplacement sur le plus
petit écran. L’essai avec le toucher et les barres système du S24 reste à faire.

La première CI complète s’est arrêtée sur la prévisualisation publicitaire.
La reproduction locale mesure 200 014 octets dans son bloc de démarrage, pour
un plafond de 200 000. Le panneau caché bloque directement les actions pendant
la pause, ce qui évite de désactiver chaque bouton séparément. Le bloc redescend
à 199 964 octets. La publicité reste désactivée sur le site public.

## Candidat — sauvegardes à deux onglets

Deux onglets ouvraient le même camp, puis chacun recrutait une Massue. Après
réouverture, le camp avait toujours quatre alliés et 245 pièces, mais seule la
seconde Massue subsistait. Le changement silencieux pouvait aussi être écrit
par une voie de sauvegarde différente du fichier familial.

Sur le Web, un verrou par profil est demandé avant la lecture du camp. Un
onglet qui ne l’obtient pas affiche « Reprendre mon camp » et « Choisir un autre
joueur ». La reprise relit le profil d’origine, même si un autre onglet a choisi
un autre joueur. Une suppression prend le verrou du profil visé avant de retirer
ses données. Les deux profils gardent leurs propres clés et les anciens fichiers
familiaux se lisent sans migration.

Le jeu compare aussi les douze clés du profil avant une écriture. Un changement
externe bloque la copie devenue ancienne et propose de reprendre le camp
enregistré. Ce contrôle couvre les écritures successives d’un navigateur qui ne
propose pas Web Locks ou d’un onglet encore ouvert sur l’ancien jeu. L’exclusion
d’écritures exactement simultanées repose sur le verrou entre onglets du nouveau
jeu. Cette protection ne demande ni réseau ni nouveau format de fichier familial.

La recette `npm run test:saves:multiple-tabs` est ajoutée à la CI complète. Elle
rejoue le recrutement, la reprise, le changement de joueur et les écritures
externes. Ses six scénarios passent sur le build Web. L’ancienne distribution
échoue sur le recrutement concurrent et la reprise du bon profil après
rechargement. WebKit a vérifié le verrou et la reprise depuis le dialogue anglais.
La recette des menus couvre aussi le refus de supprimer un joueur encore ouvert
et la suppression après la fermeture de son onglet, avec 41 vérifications ciblées.

Les traînées, impacts et effets de fin de partie se chargent à la première
bataille. Le HUD, le plateau et le résultat HTML restent prêts pendant le
chargement. Une recette a retardé puis bloqué ce fichier pour vérifier la
reprise de scène et la disponibilité des commandes de résultat.

Le fichier `bootstrap` du site passe de 199 639 à 190 574 octets, sous un
plafond de 200 000. Le bloc des effets est compté séparément et demandé à la
première bataille. `npm run verify` est vert avec 1 120 tests, dont les parties
de référence et les anciens codes de départ. Les douze scénarios d’interruption
passent aussi. La recette navigateur passe sur ordinateur et en paysage tactile,
et la recette de langue passe ses 529 contrôles. Le fichier familial passe ses
16 contrôles d’export, d’import et de restauration. Le fichier portable démarre
hors ligne, lance la première vague et se met en pause.

L’APK « Serpents (test) » est construit depuis `f97e1938` et signé en debug. Son
identifiant `com.conqueteserpents.famille.test` permet de l’installer à côté de
la version Play. Le paquet Web embarqué passe 15 contrôles hors ligne. Le camp
après le premier roi reprend jusqu’à la vague 13 avec le cadeau choisi. La
[recette physique du sans-fin v3](#retour-s24--premier-roi-de-laventure-sans-fin)
a ensuite été confirmée par le parent.

## Candidat — Lire, poser, lancer

L’audit du site `bf9d60b` a mesuré un saut de 71 pixels de Pause à 780 × 360,
un refus de recrutement sans retour visible et un plateau de 221 pixels de haut
à 568 × 320. Au clavier, les commandes derrière la pause recevaient les premiers Tab.

- **Pause.** Les commandes du camp et du combat gardent leur place. Le focus va sur
  « Reprendre la partie », circule dans le panneau et revient au bouton Pause. Les
  réglages peuvent s’ouvrir pendant la pause et rendent le focus à leur bouton.
- **Pose.** Un toucher refusé garde le choix et indique de quel côté poser, où
  trouver une place libre ou combien de pièces manquent. Une pose réussie est
  confirmée dans le bandeau et près de la figurine. Une éclosion reste annoncée
  si elle arrive en même temps. Le français et l’anglais sont actualisés séparément
  pour le titre et la consigne.
- **Vague.** Le bandeau du camp donne le numéro et les voies ouvertes, d’après
  le masque utilisé par « Dangers ». Un trait supplémentaire marque les antres
  concernés pendant la préparation. Les portraits et conseils détaillés sont dans
  le panneau existant.
- **Petit paysage.** Les quatre favoris et les deux miels restent accessibles dans
  une colonne étroite. Sur les formats courts, le catalogue reste accessible depuis
  la barre de commandes.

| Fenêtre et marges simulées       | Avant, hauteur du plateau | Candidat, hauteur du plateau |
| -------------------------------- | ------------------------: | ---------------------------: |
| 568 × 320                        |             221 px (69 %) |                250 px (78 %) |
| 568 × 320, marges 30/48/24/48 px |             167 px (63 %) |                200 px (75 %) |
| 780 × 360                        |             312 px (87 %) |                312 px (87 %) |
| 812 × 375                        |             327 px (87 %) |                327 px (87 %) |

Les pourcentages tiennent compte de la hauteur utilisable. Sur l’APK simulé,
le rail replié atteignait 254 pixels à 568 × 320 et 200 pixels avec les marges,
puis reprenait de la place à son ouverture. La colonne a été retenue pour garder
les figurines à portée et conserver le parcours en quatre gestes jusqu’à la
première vague avec un recrutement. Les commandes principales mesurent 48 pixels
CSS au moins sur les formats de la recette.

`npm run verify` passe avec 1 125 tests. La recette tactique vérifie aussi le
refus affiché en même temps qu’une éclosion et le briefing bilingue. La recette
de pause rejoue six configurations sous Chromium et WebKit, dont quatre tailles
et deux jeux de marges. Les douze cas d’interruption passent sous Chromium.
La recette Android hors ligne couvre quinze contrôles. Une sauvegarde du build 63
retrouve ses étoiles, puis reprend le Voyage et la grande aventure.

Le S24 doit confirmer la lecture à distance, le toucher, les deux sens du
paysage et la réaction des enfants après une pose refusée. La carapace du caprice
est le prochain sujet graphique relevé par le parent.

## Prototype — Les carapaces

Une coquille bombée en terre cuite est posée sur l’arrière des anneaux du
serpent jaune à lunettes. Ses plaques irrégulières et son rebord clair restent
visibles à la taille du plateau. Le contour orange du serpent et ses lunettes
restent des repères. Le WebP transparent pèse 7 256 octets. Il est chargé
lorsqu’un caprice peut créer une carapace, indépendamment des images du terrain.

Les prises avant et après reprennent la graine 42 avec le même état du moteur.
La première isole le serpent jaune dans « Dragon et sonnette ». Une autre
montre trois serpents jaunes protégés dans « La course des vifs ». La troisième
rejoue le croisement du Refuge à la vague 3, avec deux serpents jaunes protégés
à environ 22 pixels CSS de distance. Les comparaisons couvrent 812 × 375 en
WebGL et 780 × 360 en Canvas.

Le prototype porte sur une seule silhouette. Sur le S24, ouvrir « Les carapaces »
dans « Défi du créateur » au Refuge, après deux étoiles sur la mission, puis
jouer jusqu’à la troisième vague. La lecture en mouvement et l’avis des
enfants restent à vérifier avant de décliner la pose sur d’autres serpents.

## Candidat — Les carapaces sur les huit silhouettes

Le même accessoire en terre cuite est posé sur le serpent vert, le rapide à
lunettes, le serpent bleu, le cracheur, le serpent à rouages, le parapluie, la
sonnette et le volant. Les positions et tailles sont ajustées aux planches,
avec un appui distinct pour le parapluie fermé. Le même pivot que le corps
fait suivre à la coquille son orientation et ses mouvements. Le WebP de
7 256 octets est partagé. Le dessin de secours a la forme et la palette de la
coquille en cours de chargement.

Le moteur détermine quels serpents sont protégés. Le rendu s’appuie sur ce
marquage, y compris quand un ancien départ ouvre des silhouettes rares.
Deux groupes à retrouver avec « Pour les parents » puis « Code de départ ».

- Refuge, `REFUGE-4-0000-0AM2-C2-CK`, troisième vague, avec le vert et le jaune.
- Carrefour, `FOUGERE-4-0000-08V9-C2-XN`, troisième vague, avec le cracheur,
  le parapluie et le vert. La recette renforce le camp avant les vagues.

Les 1 125 tests de `npm run verify` passent. Le témoin du navigateur vérifie
la présence d’une texture visible par serpent protégé en WebGL et Canvas. Les
captures du Refuge et du Carrefour comparent l’état du moteur avant et après.
Le test de chargement différé confirme que le plateau reste utilisable et que
la texture remplace la forme de secours au même endroit, en un seul exemplaire.

Le 1er décembre 2026, le parent a confirmé sur son S24 que les carapaces du vert
et du jaune se repèrent en mouvement pendant la troisième vague du Refuge.
L’essai a été préparé avec le kit « Serpents (test) » issu de `8f233cc2`.

## Retour S24 — Premier roi de l’Aventure sans fin

Le 1er décembre 2026, le parent a confirmé le point 2 du kit sur son S24
avec l’APK « Serpents (test) » issu de `8f233cc2`. Le parcours commence par
l’import du camp juste avant la vague 12, puis couvre le premier roi, le choix
de La longue-vue en paysage et la reprise jusqu’au lancement de la vague 13.

## Candidat — Les Ponts Mouillés

La Grande Expédition v5 remplace La tirelire par Les Ponts Mouillés au début du
Marais Glouglou, au moment où un nouveau camp attend l'enfant. Les trois voies
restent dessinées. Les serpents arrivent par les deux traversées ouvertes et
leurs œufs y sont répartis. Le chemin des alliés tient compte de la crue. Le
pont du haut revient en préparation de la troisième vague. Le dessin utilise
le pont existant, visible sous l'eau, et de petites rides d'eau.

La carte annonce la réouverture avant le départ. Le plateau reprend
l'information dans sa ligne d'annonce et « Dangers » indique les voies
ouvertes. Le nom du défi reste en français et les consignes sont bilingues.
Les expéditions v1 à v4 relisent leur plan d'origine à partir de leur graine.

Sur 20 graines appariées et trois profils automatiques, les 120 combats de
la première étape du Marais se terminent en victoire. Pour le profil moyen,
le cristal perd en moyenne 3,6 points en v5 (0,5 en v4), avec un maximum de
36 points (9 en v4). La mesure compare les deux défis au même endroit, à
camp neuf et sans cadeaux. Elle ne mesure pas la compréhension des enfants.
Sur 240 expéditions complètes simulées, le profil moyen termine 6 parcours
mixtes sur 20 en v5 et 4 sur 20 en v4. Le profil apprenti atteint le
troisième tableau dans 6 parcours calmes sur 20 en v5 et 3 sur 20 en v4.

La recette navigateur couvre l'annonce et les commandes à 780 × 360,
812 × 375 et 1280 × 800. Elle joue les trois vagues et vérifie la réouverture
à 780 × 360 tactile. Le fichier de démarrage Android pèse 199 020 octets
sur un budget de 200 000. Le plateau ne charge que les textes du défi.

Sur le S24, laisser l'enfant lire la carte et préparer le camp. Observer s'il
repère le pont du haut et les deux passages ouverts, puis s'il adapte ses
renforts quand la troisième voie redevient praticable.

## Finition graphique — Les Ponts Mouillés

Le parent a validé le déroulement du défi sur le site après la publication de
`31e70430`. Il souhaite une finition des graphismes. Le courant s’élargit
autour des pierres et passe au-dessus du tablier. Le voile turquoise laisse
apparaître le relief du pont existant. Les remous suivent des courbes
irrégulières de différentes longueurs.

Les comparaisons en paysage tactile à 780 × 360 couvrent le pont fermé et sa
réouverture, avec Canvas et WebGL. Après réouverture, le plateau avant et
après cette retouche est identique au pixel près dans chaque moteur de
rendu. Le fichier de démarrage Android atteint 199 466 octets sur le budget
de 200 000. Les captures sont prises en navigateur.

## Candidat — Double Couronne

Le parent a confirmé le 3 décembre 2026 l’arrivée du jumeau de Madame Gloups
sur une autre voie à la fin de la dernière vague. Le candidat remplace La
tirelire du gardien du Marais Glouglou dans les nouvelles expéditions v6.
Les gardiens entrent ensemble par deux des trois voies. Ils occupent les
deux dernières places de la vague et se partagent les 90 pièces de la prime.
Chaque gardien a 55 % des PV de la gardienne v5. La victoire et le cadeau
suivent le dernier gardien et les dernières menaces. Le tirage de ce terrain
et de ce combat reprend la même graine, les versions v1 à v5 gardent leur
plan, et le roi final garde sa cour.

La carte et Dangers présentent le duo. Les figurines en pâte à modeler
gardent leur silhouette. Les repères ronds et carrés suivent les barres de
vie, et le compteur passe de deux à un après le premier KO. Les deux zones
de tir restent tracées. L’alerte indique le tir qui partira en premier.

Quarante graines par profil ont été jouées depuis le départ par le chemin
tranquille. Le même camp arrivé au gardien a servi au combat v5 puis v6.

| Profil   | Camps arrivés | Victoires v5 | Victoires v6 |
| -------- | ------------: | -----------: | -----------: |
| Expert   |            40 |           40 |           40 |
| Moyen    |            33 |           32 |           33 |
| Apprenti |             9 |            7 |            7 |

Les 82 rejouages v6 ont donné le même résultat. Les deux gardiens sont
entrés par deux voies dans tous ces combats. Le profil apprenti a gagné
deux combats qu’il perdait en v5 et en a perdu deux qu’il gagnait. Le faible
nombre de camps apprentis arrivés limite la portée de la mesure.

Le conseil retient ce réglage pour le candidat. Sur un S24, vérifier que
l’enfant annonce deux gardiens depuis la carte, repère les deux arrivées et
comprend qu’il lui reste un gardien après le premier KO.

Les 1 130 tests de `npm run verify` passent. La recette ciblée couvre les
écrans à 780 × 360, 812 × 375 et 1280 × 800, le français et l’anglais,
les indices de Dangers, le premier KO et le passage unique à l’étape suivante.
Les captures proviennent du navigateur avec des marges Android simulées.
La recette physique avec les enfants reste à jouer.

Le paquet de démarrage charge le rendu Phaser en parallèle de l’interface.
Les règles sont toujours dans leur paquet et la fenêtre de secours reste
disponible au premier chargement. Le budget de 200 000 octets par fichier
JavaScript hors Phaser reste utilisé pour les distributions.

## Candidat — Serpents Vitaminés

Le parent a confirmé le 3 décembre 2026 le principe et le Chemin Tranquille
de la troisième étape de la Vallée des Sifflements. Dans les nouvelles
expéditions v7, Serpents Vitaminés prend la place de Rafales de serpents.
Le moteur applique 18 % de vitesse et 10 % de points de vie en plus par
rapport aux serpents ordinaires, y compris ceux qui sortent des œufs.
Le même tirage fixe le terrain, l’assaut, les nids et le combat. Les
versions v1 à v6 relisent leur plan et le Chemin des Braves garde son tirage.

Les deux chemins restent visibles côte à côte. Le défi est nommé sur la
carte et sur le plateau. Dangers explique l’effet dans les deux langues.
Les figurines et le décor existants gardent leur matière et leur silhouette.

Quarante graines par profil ont été jouées jusqu’à l’embranchement. Chacun
des 120 camps a joué les trois variantes. Les 360 combats se terminent en
victoire. Le cristal reste à 100 % sur les deux chemins tranquilles.

| Profil   | Alliés perdus avec les Rafales v6 | Alliés perdus avec Vitaminés v7 | Alliés perdus côté Braves |
| -------- | --------------------------------: | ------------------------------: | ------------------------: |
| Expert   |                              1,20 |                            1,98 |                      9,85 |
| Moyen    |                              2,35 |                            3,88 |                     14,35 |
| Apprenti |                              2,48 |                            3,45 |                     14,30 |

Les 120 reprises v7 reproduisent l’empreinte finale. Les 120 reprises v6
reproduisent celle du candidat Double Couronne. Les plans v1 à v6 restent
identiques sur les 40 graines. Le conseil retient le réglage du candidat.
La recette familiale permettra d’observer si l’enfant repère le changement
de rythme et adapte le placement de ses renforts.

Les 1 132 tests de `npm run verify` passent. La recette ciblée du site
construit vérifie les deux cartes, la consigne et Dangers à 780 × 360,
812 × 375 et 1280 × 800, ainsi qu’une reprise v6. En petit paysage, le
bouton reste à côté de son défi et le pied de panneau est visible. Le
build Android respecte le budget de démarrage. Le S24 physique reste à
essayer en famille.

## Qualification Android — Double Couronne et Serpents Vitaminés

Les APK debug des commits `5dc65981` et `e88684b2` contiennent exactement
les fichiers WebView joués en Chromium hors ligne. La première recette a
joué les trois vagues de Double Couronne avec un camp de test, vu le
décompte passer de deux à un et poursuivi vers un seul cadeau. La seconde
a ouvert Serpents Vitaminés dans une nouvelle v7 et joué sa première vague.
Lors du passage du paquet v6 au paquet v7 à la même origine, le profil actif,
le profil voisin et le camp préparé au toucher étaient conservés. Une
expédition v6 a retrouvé les Rafales à l’embranchement. Aucune erreur
JavaScript, ressource manquante ou requête externe pendant ces recettes.

Le contrôle de compilation parcourt les imports statiques de cinq modules
chargés pour le démarrage Android. Il vérifie le bootstrap, le profil,
BattleScene, le dictionnaire anglais et le maintien de l’écran éveillé. Le
bouton Retour Android et le partage de secours gardent leur chargement
différé. Les tests ciblés vérifient aussi le cas d’une dépendance transitive
et celui d’un module présent mais absent des imports de la page. Sur une
copie du vrai paquet v7, le contrôle refuse un import statique de Capacitor
ajouté à BattleScene puis au profil. Les deux paquets originaux passent.

En reprise de l’audit, le budget reste à 200 000 octets par fichier
JavaScript hors Phaser. Dans le candidat v7, le bootstrap mesure
103 228 octets et le plus gros fichier de règles 149 755 octets.
L’accueil attend encore le rendu. La qualification native et la
comparaison des temps sur S24 restent à jouer avec les APK de test.

## Audit du démarrage Android

L’audit de la PR 176 relevait une marge de 534 octets sous le plafond de
200 000 octets. Sur `733319c1`, le plus gros JavaScript hors Phaser est déjà
à 149 755 octets. Le découpage précédent a regagné la marge, tandis que le
navigateur devait encore charger Phaser pour afficher l’accueil.

Le lot charge le rendu et crée le plateau au premier combat. L’accueil
peut afficher le profil, reprendre un camp et ouvrir ses menus sans
attendre le moteur graphique. Une seule scène sert aux combats successifs.
Le voyant de chargement protège le lancement de la vague, et la pause
laisse revenir à l’accueil même pendant l’attente. La fenêtre de secours
au démarrage reste dans le premier script. Si seul le rendu manque,
l’accueil répond encore et la tentative d’ouverture du plateau utilise
la fenêtre de relance déjà présente.

La préparation des missions, le carnet des caprices et les opérations
de fichier familial se chargent sur leur premier clic. La lecture des
profils, la récupération des camps et la protection des sauvegardes restent
disponibles dès l’accueil. Un test hors ligne vérifie les premiers clics.
Une autre recette garde l’option parentale de désactivation sur l’accueil
du build publicitaire de test. Elle utilise exclusivement un script fictif
servi par le test.

Sur la base `733319c1`, Terser 5.51.4 avec deux passes sûres gagne 21 333
octets après gzip sur la somme des JavaScript. Ce gain concerne surtout
Phaser. Le JavaScript brut demandé dès l’accueil français grossit de 1 404
octets, et la compilation Android passe de 15 à 37 secondes dans un essai
par configuration. Le projet garde esbuild.

La comparaison en Chromium hors ligne mesure cinq paires par langue entre
`733319c1` et le premier paquet qui diffère le rendu. Le navigateur reçoit
1 562 460 octets de JavaScript en moins avant l’accueil dans les deux langues.
Au premier plateau, le volume cumulé est proche de la référence.

| Médiane dans Chromium             | Français, avant → après | Anglais, avant → après |
| --------------------------------- | ----------------------- | ---------------------- |
| JavaScript reçu avant l’accueil   | 1 864 557 → 302 097 o   | 1 968 669 → 406 209 o  |
| Navigation → accueil utilisable   | 2 665 → 622 ms          | 1 486 → 926 ms         |
| Clic → premier plateau utilisable | 9 395 → 12 417 ms       | 9 504 → 10 205 ms      |

Ces chronos proviennent d’un navigateur cloud chargé. Un parcours
supplémentaire a dépassé la limite de vingt secondes. Le volume reçu
avant le premier clic est reproductible. Le lot retient le chargement
au clic, ce qui permet de parcourir les menus sans initialiser Phaser.

Sur les fichiers embarqués dans l’APK final `180b25ae`, trois essais
appariés par langue en Canvas hors ligne ont lancé la première vague.
Avant l’accueil, le JavaScript reçu passe de 1 864 557 à 299 464 octets
en français et de 1 968 669 à 403 576 en anglais. En français, la médiane
jusqu’à l’accueil passe de 396 à 158 ms et celle du clic au plateau de
523 à 706 ms. Du chargement de la page jusqu’au plateau avec clic immédiat,
la médiane passe de 1 146 à 861 ms.

Les comparaisons à la graine 4242 en 780 × 360 ont gardé le même cadrage.
Le plateau des Ponts Mouillés est identique pixel par pixel en Canvas
et WebGL. Avec Les carapaces, les captures complètes sont identiques dans
les deux rendus dès que la garde du bouton Encourager est levée.

Les réglages alimentent déjà la langue, les boutons audio et les préférences
de rendu. Ce lot garde leur initialisation ciblée, ainsi que les chargeurs
dont les écrans ont des comportements différents en cas de perte de réseau.
Le rendu différé emporte ses décors, dont les Ponts Mouillés, avec lui. Le
plafond par fichier, les valeurs de jeu, les codes de départ et les formats
de sauvegarde restent les mêmes.

`npm run verify` passe 1 141 tests. Les recettes du site, de l’APK hors
ligne (18 contrôles), du HTML autonome, du secours, de la reprise du
build 63, de la fermeture forcée et des onglets concurrents passent.
La recette bilingue compte 529 contrôles sans erreur. Aventure sans fin,
Grande Expédition et Classic Snake ont été joués. Le test de cadence a
dépassé son seuil sous charge concurrente. Rejoué seul, il passe, y compris
la restauration WebGL du terrain, du refuge et de l’antre.

### Retour de la recette sur Galaxy S24

Le 3 décembre 2026, le parent confirme que tout est OK pour la recette du
candidat `180b25ae` sur son Galaxy S24. Ce retour valide les essais de
l’APK de test `0.41.0-test`, code 66. Les valeurs des deux chronos sur
téléphone n’ont pas été communiquées. Les chiffres ci-dessus proviennent
des mesures Chromium.
