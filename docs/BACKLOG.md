# Backlog — 13 décembre 2026

Liste unique du travail ouvert, triée par priorité. Le [plan actuel](PLAN-ACTUEL.md) garde
l’état des versions et les preuves ; ce backlog dit quoi faire ensuite. Une ligne terminée
quitte le backlog et sa preuve rejoint le plan ou le bilan du lot.

## Règle de livraison

Décision du parent du 13 décembre : le site et l’application ne sont publiés que pour une
mise à jour importante. Entre deux versions, `main` reçoit les corrections et la
documentation sans publication. Une version porte une étiquette Git ; le site et l’AAB
partent de la même étiquette. Le retrait du thème de Noël rejoint la prochaine version.

Légende : **P** parent, **C** créateur, **A** agent. Une ligne marquée P ou C attend une
action ou une décision de leur part.

## 1. Qualifier le build 68 (0.42.0)

| #   | Tâche                                                                                                               | Qui | Terminé quand                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------- |
| 1.1 | Essai natif de l’AAB 68 (APK de test) sur Galaxy S24 et sur une tablette                                            | P   | Résultat noté par appareil dans le plan                         |
| 1.2 | Revérifier sur tablette l’affichage partiel des boutons signalé par le fils                                         | P A | Défaut reproduit et rattaché à un écran, ou écarté avec capture |
| 1.3 | Envoyer l’AAB 68 sur la piste Alpha                                                                                 | P   | Build 68 lu dans la Console                                     |
| 1.4 | Mise à jour Play 67 → 68 sans perte de progression                                                                  | P   | Progression intacte constatée après la mise à jour              |
| 1.5 | Consigner l’empreinte de l’AAB 67 et repasser les champs `review` de [la checklist](publication/configuration.json) | P A | Champs alignés sur les preuves du build 68                      |
| 1.6 | Refaire les captures de la fiche Play depuis la 0.42.0 et les faire valider                                         | A P | Captures validées par le parent et publiées                     |

## 2. Prochaine version importante (0.42.1 / build 69)

À ouvrir seulement quand un défaut trouvé en jouant le justifie, ou début janvier pour Noël.

| #   | Tâche                                                                                                                                                              | Qui | Terminé quand                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --- | -------------------------------------------- |
| 2.1 | Corriger les défauts trouvés en 1.1, 1.2 et pendant la séance des enfants (3.1)                                                                                    | A   | Chaque correction a sa recette               |
| 2.2 | Retirer le thème de Noël : les quatre étapes de [la provenance](../public/assets/illustrated/PROVENANCE-NOEL-2026-12-13.md), dont la recette `mission-journey-033` | A   | Site servi sans neige ni bonnet              |
| 2.3 | Réduire le retrait de Noël à une seule bascule pour l’an prochain, et exclure les copies `-noel` du paquet Android                                                 | A   | Une constante active ou retire tout le thème |
| 2.4 | Étiqueter la version, publier le site et construire l’AAB 69 depuis la même étiquette                                                                              | P A | Site et AAB servent le même commit           |

## 3. Observer et décider avec la famille

| #   | Tâche                                                                                                                                          | Qui   | Terminé quand                                                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------- |
| 3.1 | Courte séance des enfants : Refuge, premier caprice, pont fermé, deuxième gardien, serpents vitaminés, vagues après le premier roi du sans-fin | P     | Chaque gêne rattachée à une version et une manipulation             |
| 3.2 | Cadrer Réveil Difficile : étape, alliés blessés, renforts, réessai ; mesurer au simulateur                                                     | C P A | Le créateur reconnaît son idée et valide règle et valeurs           |
| 3.3 | Rythme du sans-fin après le premier roi (vagues 7 à 12 du deuxième tour)                                                                       | P     | Preuve en partie avant toute retouche ; tanks seulement avec accord |

## 4. Google Play et site

| #   | Tâche                                                                            | Qui | Terminé quand                                                             |
| --- | -------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------- |
| 4.1 | Classification : réponse de Google au questionnaire (ESRB bloque la tranche 6–8) | P   | Contrôle de préparation au vert                                           |
| 4.2 | Testeurs Alpha : 1 inscrit sur 12                                                | P   | 12 testeurs inscrits                                                      |
| 4.3 | Fiches DE et IT : brouillons à relire ou à abandonner                            | P   | Décision notée                                                            |
| 4.4 | Réexamen AdSense, puis recette de l’encart si Google approuve                    | P A | [Décision publicité Web](publication/PUBLICITE-WEB-PROPOSITION.md) suivie |
| 4.5 | Fréquentation du site : statistiques Infomaniak, ou GA4 à valider séparément     | P   | Option choisie                                                            |

