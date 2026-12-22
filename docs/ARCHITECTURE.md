# Architecture — référence active

Le jeu est une application statique TypeScript, Phaser 3 et Vite, avec une enveloppe
Android Capacitor. Les règles fonctionnent sans DOM, serveur, compte joueur ni API.
Les règles et la direction artistique approuvées sont dans [GAME_DESIGN.md](../GAME_DESIGN.md) ;
les consignes de contribution sont dans [AGENTS.md](../AGENTS.md).

L'état des livraisons, les preuves récentes et le travail restant appartiennent au
[plan actuel](PLAN-ACTUEL.md). Ce document décrit le code présent, sans anticiper les PR ouvertes.
La [version complète au commit 2f20f108](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/docs/ARCHITECTURE.md)
conserve la chronologie, les mesures et les anciennes sections citées dans les bilans.

## Responsabilités

| Modules                                                                 | Responsabilité                                                             |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `src/main.ts`                                                           | Langue, polices, chargement du jeu et secours de démarrage.                |
| `src/bootstrap.ts`, `src/boot/`                                         | Assemblage des profils, sauvegardes, modes et écrans.                      |
| `src/boot/battle.ts`, `src/boot/screens.ts`                             | Initialisation différée du plateau et transitions entre accueil et combat. |
| `src/session.ts`, `src/game.ts`                                         | Commandes du joueur, horloge fixe et orchestration d'un pas.               |
| `src/engine/`                                                           | Apparitions, mouvement, combats, soins et fin de vague.                    |
| `src/ai.ts`, `src/navigation.ts`                                        | Choix de voies, recherche de chemins et obstacles.                         |
| `src/data.ts`, `src/balanceRevision.ts`, `src/gameConstants.ts`         | Catalogue, révisions et valeurs communes des règles.                       |
| `src/expedition*.ts`, `src/endless.ts`, `src/voyage*.ts`                | Plans, progression et règles versionnées des modes.                        |
| `src/checkpoints.ts`, `src/familyBackup.ts`, `src/familyPersistence.ts` | Camps, fichier familial, validation et conservation locale.                |
| `src/players.ts`, `src/storageKeys.ts`, `src/boot/profileAccess.ts`     | Profils, clés locales et protection entre onglets.                         |
| `src/render/`, `src/audio/`                                             | Phaser, images, effets et sons dérivés de l'état du jeu.                   |
| `src/ui/`, `src/html/`, `src/styles/`                                   | Commandes HTML, fenêtres, gabarits et présentation.                        |
| `src/texts/`, `src/i18n/`                                               | Textes sources, dictionnaire généré et liaisons linguistiques.             |
| `deploy/`, `vite.config.ts`                                             | Cibles de compilation, pages publiques et politiques HTTP.                 |
| `tests/`, `scripts/`, `.github/`                                        | Tests, recettes, mesures et automatisation de livraison.                   |

## Démarrage et chargement

`main.ts` initialise la langue et les polices, puis charge `bootstrap.ts` et
`boot/profileAccess.ts`. Le profil est ouvert avant `startGame`. Un onglet
auquel le profil est refusé ne commence pas à lire l’aventure.

