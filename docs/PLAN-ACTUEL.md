# Plan actuel — 17 décembre 2026

Ce document fait foi pour l’état des livraisons et l’ordre des prochains lots.
La vision du jeu est dans [GAME_DESIGN.md](../GAME_DESIGN.md). Les procédures et les
preuves se retrouvent depuis [l’index documentaire](README.md).

## Où en sont les versions

| Cible                    | Dernière preuve                                                                                                                                                                                                                                                                                                                                                                                           | Point ouvert                                                                                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code de référence        | **0.42.0 / build 68 figée** : étiquette `v0.42.0` sur le commit `66fce0df` (PR #206 et #207). [CI de ce commit](https://github.com/zyclope0/snakeattak/actions/runs/48768057553)                                                                                                                                                                                                                          | La mise en ligne se vérifie par le commit servi sur le domaine public.                                                                                                                 |
| Site public              | **0.42.0 + thème de Noël + trois niveaux + serpent zombie révision 11**, commit `841c97dd` (PR #226, nouveautés et accueil du site PR #228), publié et contrôlé en ligne le 18 décembre. Révision 11 de l’aventure classique et sans-fin v6, niveaux Facile, Normal et Difficile ; le reste du jeu est celui de `v0.42.0`. [Publication](https://github.com/zyclope0/snakeattak/actions/runs/50395497453) | Le [SHA en production](https://snakeattacktd.com/build-info.json) indique la version actuellement servie. Le parent conduit le réexamen AdSense.                                       |
| Dernier AAB Play attesté | **0.41.0 / build 66**, construit depuis `87bee2d` sur la base jeu `9f39d9c`, signé puis déclaré publié par le parent le 29 novembre. [Preuves du build 66](ANDROID.md#build-66--livraison-play)                                                                                                                                                                                                           | Le **build 67** (0.41.1) est sur la piste Alpha depuis le 7 décembre, lu dans la Console. Le parent l’a essayé sur Galaxy S24 sans défaut. L’empreinte de l’AAB reste à consigner ici. |
| APK de test du démarrage | **0.41.0-test / code 66**, source `180b25ae`. Le parent a confirmé la recette S24 du candidat le 3 décembre. L’application de test a son propre paquet. [Bilan du candidat](BILAN-0.41.0.md#audit-du-démarrage-android)                                                                                                                                                                                   | Qualification du prochain AAB de publication. Les temps natifs n’ont pas été communiqués.                                                                                              |
| Dossier Store            | Application gratuite, hors ligne, sans publicité ni achat intégré. Fiches FR/EN/DE/IT en brouillon dans le dépôt. Captures FR/EN, bannières et icône refaites le 8 décembre depuis le jeu du candidat **0.41.1 / 67** (`b786b150`). [Dossier Play](publication/README.md)                                                                                                                                 | Textes et visuels FR/EN validés par le parent et publiés sur Google Play le 8 décembre.                                                                                                |

**Le jeu s’appelle Snake Attack TD (20 décembre).** Le parent a renommé le jeu, en français
aussi. Le titre de l’écran, le logo d’accueil (le logo anglais sert aux deux langues), les
pages du site, la politique de confidentialité, les fiches Play et le nom du lanceur Android
disent « Snake Attack TD ». Les clés de sauvegarde, le nom des fichiers familiaux et
l’identifiant `com.conqueteserpents.famille` ne changent pas. Site publié et contrôlé en
ligne le 20 décembre (commit `173a5413`, image de partage régénérée par la PR #231).
**Candidat Android 0.43.0 / build 69** (même jour, décision du parent) : il reprend tout ce
qui est sur le site depuis le build 68, dont le nouveau nom, le serpent zombie et les trois
niveaux. Le parent construit et signe l’AAB depuis l’étiquette `v0.43.0` avec
`npm run android:package`, puis l’envoie sur la piste Alpha. Reste aussi le titre français
de la fiche dans la Play Console.

**Thème de Noël, site seulement (13 décembre).** King Snake porte un bonnet sur chaque
tête, en combat et sur l’accueil, et une neige légère tombe sur l’accueil. Les images
d’origine ne changent pas ; les copies `-noel` sont décrites dans
[leur provenance](../public/assets/illustrated/PROVENANCE-NOEL-2026-12-13.md).
L’application Android garde le roi couronné.

**Noël selon la date (17 décembre).** Le thème s’affiche du
1er décembre au 6 janvier inclus, d’après l’horloge de l’appareil, puis s’éteint seul
([règle](../src/ui/christmas.ts)). Les trois images `-noel` ne sont plus dans le paquet Android.
Recettes : `tests/christmas.test.ts` et `npm run test:mission-journey`. Le parent a
accordé la publication du 17 décembre, avec la phrase de la politique de confidentialité sur les
publicités Facebook et Instagram ; le [SHA en production](https://snakeattacktd.com/build-info.json) fait foi.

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

| Périmètre                     | Fonctionnalités disponibles                                                                                                                                                                                                                                                      | Référence                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Six missions**              | Nouveau détachement et budget par mission, trois voies interconnectées, 18 configurations de départ possibles. Au Refuge, les attaques commencent au centre, s’ouvrent à une deuxième voie, puis aux trois.                                                                      | [Missions](../src/missions.ts) · [Tutoriel](../src/tutorial.ts)                                              |
| **Caprices**                  | Trois caprices et trois variantes du défi du créateur par mission. Déblocage par étoiles, annonce du fils, choix de copains quand le défi le demande et autocollants au carnet. Les cinq ajustements d’équilibrage sont versionnés.                                              | [Catalogue et mesures](CAPRICES.md) · [Progression](../src/capriceProgress.ts)                               |
| **Aventure classique**        | Douze vagues, renforts et cadeaux, King Snake à trois têtes et sa garde. Serpent ninja, sauterelle, œufs supplémentaires selon la vague et Spinosaure sont intégrés. Sur `main`, les nouveaux départs utilisent la révision 9 : les alliés marchent droit et s’aident aux ponts. | [Révisions du moteur](../src/balanceRevision.ts) · [Bilan 0.41.0](BILAN-0.41.0.md)                           |
| **Grande Expédition**         | Trois tableaux avec embranchements, haltes, cadeaux et reprise d’étape. Les nouveaux départs utilisent la v8, avec Les Ponts Mouillés, Double Couronne et Serpents Vitaminés. Les anciennes expéditions suivent leur propre plan.                                                | [Tables v1 à v8](../src/expeditionTuning.ts) · [Historique des lots](BILAN-0.41.0.md)                        |
| **Aventure sans fin**         | Accessible après la victoire classique. Jouer au-delà du premier roi, choisir des cadeaux durables et conserver son record. Nouveaux départs en v4 et reprise des v1 à v3. Premier roi, choix du cadeau et reprise v3 validés par le parent sur un APK de test.                  | [Versions](../src/endless.ts) · [Recette S24](BILAN-0.41.0.md#retour-s24--premier-roi-de-laventure-sans-fin) |
| **Classic Snake**             | Combat distinct débloqué en trouvant douze pommes en partie. Les pommes et le déblocage appartiennent au joueur local.                                                                                                                                                           | [Bilan de livraison](BILAN-BOSS-CACHE-LOT-3-2026-11-26.md) · [Règles](../src/hiddenBoss.ts)                  |
| **Interface et illustration** | Accueil compact, favoris et catalogue, index des serpents, bouton Dangers, puces de voie, guides, pause unique, retours de pose et carapaces retravaillées. Français et anglais, avec les noms et annonces protégés du fils en français.                                         | [Retours S24](BILAN-RETOURS-S24-0.41.0.md) · [Direction artistique](../GAME_DESIGN.md#direction-artistique)  |
| **Joueurs et sauvegardes**    | Quatre joueurs locaux au plus, chacun avec sa progression et ses carnets. Reprise depuis le dernier camp préparé, fichier familial du joueur actif, aperçu et copie de secours avant remplacement. Protection des onglets qui jouent le même profil.                             | [Architecture](ARCHITECTURE.md) · [Preuves](BILAN-0.41.0.md)                                                 |
| **Compatibilité Voyage**      | La Grande Expédition remplace l’ancien Voyage pour les nouveaux départs. Un voyage ancien déjà commencé et admissible à la reprise reste terminable. Les anciens codes de départ pris en charge gardent leurs règles. Les anciens codes `VOYAGE-…` ont été retirés.              | [Porte de reprise](../src/ui/voyageDoor.ts) · [Ancien Voyage](VOYAGE.md)                                     |
| **Site et application**       | Le site sert les pages publiques FR/EN et le soutien PayPal dans l’espace parents. L’encart AdSense est préparé et désactivé. Le paquet Android contient le jeu local et la confidentialité hors ligne.                                                                          | [Guide du site](SITE.md) · [Guide Android](ANDROID.md)                                                       |

## Ordre des prochains lots

**Serpent zombie (publié le 18 décembre, PR #220).** Révision 10 et sans-fin v5 :
un allié mordu par le serpent zombie peut se relever en serpent de sa classe. Règle validée par
le parent, mesurée sur le vrai moteur, neuf serpents adaptés sans dépense
([bilan](BILAN-REVISION-10.md)). Figurine dessinée le 17 décembre (306 crédits). Fusion et publication accordées
par le parent. Restent la séance du fils et un AAB Android, avec la prochaine version groupée.

**Trois niveaux (publiés le 18 décembre, PR #222 à #224).** Facile (le jeu actuel), Normal et
Difficile dans l’aventure classique et le sans-fin : seuls les serpents deviennent plus
solides. Mesurés ([bilan](BILAN-NIVEAUX.md)) et valeurs validées par le parent le 18 décembre.
Les PR #223 et #224 font tenir la page classique sur téléphone, barres d’Android comprises.
Reste la séance du fils ; l’AAB attend la prochaine version groupée.

**Zombie, révision 11 (publiée le 18 décembre, souhait du fils).** Tout allié mordu qui tombe se relève en
serpent, et le zombie a 2,5 fois la vie d’un serpent simple. Sans-fin version 6. Le parent a
accepté un jeu plus dur ; mesures et décisions dans la
[fiche](superpowers/specs/2026-12-18-zombie-11-design.md). Reste la séance du fils.

**Règle de livraison (13 décembre).** Le site et l’application ne sont publiés que pour une
mise à jour importante, depuis une même étiquette Git. Le détail des tâches, leur responsable
et leur critère de fin sont dans [le backlog](BACKLOG.md) ; cette section garde l’ordre et les
preuves.

Le démarrage à la demande est intégré par #180. L’accueil se passe de Phaser et le
plateau se charge au premier combat. Le candidat a été validé sur S24 et le
[bilan](BILAN-0.41.0.md#audit-du-démarrage-android) conserve les mesures Chromium,
le coût du premier clic et la recette de secours.

0. **Qualifier le candidat stable 0.42.0 / build 68.** Décision du parent du 11 décembre : on
   ne livre plus de nouveauté, seulement les corrections trouvées en jouant. Le candidat réunit tout
   ce qui est sur le site depuis le build 67, dont la révision 9 des déplacements d’alliés. Ordre :
   APK de test sur S24 et sur une tablette (le défaut des boutons d’accueil n’est pas reproduit en
   captures) ; AAB signé par le parent et envoyé sur la piste Alpha ; mise à jour par Play du
   build 67 au build 68 sans perte de progression (l’APK de test a son propre paquet et ne remplace
   pas l’application) ; courte séance des enfants ; empreinte de l’AAB et étiquette Git du commit
   livré. Les captures de la fiche Play datent de la 0.41.1 et sont à refaire puis à faire valider.
   Le site a servi `66fce0df` le 11 décembre ; sa page de confidentialité nomme le build 68.
   **Gel de la version.** La source de la première version stable est l’étiquette `v0.42.0`
   (commit `66fce0df`). Le parent construit l’AAB depuis cette étiquette
   (`git switch --detach v0.42.0` puis `npm run android:package`) et non depuis la tête de
   `main`, qui peut porter de la documentation. Pendant le gel, `main` ne reçoit que de la
   documentation et des corrections de défauts trouvés en jouant ; une correction livrée
   devient 0.42.1 / build 69 avec sa propre étiquette. **Build 68 construit le 11 décembre**
   dans l’environnement cloud du parent depuis `v0.42.0`, signé avec la clé d’envoi d’origine
   (`ee50ed58…fa4f4`), R8 et mapping embarqués, sans permission `INTERNET`. Étiquette
   `android/v0.42.0-build68`. SHA-256 : AAB
   `d95d3c7085916fe3d7fb0fda44ec3c93aa257573422040c364c9ad16b1a6ce91`, APK
   `36155279d447b060e9f7c8ec1722c03f53bd5709bea721a8d3e409d2b59d69ec`, mapping
   `1777a11bc1ae9bc795ded938b27957bfc64e295b35aa0c7ae7e28fff6cd9ba69`. Restent l’essai natif,
   l’envoi Alpha et la mise à jour 67 → 68.
   Les champs `review` de [la checklist](publication/configuration.json) repartent à `false` pour
   ce build. **Terminé quand** le build 68 est sur la piste Play choisie par le parent, avec ces
   preuves ici.
1. **Consigner la qualification Play.** Le parent la déclare faite le 8 décembre : build 67, piste Alpha, Galaxy S24, aucun défaut. Restent l’empreinte de l’AAB et la mesure du trafic. **Terminé quand** le verdict écrit ici indique code de version, source, piste, appareil, résultat et réserves, et que les champs `review` de [la checklist](publication/configuration.json) suivent ces preuves. [Recette native](ANDROID.md#recette-native-avant-envoi)
2. **Faire valider la fiche Play.** Le parent a validé les textes FR/EN, les captures, leurs accroches, les bannières et l’icône le 8 décembre. Google a publié la fiche le même jour. Restent la réponse de Google au nouveau questionnaire de classification (PEGI 3 annoncé ; la note ESRB bloque toujours la tranche 6–8) et les testeurs Alpha : 1 inscrit sur 12. [Relevé du 8 décembre](publication/PLAY-CONSOLE.md#relevé-de-la-console-8-décembre-2026) Les textes DE/IT sont des brouillons. **Terminé quand** le contrôle de préparation passe et que le parent a validé les déclarations et les visuels dans la Console. [Procédure Play](publication/PLAY-CONSOLE.md)
3. **Observer les enfants sur une courte séance.** Priorité au Refuge et au premier caprice, puis à la compréhension du pont fermé, du deuxième gardien et des serpents vitaminés. Sur le sans-fin, relever les vagues qui menacent réellement le cristal après le premier roi. **Terminé quand** chaque gêne observée est rattachée à une version et à une manipulation. Reprendre alors les défauts d’interface, de lisibilité et de matière qui gênent réellement sur téléphone.
4. **Cadrer Réveil Difficile avec le créateur.** C’est le prochain défi proposé de la Grande Expédition. Définir l’étape, la règle sur les alliés déjà blessés, l’effet sur les nouveaux renforts et le comportement au réessai. Comparer au défi existant avec le simulateur, puis faire valider la règle et les valeurs avant de coder une nouvelle version. **Terminé quand** le créateur reconnaît son idée, les consignes sont compréhensibles et les départs v1 à v8 gardent leurs règles. [Proposition d’origine](VOYAGE-LONG-PROPOSITION.md#les-noms-choisis-par-claude-le-20-novembre-provisoires)
5. **Entretenir la performance à partir de mesures.** Sur `2f20f108`, le build Android mesure 103 228 octets pour le bootstrap et 149 755 pour le plus gros fichier JS hors Phaser. La faible marge de 534 octets citée dans l’audit de #176 est historique. La mesure du démarrage distingue le poids avant l’accueil et la latence du premier plateau. La PR #180 a gardé esbuild après comparaison avec Terser. Rejouer les mesures de démarrage, WebKit et les traces à graine fixe si un écart le justifie. [Audit du démarrage et résultats](BILAN-0.41.0.md#audit-du-démarrage-android)

**Dans le build 68, pas encore chez les joueurs Play.** Ces changements sont sur le site et
dans l’étiquette `v0.42.0` ; ils arriveront sur Play avec le build 68.

- Une vague perdue de l’Aventure classique ou sans fin se réessaie depuis l’écran de défaite
  (décision du parent pour le sans-fin ; le retour à la vague 1 reste proposé).
- La première Aventure classique lancée après une mission ne demande plus de remplacer un camp
  absent, et une aventure gagnée n’est plus proposée à la reprise. Recette : `npm run test:journey`.
- Sur téléphone, « Ton aventure, à garder » tient sans défiler.
- Déplacements des alliés (révision 9) : ils marchent droit et viennent aider celui qui retient un
  serpent sur un pont ; les serpents des nouvelles parties ont 10 ou 20 % de vie en plus. Simulé,
  pas encore joué par un enfant. [Règles, mesures et limites](BILAN-DEPLACEMENTS.md)
- Habillage bois et papier des Favoris, Missions, Parents et Réglages (PR #193 à #197).
- Combat et ergonomie (PR #199 à #204) : dock à la hauteur du plateau, en-tête sur une barre,
  huit défauts d’alignement corrigés, décisions du parent du 11 décembre.

Ces écrans ont été vus en captures à 780×360, 812×375, 1280×800 et 1920×1080, pas encore sur
un vrai téléphone.

Observation rapportée par le parent : le fils a joué une heure sur le site, sans défaut ni
nouveauté remarquée. Seul l’affichage partiel de boutons sur tablette l’a gêné, dans le « menu
d’accueil » selon ses mots. La capture montrée ensuite était l’en-tête de combat, refait par
#201 ; le menu d’accueil n’a pas été changé pour ce retour. Le défaut reste à revérifier sur
tablette ([backlog 1.2](BACKLOG.md#1-qualifier-le-build-68-0420)). La version exacte jouée
n’a pas été consignée.

`npm audit` signale encore `tar` 7, utilisé par l’outil de ligne de commande de Capacitor et
absent du jeu livré. Aucune version 7 corrigée n’existe ; à revoir quand Capacitor passera à `tar` 8.

### Suivi indépendant du jeu

- **Communication.** Le premier Short français est public. Le Short anglais est en brouillon et le master de Noël V2 attend une écoute sur téléphone. Le relevé YouTube à 72 h guide la prochaine publication. [Plan, médias et mesure](publication/COMMUNICATION.md)
- **AdSense sur le Web.** Le traitement du refus « contenu à faible valeur informative » est publié. Le parent conduit le réexamen. Une éventuelle diffusion exige son accord, l’approbation Google et la recette de l’encart grand écran avec le traitement enfant, les réglages de consentement et les textes approuvés. [Décision sur la publicité Web](publication/PUBLICITE-WEB-PROPOSITION.md)
- **Fréquentation du site.** Les statistiques Infomaniak constituent l’option légère évoquée. L’ajout d’une balise GA4 reste une possibilité à valider séparément, avec son périmètre et sa confidentialité. [Guide du site](SITE.md)

## Idées en attente de décision

| Idée                                                       | Arbitrage actuel                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rythme du sans-fin après le premier roi**                | Observer avant de retoucher. L’objectif du parent sur les vagues 7 à 12 du deuxième tour demande une preuve en partie. Les tanks restent soumis à un accord explicite avant toute modification. [Décision du parent](DECISIONS-2026-11-24.md#le-27-novembre--aventure-sans-fin)                                   |
| **Les Ensorcelés, La Grande Frousse et nouveaux pouvoirs** | Propositions à instruire une par une après Réveil Difficile. Chaque règle, son annonce et sa mesure doivent passer par le créateur et le parent. [Propositions](VOYAGE-LONG-PROPOSITION.md)                                                                                                                       |
| **Autres dinosaures et rôles complémentaires**             | Réserve d’idées du créateur. Le Spinosaure existe. Le jeu pierre-feuille-ciseaux attend un choix sur les nouvelles espèces et leur place. [Décision sur le Spinosaure](BILAN-REVISION-7.md)                                                                                                                       |
| **Quatrième voie et nouvelle campagne**                    | Projets reportés ou hors périmètre des lots actuels. Les garder en référence, sans les reconduire comme travaux promis. Les niveaux de difficulté et l’appel anticipé sont décidés le 13 décembre ([backlog 7](BACKLOG.md#7-nouveautés-décidées-le-13-décembre)). [Audit de novembre](passation/AUDIT-2026-11.md) |
| **Autres langues du jeu**                                  | Français et anglais livrés. Toute traduction supplémentaire dépend d’un choix de langues et d’une recette des textes et du paysage.                                                                                                                                                                               |
| **Achats, publicité Android, serveur et profils en ligne** | Hors du modèle actuel. L’ancien lot de monétisation Android est historique depuis le choix du jeu gratuit dans l’application. [Décision de monétisation](publication/MONETISATION.md)                                                                                                                             |

## Maintenir ce plan

Mettre à jour les preuves de la cible effectivement livrée, puis déplacer le travail terminé
dans l’état du jeu ou le citer depuis son bilan. Garder les valeurs, les chronos détaillés
et les recettes dans leurs documents de référence. Les décisions datées et l’ancien plan
se retrouvent dans [l’historique documentaire](archive/README.md).