## 5. Communication

| #   | Tâche                                                                    | Qui | Terminé quand                                                |
| --- | ------------------------------------------------------------------------ | --- | ------------------------------------------------------------ |
| 5.1 | Écouter le master de Noël V2 sur téléphone, puis l’importer en brouillon | P   | Short de Noël publié ou abandonné                            |
| 5.2 | Short anglais en brouillon ; relevé YouTube à 72 h du Short français     | P A | [Plan de communication](publication/COMMUNICATION.md) à jour |

## 6. Technique, sans urgence

| #   | Tâche                                                                                | Qui | Terminé quand                                                          |
| --- | ------------------------------------------------------------------------------------ | --- | ---------------------------------------------------------------------- |
| 6.1 | `npm audit` : `tar` 7 via l’outil de ligne de commande de Capacitor, hors jeu livré  | A   | Capacitor passe à `tar` 8                                              |
| 6.2 | Performance : rejouer démarrage, WebKit et traces à graine fixe si un écart apparaît | A   | Mesure comparée au [bilan](BILAN-0.41.0.md#audit-du-démarrage-android) |

## 7. Nouveautés décidées le 13 décembre

Le parent a répondu oui ou non à dix propositions. Elles arrivent après la qualification du
build 68, dans des versions importantes ; chaque règle ou valeur est mesurée sur le vrai moteur,
puis validée par le parent (et par le créateur quand l’idée est la sienne) avant d’être codée
dans une nouvelle version de mode. Les parties commencées gardent leurs règles.

| #   | Nouveauté                                                                                                                                                                         | Qui   | Version visée   | Terminé quand                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- | --------------------------------------------------------------------- |
| 7.1 | **Thèmes saisonniers par date** : Noël du 1er décembre au 6 janvier, d’autres saisons plus tard ; site seulement. Remplace 2.2 et 2.3                                             | A P   | 0.42.1          | Le thème s’allume et s’éteint seul, sans nouvelle publication         |
| 7.2 | **Réveil Difficile** : fiche de questions pour le créateur, mesure au simulateur, puis règle validée (voir 3.2)                                                                   | C P A | 0.43.0          | Défi jouable, reconnu par le créateur                                 |
| 7.3 | **Trois niveaux : Facile (le jeu actuel), Normal et Difficile**, dans les modes où c’est possible ; Normal et Difficile mesurés avant d’être proposés                             | P A   | 0.43.0          | Niveau choisi au départ, valeurs validées, anciennes parties intactes |
| 7.4 | **Appel anticipé de la vague** : un bouton pendant la vague fait venir la suivante contre un bonus de pièces mesuré et versionné                                                  | P A   | 0.43.0          | Bonus validé, bouton lisible à 780×360                                |
| 7.5 | **Sans-fin, vagues à thème après le premier roi** (ninjas, volants, œufs…), annoncées ; viser l’objectif « vagues 7 à 12 menaçantes » sans toucher aux tanks                      | P A   | 0.44.0          | Objectif atteint au simulateur, puis confirmé en partie               |
| 7.6 | **Atelier du créateur** : un dessin du fils devient une figurine pâte à modeler (dépense Magnific accordée à chaque fois), mention « Inventé par le créateur » sans prénom        | C P A | une par version | Création jouable, validée par le créateur                             |
| 7.7 | **Voix du créateur** : le fils enregistre quelques annonces (« KSSS », arrivée de King Snake, caprices), avec un réglage pour les couper                                          | C P A | 0.44.0          | Voix intégrées, coupables, accord du parent sur leur diffusion        |
| 7.8 | **Défis suivants de l’Expédition**, un par version avec le créateur : Les Ensorcelés, La Grande Frousse, Le Tunnel Secret, Écailles d’Acier, Serpents Fantômes (noms provisoires) | C P A | une par version | Chaque défi reconnu par le créateur                                   |
| 7.9 | **Nouveaux dinosaures et pierre-feuille-ciseaux**, par l’atelier du créateur ; le Spinosaure reste la meilleure unité                                                             | C P A | après 7.6       | Une espèce à la fois, rôle mesuré                                     |

Pour que Noël s’éteigne seul cette année, 7.1 doit être en ligne avant le 6 janvier ; sinon le
retrait de 2.2 se fait à la main et 7.1 sert à partir de décembre 2027.

Refusé le 13 décembre : le code pour partager une expédition.

## Idées en attente de décision

Elles ne sont pas des travaux promis. Leur arbitrage est dans le
[plan actuel](PLAN-ACTUEL.md#idées-en-attente-de-décision) : quatrième voie et nouvelle
campagne, autres langues, achats et profils en ligne.