L’accueil s’affiche sans Phaser. Au premier combat, `loadBattle` charge
`boot/battle.ts` et conserve une promesse commune à tous les accès au plateau.
`mountBattle` crée le canvas et la scène. Le lancement de la vague attend que
le plateau soit prêt. Si le chargement échoue, l’écran de secours reste
accessible et le camp préparé peut être repris après la relance.
[Recette du démarrage](archive/BILAN-0.41.0.md#audit-du-démarrage-android)

La fenêtre de secours de démarrage est importée avec l'entrée. Elle ne doit pas
avoir besoin des règles, de Phaser ou d'un autre module dont le chargement peut
avoir échoué. `scripts/check-dist.mjs` parcourt les imports statiques du premier
script : seul le petit module des clés peut l'accompagner. Le même contrôle vérifie
les imports des modules de démarrage, y compris leurs dépendances transitives.
Il confirme que Phaser arrive avec le plateau et mesure séparément les volumes
de l’accueil FR, de l’accueil EN et du premier combat.

La préparation détaillée des missions, le carnet des caprices et les opérations
d’import et d’export familial sont chargés à la demande. La lecture du profil et
la protection des sauvegardes restent disponibles à l’accueil. Sur le Web,
un module absent du cache nécessite une connexion ; ce chargement ne constitue pas
une garantie de fonctionnement hors ligne du site. Android embarque les fichiers.

Dans Android, `screenAwake.ts` est demandé séparément et tente de garder l'écran
allumé pendant un combat visible et non interrompu. Une WebView sans Screen Wake
Lock conserve sa veille habituelle. `backButton.ts` est chargé après un démarrage
réussi ; avant cela, Retour reste celui d'Android. Capacitor et les plugins natifs
ne doivent pas entrer dans les imports de démarrage du jeu. Les contrôles de
compilation vérifient cette séparation ; la recette native reste distincte.

## Moteur, rendu et interface

`Session` avance la simulation par pas de 1/30 seconde, borne le rattrapage et
écarte les durées invalides. Phaser lui transmet le temps, puis dessine son état.
Les commandes HTML passent par la session et les règles ; le rendu ne recalcule
ni prix, ni récompense, ni condition de recrutement. Les soldats restent autonomes.

À graine et versions identiques, les règles doivent reproduire la même partie.
`seededRandom.ts` centralise les tirages ; combat, décor, récompenses et modes
conservent leurs flux. Pas de `Math.random` dans les règles. Changer un calcul
de chemin, l'ordre des opérations ou celui des tirages peut changer une partie.
Les empreintes de `tests/engine-traces.test.ts` protègent les parcours historiques.

Les effets, sons et réactions observent les changements sans modifier la simulation.
Les objets Phaser et leurs écouteurs suivent le cycle des scènes. L'accueil endort
la scène de bataille ; le retour au plateau actualise ses dimensions et ses bornes.
`ui/dialogs.ts` et les contrôleurs de pause conservent la propriété des pauses :
fermer une fenêtre ne doit pas lever une autre interruption.

Le plateau parle en coordonnées de 1100 × 620 unités (`boardResolution.ts`). Sa
résolution réelle peut changer sans modifier les coordonnées des règles. Le mode
Effets légers et le régulateur de résolution bornent le coût ; le cache du terrain
respecte les capacités de texture. La limite de rendu vise 60 images par seconde,
indépendamment des 30 pas de simulation ; elle ne garantit pas ce débit sur appareil.
`boardResize.ts` rafraîchit Phaser après changement de taille ou déplacement ;
`inputBounds.ts` actualise aussi les bornes avant les interactions et sur défilement.

## Quand quelque chose casse

`failureWatch.ts`, installé par `boot/battle.ts`, détecte un plateau arrêté ; `ui/failure/` propose la relance
et l'accès aux fichiers gardés. Une relance retrouve le camp enregistré, sans
promettre de récupérer le combat interrompu ou des écritures refusées.

## Versions des règles et sauvegardes

Les versions de jeu, de règles et de formats ne sont pas interchangeables.
`package.json` et Gradle décrivent la livraison ; les parties gardent leurs propres
révisions. Une nouvelle révision s'applique aux nouveaux départs prévus pour elle,
sans réécrire celles des reprises, réessais et codes déjà donnés.

- `balanceRevision.ts` résout les révisions d'équilibrage sans muter le catalogue historique.
- `endless.ts` porte les règles du sans-fin ; `expeditionTuning.ts` celles de l'expédition.
- Les versions de chemins sont conservées par les missions, codes et camps concernés.
- `departures.ts` encode et valide les codes de départ de mission avec leurs règles.
- `checkpoints.ts` associe les formats de camp aux règles et valide les données relues.
- `familyBackup.ts` lit les formats familiaux historiques ; `familyExtras.ts` contrôle
  les données annexes de l'expédition, du voyage, des records et des pommes.

Le dernier camp préparé est conservé entre les vagues. Un combat interrompu reprend
depuis ce camp ; les sauvegardes ne sérialisent pas les objets Phaser ou les caches
A*. Les lecteurs vérifient types, bornes et cohérence avant de reconstruire le jeu.
Les anciens voyages sauvegardés restent lisibles même si leurs codes de partage
ont été retirés. Retirer un accès d'interface n'autorise pas à supprimer son lecteur.

Les données restent locales à l'appareil et, sur le Web, à son origine et son profil
navigateur. `players.ts` isole les clés des quatre joueurs ; le premier conserve
les clés historiques. Les profils ne sont pas des comptes réseau. Une exception
ou un refus de stockage doit signaler ce qui n'est pas gardé sans annoncer un succès.
Les copies précédente, avant import et refusée sont distinctes dans `familyPersistence.ts`.

Sur le Web, `profileAccess.ts` acquiert un Web Lock quand l'API est disponible,
avant lecture du profil. Les contrôles d'écriture et événements `storage` détectent
aussi les conflits ; ils ne fusionnent pas les parties concurrentes. Android ne
prend pas ce verrou de navigateur. Les limites du repli sont testées séparément.

L'export familial volontaire concerne le joueur actif. `boot/familyFile.ts`
collecte ses données annexes et vérifie l'import avant remplacement ; une copie
précède l'import et un échec tente de restaurer l'état antérieur. Ce mécanisme
ne transforme pas plusieurs écritures locales en transaction atomique.
Le lecteur d'import reste strict. La récupération partielle d'un fichier local
abîmé suit un chemin séparé, aux cas bornés par `tests/family-salvage.test.ts`.
Le partage Android passe par les modules natifs demandés au moment de l'action,
après la question pour adulte ; aucune synchronisation distante n'est ajoutée.

## Cibles, compilation et distribution

`deploy/buildTargets.ts` définit les cibles ; Vite refuse les modes inconnus.
Chaque build écrit `build-info.json` : version, cible, commit, état des sources et
capacités. Web et Android peuvent être livrés depuis des commits différents.

| Commande                    | Sortie              | Propriété                                                            |
| --------------------------- | ------------------- | -------------------------------------------------------------------- |
| `npm run build`             | `dist/`             | Site HTTP(S), modules et images séparés, pages publiques.            |
| `npm run build:android`     | `dist-android/`     | Jeu embarqué hors ligne, sans pages publiques, soutien ou publicité. |
| `npm run build:portable`    | `dist-portable/`    | HTML autonome utilisable par double-clic.                            |
| `npm run build:ads-preview` | `dist-ads-preview/` | Maquette locale de placement.                                        |
| `npm run build:ads-test`    | `dist-ads-test/`    | Recette locale avec faux script publicitaire.                        |

Les pages publiques sont générées depuis `deploy/discoveryCopy.ts`. Elles ne
chargent pas Phaser. La politique de confidentialité publique et la fenêtre du
jeu partagent `src/i18n/privacyPolicy.ts`. `deploy/policy.ts` produit les en-têtes
et `.htaccess` ; leur application dépend de l'hébergeur. Les liens de soutien
appartiennent au Web. La diffusion publicitaire reste désactivée par
`WEB_AD_DELIVERY` : le chargeur existe en source, mais les branches de diffusion
sont éliminées des distributions normales. `check-web-ad-disabled.mjs` le contrôle.

Android utilise le paquet `com.conqueteserpents.famille`, SDK minimum 24 et cible
36, avec R8 en release. Son manifeste assemblé doit rester sans `INTERNET`.
`android:sync` compare la copie Capacitor à la cible compilée. `android:package`
contrôle aussi les fichiers extraits de l'AAB et de l'APK, signatures et mapping.
Une construction réussie ne qualifie pas le comportement natif ni la mise à jour Play.
Les procédures uniques sont dans [ANDROID.md](ANDROID.md) et [SITE.md](SITE.md).

## Qualité et budgets

Node 24 (`.nvmrc`), TypeScript strict, dépendances verrouillées et Prettier sont
les outils de référence. `npm run verify` vérifie format, tests unitaires, types,
build et contrôles de distribution. Les commandes disponibles restent dans
`package.json` ; `.github/workflows/check.yml` définit les groupes de recettes.
Une PR lance `verify` ; une poussée sur `main` lance la CI complète. Les recettes
utiles doivent être jouées localement avant la PR, selon la portée du changement.

`scripts/check-dist.mjs` impose une coque HTML inférieure à 32 Kio, hors en-tête
éditorial Web compté séparément, et un plafond par fichier : JavaScript 200 000
octets, Phaser 2 000 000, autres assets 1 500 000, musiques MP3 3 200 000.
Ces plafonds ne sont pas un budget cumulé de démarrage ni une mesure de mémoire.

`test:browser` couvre un parcours du build ; les recettes de sauvegardes, langues,
menus et Android couvrent leurs parcours propres. `benchmark` et les laboratoires
mesurent le vrai moteur, sans attester le débit GPU ou l'expérience d'un téléphone.
Les tests Chromium et les fichiers Android hors ligne ne remplacent ni une recette
native, ni un essai avec les enfants. Rapports et captures vont dans `artifacts/`.
Les résultats datés et leurs limites se consignent dans le plan et les bilans.

## Textes hors du code

Les textes affichés viennent de `src/texts/fr/<domaine>.ts`, avec les mêmes noms
en anglais dans `src/texts/en/`. `fill()` remplit leurs valeurs ; les nombres du jeu
viennent de leurs constantes. Les noms et annonces du fils restent mot pour mot
en français, même dans l'interface anglaise. Le moteur et les sauvegardes gardent
leur langue canonique ; les données brutes ne passent pas par la traduction.

`src/html/` emploie les clés `{{nom}}`, résolues par `deploy/assembleHtml.ts`.
`src/i18n/dictionary.en.ts` est généré par `npm run texts:build` ; ne pas l'éditer.
Après un changement de textes, régénérer puis jouer `npm run test:locale`.
`tests/texts-catalogue.test.ts` contrôle les catalogues et les textes hors catalogue.
Les écritures de l'interface passent par `src/i18n/dom.ts` ; les textes Phaser
utilisent `src/i18n/phaser.ts`. La bascule conserve les nœuds et leurs contrôles.

## Valeurs hors du code

Une valeur qui a un sens partagé a un nom et un seul lieu : règles dans leurs
modules, clés dans `storageKeys.ts`, géométrie dans `boardLandmarks.ts`, couleurs
et profondeurs dans les tables de rendu. L'interface importe ces valeurs ou
interroge les règles. Nommer une valeur ne doit changer ni partie, ni sauvegarde,
ni code de départ. Les tests peuvent retaper les valeurs pour les protéger.

## Feuille de style et page découpées

`index.html` assemble les fragments de `src/html/` au build. `src/style.css`
importe les fichiers numérotés de `src/styles/` ; leur ordre est celui de la cascade.
Les feuilles spécialisées importées dans `bootstrap.ts` ou les modules différés
la complètent. Déplacer une règle ou un import peut changer l'affichage.
Les seuils partagés et identifiants du DOM ont leurs tests ; une retouche de cascade
se vérifie aussi sur ordinateur et en paysage tactile, notamment 780×360 et 812×375.
