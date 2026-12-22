# Plan du 16 au 22 décembre 2026 (archive)

Copie complète du plan avant sa condensation, le 22 décembre 2026. Les mentions « non publiée »
datent de l’écriture de chaque lot. L’état à jour est dans [le plan actuel](../PLAN-ACTUEL.md).

Ce document fait foi pour l’état des livraisons et l’ordre des prochains lots.
La vision du jeu est dans [GAME_DESIGN.md](../../GAME_DESIGN.md). Les procédures et les
preuves se retrouvent depuis [l’index documentaire](../README.md).

## Où en sont les versions

| Cible                    | Dernière preuve                                                                                                                                                                                                                                                              | Point ouvert                                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Code de référence        | **0.43.0 / build 69**, étiquette `v0.43.0` sur `b7ca3d7c` (PR #232). [CI du commit](https://github.com/zyclope0/snakeattak/actions/runs/50624662059)                                                                                                                         | Le candidat Android suivant est la **0.43.1 / build 70**.                                               |
| Site public              | **0.42.0**, commit `24e7e052` (PR #234), avec le nouveau nom, Noël, les trois niveaux, le serpent zombie et le parcours des testeurs en français et en anglais.                                                                                                              | [Version servie](https://snakeattacktd.com/build-info.json). Le lot Android 70 ne republie pas le site. |
| Dernier AAB Play attesté | **0.43.1 / build 70**, disponible en test fermé Alpha depuis le 20 décembre à 15 h 50, dans cinq pays (Console). Le build 69 l'a précédé à 14 h 43.                                                                                                                          | La 70 embarque Noël. Recette native 69 → 70 non consignée.                                              |
| APK de test du démarrage | **0.41.0-test / code 66**, source `180b25ae`. Le parent a confirmé la recette S24 du candidat le 3 décembre. L’application de test a son propre paquet. [Bilan du candidat](BILAN-0.41.0.md#audit-du-démarrage-android)                                                      | Qualification du prochain AAB de publication. Les temps natifs n’ont pas été communiqués.               |
| Dossier Store            | Application gratuite, hors ligne, sans publicité ni achat intégré. Fiches FR/EN/DE/IT en brouillon dans le dépôt. Captures FR/EN, bannières et icône refaites le 8 décembre depuis le jeu du candidat **0.41.1 / 67** (`b786b150`). [Dossier Play](../publication/README.md) | Textes et visuels FR/EN validés par le parent et publiés sur Google Play le 8 décembre.                 |

**Repérage sur téléphone (22 décembre, branche `lot/reperage-ecran-bas`).** Avec le
rhinocéros et le zombie, le volet « Dangers » d’une mission débordait sur téléphone en
paysage (recette `test:mobile-menus`, 568×320 et 780×360 avec les marges d’Android). En
mise en page compacte, deux cartes restent visibles et les autres passent sous « N autres
serpents » ; les portraits passent à 36 px ; le titre « Dans cette mission » reste pour
les lecteurs d’écran seulement. Preuves : `test:mobile-menus` (7 625 vérifications),
`test:threat-preparation`, `test:locale`, `test:missions`, `test:browser`.

**Annonce du serpent rhinocéros (22 décembre, branche `lot/serpent-rhinoceros-annonce`,
non publiée).** Branche d’intégration : la galerie (#239) réunie au jeu (#243). La fiche
du rhinocéros vient maintenant du bestiaire du jeu (« Première rencontre : vague 8 »)
et perd la pastille « En préparation ». Les Nouveautés l’annoncent au 22 décembre, avec
la parade (le frapper pendant qu’il s’enroule), les modes où il vient avec le zombie,
et le fait qu’il n’est pas encore dans l’application Android. Aucune règle ne change.

**Rhinocéros et zombie dans les missions, les défis et l’Expédition (22 décembre, branche
`lot/serpent-rhinoceros-modes`, non publiée).** Quatrième lot du serpent rhinocéros. Le
parent a retenu la recommandation : dans chaque nouveau départ de mission et des 36 défis,
le zombie entre dans l’avant-dernière vague et le rhinocéros dans la dernière, à la place
d’un serpent simple, à défaut d’un vif puis d’une carapace (`newcomers`, `src/missions.ts`) ;
le zombie y suit la révision 11. L’Expédition version 9 amène le rhinocéros au premier
carrefour de chaque tableau, le zombie au deuxième et les deux au troisième. Nouveaux codes
de mission en règle H, camps de version 24 ; les départs, codes et camps plus anciens gardent
leurs vagues, et aucune ancienne empreinte ne bouge. Mesures sur le vrai moteur, mêmes
départs, profils expert, moyen et petit : 6 898 victoires sur 9 072 parties de missions et
de défis sans les nouveaux serpents, 6 629 avec (4 834 → 4 467 à trois étoiles, 5,6 → 6,5
alliés perdus par partie) ; le rhinocéros seul ne change presque rien (6 889), le zombie fait
l’essentiel de la hausse, surtout dans Serpents costauds et trois « La grande charge ». En
Expédition, 34 arrivées sur 108 avant, 33 après. Les bancs rejouent à l’identique ces
chiffres avec le code livré (`MISSION_NEWCOMERS`, `VERSION=9`). Preuves :
`tests/mission-newcomers.test.ts`, empreintes « rhinocéros et zombie », `npm run verify`,
`test:browser`, mesures locales dans `artifacts/rhino-missions/`. Aucun enfant n’a encore joué
ces modes avec les deux serpents.

**Révision 12 : le serpent rhinocéros dans les vagues (22 décembre, branche
`lot/serpent-rhinoceros-mesures`, non publiée).** Troisième lot du serpent rhinocéros, en
aventure classique et dans le sans-fin. Le parent a choisi la fréquence : un rhinocéros par
vague dès la vague 8, deux aux vagues 11 et 12 (`RHINO_PLACES`, `src/waves.ts`). Il prend
la place d’un serpent simple ou d’un vif, et celle d’un serpent à ressort dans les vagues
10 à 12, où les zombies occupent les places simples. Nouveaux départs en révision 12 (code
AVENTURE-G, sauvegarde de version 23) et sans-fin en version 7 ; les parties, codes et
sauvegardes plus anciens gardent leurs règles, et toutes les anciennes empreintes sont
inchangées. Mesures sur le vrai moteur, mêmes parties rejouées, cinq profils automatiques
(4 200 parties au total sur les placements essayés) : avec la formule retenue, les
victoires passent de 55 à 52 sur 120 en classique Facile, de 19 à 18 en Normal et de 13 à 8
en Difficile ; en sans-fin, de 41 à 36, 12 à 12 et 6 à 8 sur 80. Le parent juge que les
profils automatiques surestiment la difficulté et accepte cette hausse. Les missions, les
36 Caprices et l’Expédition viennent dans le lot suivant. Preuves :
`tests/balance-revision-12.test.ts`, `npm run verify`, `test:browser`, `test:locale`, mesures
locales dans `artifacts/rhino-mesures/`.

**Serpent rhinocéros dans le moteur (21 décembre, branche `lot/serpent-rhinoceros-moteur`,
non publiée).** Deuxième des trois lots du serpent imaginé par le créateur (« On peut pas
l’arrêter. »). Le moteur connaît maintenant ce serpent (`src/engine/rhino.ts`), avec les règles
choisies en famille. Il a la vie d’un serpent simple et marche à la moitié de son pas. Il a
une seule charge. Il vise l’allié le mieux entouré à 180 de trajet au plus, sur sa voie ou la
voisine, et une palissade seule ne le déclenche pas. Il s’enroule une seconde en restant
vulnérable, puis il fonce cinq fois plus vite, invincible et insensible au miel. Il traverse
les palissades sans les abîmer. Son ovale de 140 × 56 frappe chaque allié une fois, 105
dégâts avant protections. Il s’arrête 40 plus loin, jamais à moins de 60 du cristal. Il
n’apparaît dans aucune vague : aucune règle de partie, aucun code ni aucune sauvegarde ne
change, et les empreintes rejouées sont identiques. Les planches de Magnific sont dans
`src/assets/illustrated/`. Preuves : `tests/rhino.test.ts`, `npm run verify`,
`test:browser`, `test:locale`, captures de la scène `?scenario=rhino` à 780×360, 812×375
et 1280×800 dans `artifacts/serpent-rhinoceros-moteur/`. Le lot 3 mesurera les placements
avant toute décision.

**Galerie des personnages et serpent rhinocéros annoncé (21 décembre, branche
`lot/galerie-personnages`, non publiée).** Le créateur a imaginé le serpent rhinocéros
(« On peut pas l’arrêter. »). Premier des trois lots : la page « Les personnages »
devient une galerie, avec 21 serpents et 22 alliés et une fiche par personnage en
français et en anglais. Chaque fiche a son portrait en pâte à modeler et trois scènes
(le danger, ce qu’il faut guetter, la parade, ou pour un allié son rôle et son
placement). Le rhinocéros a sa fiche, marquée « En préparation », avec le dessin
recadré du créateur que le parent a autorisé le 21 décembre. Les Nouveautés
l’annoncent en tête, sans date. Aucune règle de jeu ne change dans ce lot. Preuves :
`npm run verify`, `npm run test:discovery` (galerie → fiche → retour sans JavaScript
à 390×844, 780×360 et 1280×800, plus le clavier), axe sans violation sur les nouvelles
pages, captures dans `artifacts/galerie-personnages/`. À suivre : le serpent rhinocéros dans le moteur (lot 2,
sans placement en vague), puis les mesures d’équilibrage et une recommandation (lot 3).
Rien n’est publié sans accord.

**Le jeu s’appelle Snake Attack TD (20 décembre).** Le parent a renommé le jeu, en français
aussi. Le titre de l’écran, le logo d’accueil (le logo anglais sert aux deux langues), les
pages du site, la politique de confidentialité et le nom du lanceur Android
disent « Snake Attack TD ». Les clés de sauvegarde, le nom des fichiers familiaux et
l’identifiant `com.conqueteserpents.famille` ne changent pas. Site publié et contrôlé en
ligne le 20 décembre (commit `173a5413`, image de partage régénérée par la PR #231).

**Android 0.43.0 / build 69 (20 décembre).** Le lanceur et le jeu ont le nouveau nom. Les trois
niveaux et le serpent zombie sont inclus. La fiche Play française porte le nouveau titre depuis le 20 décembre (voir plus bas).
L’AAB signé depuis `v0.43.0` a pour SHA-256
`753519271eaee05eb5406baf8f4d4b2f382ac56da819b232c9938547894aca91`.
Sur Pixel 5 virtuel sous Android 15, la mise à jour des APK signés 68 → 69 conserve le camp.
Le thème de Noël, introduit le 13 décembre sur le site, était exclu du paquet Android.

**Candidat Android 0.43.1 / build 70 (20 décembre).** Le parent souhaite le même thème sur
Android et sur le site. Au lancement, l’[horloge locale](../../src/ui/christmas.ts) active les
bonnets de King Snake du 1er décembre au 6 janvier inclus. Les trois [illustrations de Noël](../../public/assets/illustrated/PROVENANCE-NOEL-2026-12-13.md)
sont embarquées pour jouer hors ligne. La neige est réservée à l’accueil et s’arrête avec
les effets légers ou la réduction des animations. Aucune règle de jeu ne change.

La construction vérifie la présence des trois images. Les tests de dates et les recettes
`test:android-web` et `test:mission-journey` couvrent le changement de saison.
La [recette native](../ANDROID.md#recette-native-avant-envoi) sur les APK signés 69 → 70
reste à consigner après la signature. Aucun essai du 70 sur téléphone physique ni aucune
observation d’enfant à ce stade. Le parent autorise uniquement le test fermé Alpha.

**Fiche Play renommée (20 décembre).** Le titre et la description française disent
« Snake Attack TD » ; Google a publié ces deux changements le jour même. Les bannières et les
captures FR/EN ont été refaites depuis `main` (PR #236) avec une date figée hors de Noël,
puis envoyées à l’examen de Google le 20 décembre. L’accueil anglais n’avait pas changé et
garde son fichier du build 67. Le parent a choisi de déclarer l’icône, les bannières et les
captures comme créées avec l’IA (illustrations Magnific). La Console indique ce jour
**3 testeurs sur 12**.

**Parcours des testeurs Android (16 décembre).** Le grand bouton de la page « Tester » menait au
jeu Web, et l’inscription se trouvait presque deux écrans plus bas sur téléphone. Il mène
maintenant aux deux étapes, placées en premier, avec la consigne de se connecter à Google. La
Console indique ce jour **1 testeur sur 12** et le **build 68 disponible en Alpha depuis le
12 décembre**. L’inscription complète reste à essayer par une personne extérieure. Une relecture critique a
ensuite précisé les textes (Chrome, choix du compte, groupe public, aide par courriel) et mis les
deux étapes l’une sous l’autre ; c’est en ligne depuis le 17 décembre.

**Inscription Android en français et en anglais (20 décembre).** La première étape ouvre
la fiche « À propos » du groupe dans un autre onglet. Les conversations privées affichaient un
refus, même pour un membre. La page explique le compte Play à choisir, le retour après connexion
et le passage du groupe au test, puis à l’installation. Elle précise les pays et la version Android
avant les liens. La recette `test:discovery` couvre les deux langues et six formats sans JavaScript.
Un compte déjà inscrit a atteint la fiche installable. La première adhésion d’un tiers et
l’installation sur téléphone physique restent à observer. Aucun essai avec un enfant.

**Dépannage du test Android (20 décembre).** Les deux guides rappellent temporairement
l’ancien nom du jeu et les 14 jours avant le premier bouton. Une aide repliée propose le
même groupe dans l’onglet courant et explique comment rester sur le compte choisi. La
seconde étape distingue adhésion au groupe, inscription au test et téléchargement.
`test:discovery` vérifie le clavier, les cibles tactiles et les liens sans JavaScript.
La simulation d’un navigateur qui interdit les nouveaux onglets se fait sur une copie locale.
Le contrôle réel concerne deux comptes déjà membres. L’inscription d’une personne extérieure,
l’installation sur téléphone physique et les essais avec des enfants restent sans observation.

Un APK de test validé donne une preuve pour ce candidat. Les lignes Web, APK de test et
Play identifient chacune le commit et le canal auxquels leur recette s’applique.

## Ce qui est jouable dans le code de référence

| Périmètre                     | Fonctionnalités disponibles                                                                                                                                                                                                                                                      | Référence                                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Six missions**              | Nouveau détachement et budget par mission, trois voies interconnectées, 18 configurations de départ possibles. Au Refuge, les attaques commencent au centre, s’ouvrent à une deuxième voie, puis aux trois.                                                                      | [Missions](../../src/missions.ts) · [Tutoriel](../../src/tutorial.ts)                                           |
| **Caprices**                  | Trois caprices et trois variantes du défi du créateur par mission. Déblocage par étoiles, annonce du fils, choix de copains quand le défi le demande et autocollants au carnet. Les cinq ajustements d’équilibrage sont versionnés.                                              | [Catalogue et mesures](../CAPRICES.md) · [Progression](../../src/capriceProgress.ts)                            |
| **Aventure classique**        | Douze vagues, renforts et cadeaux, King Snake à trois têtes et sa garde. Serpent ninja, sauterelle, œufs supplémentaires selon la vague et Spinosaure sont intégrés. Sur `main`, les nouveaux départs utilisent la révision 9 : les alliés marchent droit et s’aident aux ponts. | [Révisions du moteur](../../src/balanceRevision.ts) · [Bilan 0.41.0](BILAN-0.41.0.md)                           |
| **Grande Expédition**         | Trois tableaux avec embranchements, haltes, cadeaux et reprise d’étape. Les nouveaux départs utilisent la v8, avec Les Ponts Mouillés, Double Couronne et Serpents Vitaminés. Les anciennes expéditions suivent leur propre plan.                                                | [Tables v1 à v8](../../src/expeditionTuning.ts) · [Historique des lots](BILAN-0.41.0.md)                        |
| **Aventure sans fin**         | Accessible après la victoire classique. Jouer au-delà du premier roi, choisir des cadeaux durables et conserver son record. Nouveaux départs en v4 et reprise des v1 à v3. Premier roi, choix du cadeau et reprise v3 validés par le parent sur un APK de test.                  | [Versions](../../src/endless.ts) · [Recette S24](BILAN-0.41.0.md#retour-s24--premier-roi-de-laventure-sans-fin) |
| **Classic Snake**             | Combat distinct débloqué en trouvant douze pommes en partie. Les pommes et le déblocage appartiennent au joueur local.                                                                                                                                                           | [Bilan de livraison](lots-2026-11/BILAN-BOSS-CACHE-LOT-3-2026-11-26.md) · [Règles](../../src/hiddenBoss.ts)     |
| **Interface et illustration** | Accueil compact, favoris et catalogue, index des serpents, bouton Dangers, puces de voie, guides, pause unique, retours de pose et carapaces retravaillées. Français et anglais, avec les noms et annonces protégés du fils en français.                                         | [Retours S24](BILAN-RETOURS-S24-0.41.0.md) · [Direction artistique](../../GAME_DESIGN.md#direction-artistique)  |
| **Joueurs et sauvegardes**    | Quatre joueurs locaux au plus, chacun avec sa progression et ses carnets. Reprise depuis le dernier camp préparé, fichier familial du joueur actif, aperçu et copie de secours avant remplacement. Protection des onglets qui jouent le même profil.                             | [Architecture](../ARCHITECTURE.md) · [Preuves](BILAN-0.41.0.md)                                                 |
| **Compatibilité Voyage**      | La Grande Expédition remplace l’ancien Voyage pour les nouveaux départs. Un voyage ancien déjà commencé et admissible à la reprise reste terminable. Les anciens codes de départ pris en charge gardent leurs règles. Les anciens codes `VOYAGE-…` ont été retirés.              | [Porte de reprise](../../src/ui/voyageDoor.ts) · [Ancien Voyage](../VOYAGE.md)                                  |
| **Site et application**       | Le site sert les pages publiques FR/EN et le soutien PayPal dans l’espace parents. L’encart AdSense est préparé et désactivé. Le paquet Android contient le jeu local et la confidentialité hors ligne.                                                                          | [Guide du site](../SITE.md) · [Guide Android](../ANDROID.md)                                                    |

## Ordre des prochains lots

**Serpent zombie (publié le 18 décembre, PR #220).** Révision 10 et sans-fin v5 :
un allié mordu par le serpent zombie peut se relever en serpent de sa classe. Règle validée par
le parent, mesurée sur le vrai moteur, neuf serpents adaptés sans dépense
([bilan](../equilibrage/BILAN-REVISION-10.md)). Figurine dessinée le 17 décembre (306 crédits). Fusion et publication accordées
par le parent. Restent la séance du fils et un AAB Android, avec la prochaine version groupée.

**Trois niveaux (publiés le 18 décembre, PR #222 à #224).** Facile (le jeu actuel), Normal et
Difficile dans l’aventure classique et le sans-fin : seuls les serpents deviennent plus
solides. Mesurés ([bilan](../equilibrage/BILAN-NIVEAUX.md)) et valeurs validées par le parent le 18 décembre.
Les PR #223 et #224 font tenir la page classique sur téléphone, barres d’Android comprises.
Reste la séance du fils ; l’AAB attend la prochaine version groupée.

**Zombie, révision 11 (publiée le 18 décembre, souhait du fils).** Tout allié mordu qui tombe se relève en
serpent, et le zombie a 2,5 fois la vie d’un serpent simple. Sans-fin version 6. Le parent a
accepté un jeu plus dur ; mesures et décisions dans la
[fiche](superpowers/specs/2026-12-18-zombie-11-design.md). Reste la séance du fils.

**Règle de livraison (13 décembre).** Le site et l’application ne sont publiés que pour une
mise à jour importante, depuis une même étiquette Git. Le détail des tâches, leur responsable
et leur critère de fin sont dans [le backlog](../BACKLOG.md) ; cette section garde l’ordre et les
preuves.

Le démarrage à la demande est intégré par #180. L’accueil se passe de Phaser et le
plateau se charge au premier combat. Le candidat a été validé sur S24 et le
[bilan](BILAN-0.41.0.md#audit-du-démarrage-android) conserve les mesures Chromium,
le coût du premier clic et la recette de secours.

0. **Qualifier la 0.43.1 / build 70 pour l’Alpha.** Contrôler la conservation de la
   progression depuis le 69 et l’affichage de Noël hors ligne. Vérifier la signature historique
   et archiver les empreintes du paquet transmis. Garder les preuves de qualification sur
   émulateur et sur appareil physique séparées.

   **Historique du build 68.** La version `v0.42.0` (`66fce0df`, étiquette Android
   `android/v0.42.0-build68`) a été construite le 11 décembre puis diffusée sur Alpha le
   12 décembre. Elle contient la révision 9 des déplacements d’alliés. SHA-256 de l’AAB
   `d95d3c7085916fe3d7fb0fda44ec3c93aa257573422040c364c9ad16b1a6ce91`, APK
   `36155279d447b060e9f7c8ec1722c03f53bd5709bea721a8d3e409d2b59d69ec`, mapping
   `1777a11bc1ae9bc795ded938b27957bfc64e295b35aa0c7ae7e28fff6cd9ba69`.
   Le résultat d’une mise à jour 67 → 68 sur appareil physique reste à documenter.

1. **Consigner la qualification Play.** Le parent la déclare faite le 8 décembre : build 67, piste Alpha, Galaxy S24, aucun défaut. Restent l’empreinte de l’AAB et la mesure du trafic. **Terminé quand** le verdict écrit ici indique code de version, source, piste, appareil, résultat et réserves, et que les champs `review` de [la checklist](../publication/configuration.json) suivent ces preuves. [Recette native](../ANDROID.md#recette-native-avant-envoi)
2. **Faire valider la fiche Play.** Le parent a validé les textes FR/EN, les captures, leurs accroches, les bannières et l’icône le 8 décembre. Google a publié la fiche le même jour. Restent la réponse de Google au nouveau questionnaire de classification (PEGI 3 annoncé ; la note ESRB bloque toujours la tranche 6–8) et les testeurs Alpha : 1 inscrit sur 12. [Relevé du 8 décembre](../publication/PLAY-CONSOLE.md#relevé-de-la-console-8-décembre-2026) Les textes DE/IT sont des brouillons. **Terminé quand** le contrôle de préparation passe et que le parent a validé les déclarations et les visuels dans la Console. [Procédure Play](../publication/PLAY-CONSOLE.md)
3. **Observer les enfants sur une courte séance.** Priorité au Refuge et au premier caprice, puis à la compréhension du pont fermé, du deuxième gardien et des serpents vitaminés. Sur le sans-fin, relever les vagues qui menacent réellement le cristal après le premier roi. **Terminé quand** chaque gêne observée est rattachée à une version et à une manipulation. Reprendre alors les défauts d’interface, de lisibilité et de matière qui gênent réellement sur téléphone.
4. **Cadrer Réveil Difficile avec le créateur.** C’est le prochain défi proposé de la Grande Expédition. Définir l’étape, la règle sur les alliés déjà blessés, l’effet sur les nouveaux renforts et le comportement au réessai. Comparer au défi existant avec le simulateur, puis faire valider la règle et les valeurs avant de coder une nouvelle version. **Terminé quand** le créateur reconnaît son idée, les consignes sont compréhensibles et les départs v1 à v8 gardent leurs règles. [Proposition d’origine](../VOYAGE-LONG-PROPOSITION.md#les-noms-choisis-par-claude-le-20-novembre-provisoires)
5. **Entretenir la performance à partir de mesures.** Sur `2f20f108`, le build Android mesure 103 228 octets pour le bootstrap et 149 755 pour le plus gros fichier JS hors Phaser. La faible marge de 534 octets citée dans l’audit de #176 est historique. La mesure du démarrage distingue le poids avant l’accueil et la latence du premier plateau. La PR #180 a gardé esbuild après comparaison avec Terser. Rejouer les mesures de démarrage, WebKit et les traces à graine fixe si un écart le justifie. [Audit du démarrage et résultats](BILAN-0.41.0.md#audit-du-démarrage-android)

**Depuis le build 68.** Ces changements figurent dans l’étiquette `v0.42.0` et sur Alpha.

- Une vague perdue de l’Aventure classique ou sans fin se réessaie depuis l’écran de défaite
  (décision du parent pour le sans-fin ; le retour à la vague 1 reste proposé).
- La première Aventure classique lancée après une mission ne demande plus de remplacer un camp
  absent, et une aventure gagnée n’est plus proposée à la reprise. Recette : `npm run test:journey`.
- Sur téléphone, « Ton aventure, à garder » tient sans défiler.
- Déplacements des alliés (révision 9) : ils marchent droit et viennent aider celui qui retient un
  serpent sur un pont ; les serpents des nouvelles parties ont 10 ou 20 % de vie en plus. Simulé,
  pas encore joué par un enfant. [Règles, mesures et limites](../equilibrage/BILAN-DEPLACEMENTS.md)
- Habillage bois et papier des Favoris, Missions, Parents et Réglages (PR #193 à #197).
- Combat et ergonomie (PR #199 à #204) : dock à la hauteur du plateau, en-tête sur une barre,
  huit défauts d’alignement corrigés, décisions du parent du 11 décembre.

Ces écrans ont été vus en captures à 780×360, 812×375, 1280×800 et 1920×1080, pas encore sur
un vrai téléphone.

Observation rapportée par le parent : le fils a joué une heure sur le site, sans défaut ni
nouveauté remarquée. Seul l’affichage partiel de boutons sur tablette l’a gêné, dans le « menu
d’accueil » selon ses mots. La capture montrée ensuite était l’en-tête de combat, refait par
#201 ; le menu d’accueil n’a pas été changé pour ce retour. Le défaut reste à revérifier sur
tablette ([backlog 1.2](../BACKLOG.md)). La version exacte jouée
n’a pas été consignée.

`npm audit` signale encore `tar` 7, utilisé par l’outil de ligne de commande de Capacitor et
absent du jeu livré. Aucune version 7 corrigée n’existe ; à revoir quand Capacitor passera à `tar` 8.

### Suivi indépendant du jeu

- **Communication.** Le premier Short français est public. Le Short anglais est en brouillon et le master de Noël V2 attend une écoute sur téléphone. Le relevé YouTube à 72 h guide la prochaine publication. [Plan, médias et mesure](../publication/COMMUNICATION.md)
- **AdSense sur le Web.** Le traitement du refus « contenu à faible valeur informative » est publié. Le parent conduit le réexamen. Une éventuelle diffusion exige son accord, l’approbation Google et la recette de l’encart grand écran avec le traitement enfant, les réglages de consentement et les textes approuvés. [Décision sur la publicité Web](../publication/PUBLICITE-WEB-PROPOSITION.md)
- **Fréquentation du site.** Les statistiques Infomaniak constituent l’option légère évoquée. L’ajout d’une balise GA4 reste une possibilité à valider séparément, avec son périmètre et sa confidentialité. [Guide du site](../SITE.md)

## Idées en attente de décision

| Idée                                                       | Arbitrage actuel                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rythme du sans-fin après le premier roi**                | Observer avant de retoucher. L’objectif du parent sur les vagues 7 à 12 du deuxième tour demande une preuve en partie. Les tanks restent soumis à un accord explicite avant toute modification. [Décision du parent](../DECISIONS-2026-11-24.md#le-27-novembre--aventure-sans-fin)                                   |
| **Les Ensorcelés, La Grande Frousse et nouveaux pouvoirs** | Propositions à instruire une par une après Réveil Difficile. Chaque règle, son annonce et sa mesure doivent passer par le créateur et le parent. [Propositions](../VOYAGE-LONG-PROPOSITION.md)                                                                                                                       |
| **Autres dinosaures et rôles complémentaires**             | Réserve d’idées du créateur. Le Spinosaure existe. Le jeu pierre-feuille-ciseaux attend un choix sur les nouvelles espèces et leur place. [Décision sur le Spinosaure](../equilibrage/BILAN-REVISION-7.md)                                                                                                           |
| **Quatrième voie et nouvelle campagne**                    | Projets reportés ou hors périmètre des lots actuels. Les garder en référence, sans les reconduire comme travaux promis. Les niveaux de difficulté et l’appel anticipé sont décidés le 13 décembre ([backlog 7](../BACKLOG.md#7-nouveautés-décidées-le-13-décembre)). [Audit de novembre](passation/AUDIT-2026-11.md) |
| **Autres langues du jeu**                                  | Français et anglais livrés. Toute traduction supplémentaire dépend d’un choix de langues et d’une recette des textes et du paysage.                                                                                                                                                                                  |
| **Achats, publicité Android, serveur et profils en ligne** | Hors du modèle actuel. L’ancien lot de monétisation Android est historique depuis le choix du jeu gratuit dans l’application. [Décision de monétisation](../publication/MONETISATION.md)                                                                                                                             |

## Maintenir ce plan

Mettre à jour les preuves de la cible effectivement livrée, puis déplacer le travail terminé
dans l’état du jeu ou le citer depuis son bilan. Garder les valeurs, les chronos détaillés
et les recettes dans leurs documents de référence. Les décisions datées et l’ancien plan
se retrouvent dans [l’historique documentaire](README.md).
