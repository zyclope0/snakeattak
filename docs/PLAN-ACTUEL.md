# Plan actuel — 1er janvier 2027

Ce document fait foi pour l’état des livraisons et l’ordre des prochains lots.
La vision du jeu est dans [GAME_DESIGN.md](../GAME_DESIGN.md). Les procédures et les
preuves se retrouvent depuis [l’index documentaire](README.md). Le récit complet des lots du
16 au 22 décembre, avec leurs mesures, est dans [l’archive du plan](archive/PLAN-ACTUEL-2026-12-16-au-22.md).

## Où en sont les versions

| Cible               | Dernière preuve                                                                                                                                                                                                                                                            | Point ouvert                                                                                     |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Site public         | **0.44.0**, étiquette `v0.44.0` sur `ca0e91ec` (PR #250), publiée le 29 décembre. [Publication](https://github.com/zyclope0/snakeattak/actions/runs/52577385414) réussie, contrôle en ligne compris, et [version servie](https://snakeattacktd.com/build-info.json) relue. | Aucun                                                                                            |
| Copie itch.io       | **0.44.0**, même commit, en ligne le 29 décembre. Lancement et reprise d’une partie commencée sur l’ancienne version vérifiés.                                                                                                                                             | Aucun combat joué sur cette copie.                                                               |
| Application Android | **0.44.0 / build 71**, même étiquette, AAB signé et vérifié. Envoyée en test fermé Alpha le 29 décembre à 21 h 36, statut « En cours d’examen » à 21 h 39 (Console, relevé rapporté). [Bilan](archive/BILAN-0.44.0.md)                                                     | Accord de Google, puis mise à jour par Google Play sur Galaxy S24 avec la progression conservée. |
| Android précédent   | **0.43.1 / build 70**, étiquette `v0.43.1` sur `02bb4abf`, en test fermé Alpha depuis le 20 décembre dans cinq pays (Console). Sans le serpent rhinocéros.                                                                                                                 | Remplacé par le build 71 dès l’accord de Google.                                                 |
| Fiche Google Play   | Gratuite, hors ligne, sans publicité ni achat. Titre, description, bannières et captures FR/EN envoyés le 20 décembre (PR #236). Au 27 décembre, la Console n’affiche aucun envoi en attente ; dernière publication le 20. **3 testeurs sur 12**, inchangé.                | Réponse de Google sur la classification. [Dossier Play](publication/README.md)                   |

Empreintes SHA-256 des AAB signés : build 71
`95a179fbd45769c2d7c5068991b96670095001ca3d94ad71ead77c3bbdd1ae39` ; build 70
`932f11b60b67f941a0cf52fc19de62daed3426b8399195cf246f046cf3a1bf45` ; build 69
`753519271eaee05eb5406baf8f4d4b2f382ac56da819b232c9938547894aca91` ; build 68
`d95d3c7085916fe3d7fb0fda44ec3c93aa257573422040c364c9ad16b1a6ce91`. Celle du build 67
reste à consigner.

## Livré depuis le 16 décembre

| Lot                                                         | Résultat                                                                                                                                                                                                    | Preuves                                                                                                                         |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Serpent zombie, révisions 10 et 11 (PR #220, #226)          | Tout allié mordu qui tombe se relève en serpent de sa classe. Règle et valeurs validées par le parent.                                                                                                      | [Bilan](equilibrage/BILAN-REVISION-10.md) · [Fiche de la révision 11](archive/superpowers/specs/2026-12-18-zombie-11-design.md) |
| Trois niveaux (PR #222 à #224)                              | Facile garde le jeu d’avant ; Normal et Difficile rendent les serpents plus solides.                                                                                                                        | [Bilan](equilibrage/BILAN-NIVEAUX.md)                                                                                           |
| Nom Snake Attack TD (PR #230, #231)                         | Jeu, site et application renommés. Sauvegardes, fichiers familiaux et identifiant Android inchangés.                                                                                                        | [Archive](archive/PLAN-ACTUEL-2026-12-16-au-22.md)                                                                              |
| Serpent rhinocéros du créateur (PR #239 à #241, #243, #244) | « On peut pas l’arrêter. » Une charge unique, puis sa place dans les vagues (révision 12, sans-fin v7), les missions, les 36 défis et l’Expédition v9. Le parent a accepté la hausse de difficulté mesurée. | [Mesures dans l’archive](archive/PLAN-ACTUEL-2026-12-16-au-22.md)                                                               |
| Repérage sur téléphone (PR #245)                            | Le volet « Dangers » tient en paysage avec quatre serpents.                                                                                                                                                 | `npm run test:mobile-menus`                                                                                                     |

Le parent rapporte le 29 décembre que le créateur a beaucoup joué à la 0.43.1, sur Android et sur
le site, et que tout lui va. Le rhinocéros n’était alors que sur le site. Aucun relevé détaillé (appareil,
mode, niveau) n’accompagne ce retour.

**Lot d’hygiène (22 décembre, PR #247, fusionné, publié avec la 0.44.0).**
Aucune règle, aucun équilibrage et aucun texte affiché ne change.

- Documents : les bilans clos rejoignent `archive/` et les mesures de règles `equilibrage/`.
  Les liens cassés sont réparés et `tests/docs-links.test.ts` les surveille.
- Chargement du combat : Phaser passe de 1 481 792 à 1 087 185 octets (335 à 293 Ko compressés)
  avec son fichier officiel sans le moteur physique Matter, que le jeu n’utilise pas.
- Tests : la suite unitaire passe de 57 à 36 secondes sur la machine de travail, avec les mêmes
  parties de référence et les mêmes empreintes.
- Styles : les règles de l’ancien en-tête et de l’ancien décor d’accueil sont retirées.
- Preuves : [CI complète du commit de fusion](https://github.com/zyclope0/snakeattak/actions/runs/51080062837),
  signatures Android comprises.
- Limite : le nouveau fichier de Phaser n’a pas encore tourné sur un téléphone physique. À
  essayer avant le prochain AAB.

**Lot de suite (22 décembre, PR #248, fusionné, publié avec la 0.44.0).** Aucune règle,
aucun équilibrage et aucune sauvegarde ne change.

- Objectifs visibles (reprend la PR #242) : après une victoire de mission, une phrase dit comment
  gagner l’étoile suivante ; l’accueil et le carnet comptent les autocollants sur 36 ; « Reprendre »
  nomme la partie et sa vague.
- Outils de développement : Vite 6.4.6 corrige une faille critique du serveur de `npm run dev`, ouvert
  sur le réseau local. Capacitor CLI 8.7.2 apporte `tar` 8. Capacitor Core et Android restent en 8.6.0.
- Preuves : [CI complète du commit de fusion](https://github.com/zyclope0/snakeattak/actions/runs/51260127965).
- Branches : 104 branches distantes et 31 locales, toutes fusionnées, sont supprimées.
- Limite : aucun essai sur téléphone physique ni avec un enfant.

**Lot 0.45.0, quatre créations (1er janvier 2027, branche `lot/0.45.0-quatre-creations`, ni fusionné ni
publié).** Diplodocus et serpents poison, hypnotiseur et marcheur, en aventure classique (révision 13)
et sans-fin (version 8). Règles et places acceptées par le parent. Le rhinocéros ne reste plus bloqué
contre un rocher, dans tous les modes. [Règles, mesures et limites](CADRAGE-0.45.0.md)

- Jeu un peu plus dur : environ 5 victoires de moins sur 100 en Facile, 13 en Normal (simulateur).
- Recettes navigateur de la CI passées. À surveiller : `test:endless` a montré une fois l’écran de
  panne du jeu, poste très chargé ; cause inconnue, quatre reprises sans panne. La recette écrit
  maintenant l’erreur.
- Restent : les deux réponses du créateur, un essai sur téléphone physique et avec lui, le numéro de
  version, puis l’accord du parent pour la fusion et la publication.

## Décisions du parent du 29 décembre

| Version    | Contenu                                                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0.44.0** | Stabilisation : le contenu actuel de `main`, publié sur le site et sur Android depuis la même étiquette. Aucune règle nouvelle par rapport à `main`. |
| **0.45.0** | Les quatre créations suivantes, ensemble et rien d’autre : le Diplodocus allié et les serpents poison, hypnotiseur et marcheur.                      |
| À fixer    | La voix du créateur, puis les vagues à thème du sans-fin.                                                                                            |

- **Pourquoi la 0.44.0 d’abord.** Trois états du jeu portaient le numéro 0.43.1 : Android
  sans le rhinocéros, le site avec lui, et `main` avec en plus les lots #246 à #248.
- **Quatre créations dans une même version.** Exception à la règle d’une création par version. Chacune
  sera mesurée seule, puis avec les autres. Les figurines existent, au repos et en action. Règles décidées et codées le 1er janvier.
- **Vagues à thème du sans-fin.** Quatre versions mesurées au simulateur le 23 décembre. Aucune
  n’atteint l’objectif « une vague sur deux, de 7 à 12, touche le cristal » : 8 à 13 % pour le joueur
  simulé « parent », contre 12 % aujourd’hui. Petits échantillons. À mesurer de nouveau après la
  0.45.0, qui change les vagues ([backlog 7.5](BACKLOG.md#7-nouveautés-décidées-le-13-décembre)).

## Ce qui est jouable dans le code de référence

| Périmètre                     | Fonctionnalités disponibles                                                                                                                                                                                                                                                                                                                                                                         | Référence                                                                                                            |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Six missions**              | Nouveau détachement et budget par mission, trois voies interconnectées, 18 configurations de départ possibles. Le zombie et le rhinocéros viennent dans les deux dernières vagues des nouveaux départs. Au Refuge, les attaques commencent au centre, s’ouvrent à une deuxième voie, puis aux trois.                                                                                                | [Missions](../src/missions.ts) · [Tutoriel](../src/tutorial.ts)                                                      |
| **Caprices**                  | Trois caprices et trois variantes du défi du créateur par mission. Déblocage par étoiles, annonce du fils, choix de copains quand le défi le demande et autocollants au carnet. Les cinq ajustements d’équilibrage sont versionnés.                                                                                                                                                                 | [Catalogue et mesures](CAPRICES.md) · [Progression](../src/capriceProgress.ts)                                       |
| **Aventure classique**        | Douze vagues, renforts et cadeaux, King Snake à trois têtes et sa garde. Serpent ninja, sauterelle, œufs supplémentaires selon la vague et Spinosaure sont intégrés. Trois niveaux : Facile, Normal, Difficile. Les nouveaux départs utilisent la révision 13 : serpents marcheur, poison et hypnotiseur dès la vague 4, Diplodocus à recruter dès la vague 6, zombie et rhinocéros dès la vague 8. | [Révisions du moteur](../src/balanceRevision.ts) · [Bilan 0.41.0](archive/BILAN-0.41.0.md)                           |
| **Grande Expédition**         | Trois tableaux avec embranchements, haltes, cadeaux et reprise d’étape. Les nouveaux départs utilisent la v9, avec le rhinocéros et le zombie, Les Ponts Mouillés, Double Couronne et Serpents Vitaminés. Les anciennes expéditions suivent leur propre plan.                                                                                                                                       | [Tables des versions](../src/expeditionTuning.ts) · [Historique des lots](archive/BILAN-0.41.0.md)                   |
| **Aventure sans fin**         | Accessible après la victoire classique. Jouer au-delà du premier roi, choisir des cadeaux durables et conserver son record. Nouveaux départs en v8 et reprise des versions précédentes. Premier roi, choix du cadeau et reprise v3 validés par le parent sur un APK de test.                                                                                                                        | [Versions](../src/endless.ts) · [Recette S24](archive/BILAN-0.41.0.md#retour-s24--premier-roi-de-laventure-sans-fin) |
| **Classic Snake**             | Combat distinct débloqué en trouvant douze pommes en partie. Les pommes et le déblocage appartiennent au joueur local.                                                                                                                                                                                                                                                                              | [Bilan de livraison](archive/lots-2026-11/BILAN-BOSS-CACHE-LOT-3-2026-11-26.md) · [Règles](../src/hiddenBoss.ts)     |
| **Interface et illustration** | Accueil compact, favoris et catalogue, index des serpents, bouton Dangers, puces de voie, guides, pause unique, retours de pose et carapaces retravaillées. Français et anglais, avec les noms et annonces protégés du fils en français.                                                                                                                                                            | [Retours S24](archive/BILAN-RETOURS-S24-0.41.0.md) · [Direction artistique](../GAME_DESIGN.md#direction-artistique)  |
| **Joueurs et sauvegardes**    | Quatre joueurs locaux au plus, chacun avec sa progression et ses carnets. Reprise depuis le dernier camp préparé, fichier familial du joueur actif, aperçu et copie de secours avant remplacement. Protection des onglets qui jouent le même profil.                                                                                                                                                | [Architecture](ARCHITECTURE.md) · [Preuves](archive/BILAN-0.41.0.md)                                                 |
| **Compatibilité Voyage**      | La Grande Expédition remplace l’ancien Voyage pour les nouveaux départs. Un voyage ancien déjà commencé et admissible à la reprise reste terminable. Les anciens codes de départ pris en charge gardent leurs règles. Les anciens codes `VOYAGE-…` ont été retirés.                                                                                                                                 | [Porte de reprise](../src/ui/voyageDoor.ts) · [Ancien Voyage](VOYAGE.md)                                             |
| **Site et application**       | Le site sert les pages publiques FR/EN, la galerie des personnages et le soutien PayPal dans l’espace parents. L’encart AdSense est préparé et désactivé. Le paquet Android contient le jeu local et la confidentialité hors ligne.                                                                                                                                                                 | [Guide du site](SITE.md) · [Guide Android](ANDROID.md)                                                               |

## Ordre des prochains lots

Le site et l’application ne sont publiés que pour une mise à jour importante, depuis une même
étiquette Git (décision du parent du 13 décembre). Les tâches, leur responsable et leur critère
de fin sont dans [le backlog](BACKLOG.md).

1. **Finir la 0.44.0 de stabilisation** : attendre l’accord de Google pour le build 71, puis le mettre
   à jour par Google Play sur téléphone physique, sans perte de progression, et jouer un combat.
   [Recette native](ANDROID.md#recette-native-avant-envoi)
2. **Compléter le test fermé** : 12 testeurs, réponse de Google sur la classification et les
   visuels. [Procédure Play](publication/PLAY-CONSOLE.md)
3. **Finir la 0.45.0** : réponses du créateur, essai sur téléphone, fusion, puis publication groupée.
4. **Reprendre la voix du créateur, puis les vagues à thème**, après la 0.45.0.
5. **Cadrer Réveil Difficile avec le créateur** : étape, alliés déjà blessés, renforts et
   réessai, puis mesure et validation avant de coder. Les départs plus anciens gardent leurs
   règles. [Proposition d’origine](VOYAGE-LONG-PROPOSITION.md#les-noms-choisis-par-claude-le-20-novembre-provisoires)
6. **Entretenir la performance à partir de mesures.** Rejouer le démarrage, WebKit et les traces
   à graine fixe si un écart le justifie. [Audit du démarrage](archive/BILAN-0.41.0.md#audit-du-démarrage-android)

### Suivi indépendant du jeu

- **Communication.** [Plan, médias et mesure](publication/COMMUNICATION.md).
- **AdSense sur le Web.** Le parent conduit le réexamen. Toute diffusion exige son accord,
  l’approbation de Google et la recette de l’encart avec le traitement enfant.
  [Décision sur la publicité Web](publication/PUBLICITE-WEB-PROPOSITION.md)
- **Fréquentation du site.** Statistiques Infomaniak, ou GA4 à valider séparément avec sa
  confidentialité. [Guide du site](SITE.md)

## Idées en attente de décision

| Idée                                                       | Arbitrage actuel                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Rythme du sans-fin après le premier roi**                | Observer avant de retoucher. L’objectif du parent sur les vagues 7 à 12 du deuxième tour demande une preuve en partie. Les tanks restent soumis à un accord explicite avant toute modification. [Décision du parent](DECISIONS-2026-11-24.md#le-27-novembre--aventure-sans-fin)                                           |
| **Les Ensorcelés, La Grande Frousse et nouveaux pouvoirs** | Propositions à instruire une par une après Réveil Difficile. Chaque règle, son annonce et sa mesure doivent passer par le créateur et le parent. [Propositions](VOYAGE-LONG-PROPOSITION.md)                                                                                                                               |
| **Autres dinosaures et rôles complémentaires**             | Réserve d’idées du créateur. Le Spinosaure existe. Le jeu pierre-feuille-ciseaux attend un choix sur les nouvelles espèces et leur place. [Décision sur le Spinosaure](equilibrage/BILAN-REVISION-7.md)                                                                                                                   |
| **Quatrième voie et nouvelle campagne**                    | Projets reportés ou hors périmètre des lots actuels. Les garder en référence, sans les reconduire comme travaux promis. Les niveaux de difficulté et l’appel anticipé sont décidés le 13 décembre ([backlog 7](BACKLOG.md#7-nouveautés-décidées-le-13-décembre)). [Audit de novembre](archive/passation/AUDIT-2026-11.md) |
| **Autres langues du jeu**                                  | Français et anglais livrés. Toute traduction supplémentaire dépend d’un choix de langues et d’une recette des textes et du paysage.                                                                                                                                                                                       |
| **Achats, publicité Android, serveur et profils en ligne** | Hors du modèle actuel. L’ancien lot de monétisation Android est historique depuis le choix du jeu gratuit dans l’application. [Décision de monétisation](publication/MONETISATION.md)                                                                                                                                     |

## Maintenir ce plan

Garder ici l’état des versions, le dernier lot et l’ordre des suivants. Un lot fusionné tient en
une ligne du tableau ; son récit et ses mesures vont dans un bilan d’`archive/` ou
d’`equilibrage/`. Les plans précédents sont dans [l’historique documentaire](archive/README.md).
