# Backlog — 27 décembre 2026

Liste unique du travail ouvert, triée par priorité. Le [plan actuel](PLAN-ACTUEL.md) garde
l’état des versions et les preuves ; ce backlog dit quoi faire ensuite. Une ligne terminée
quitte le backlog et sa preuve rejoint le plan ou le bilan du lot.

## Règle de livraison

Décision du parent du 13 décembre : le site et l’application ne sont publiés que pour une
mise à jour importante. Entre deux versions, `main` reçoit les corrections et la
documentation sans publication. Une version porte une étiquette Git ; le site et l’AAB
partent de la même étiquette.

Légende : **P** parent, **C** créateur, **A** agent. Une ligne marquée P ou C attend une
action ou une décision de leur part.

## 1. Qualifier le build 70 (0.43.1)

| #   | Tâche                                                                                                                    | Qui | Terminé quand                                                   |
| --- | ------------------------------------------------------------------------------------------------------------------------ | --- | --------------------------------------------------------------- |
| 1.1 | Essai du build 70 sur Galaxy S24 et sur une tablette                                                                     | P   | Résultat noté par appareil dans le plan                         |
| 1.2 | Revérifier sur tablette l’affichage partiel des boutons signalé par le fils                                              | P A | Défaut reproduit et rattaché à un écran, ou écarté avec capture |
| 1.3 | Mise à jour Play 69 → 70 sans perte de progression, Noël affiché hors ligne                                              | P   | Progression intacte constatée après la mise à jour              |
| 1.4 | Consigner l’empreinte des AAB 67 et 70 et repasser les champs `review` de [la checklist](publication/configuration.json) | P A | Champs alignés sur les preuves du build 70                      |

## 2. Prochaine version importante

Le serpent rhinocéros est sur le site et attend le prochain AAB.

| #   | Tâche                                                                              | Qui | Terminé quand                      |
| --- | ---------------------------------------------------------------------------------- | --- | ---------------------------------- |
| 2.1 | Corriger les défauts trouvés en 1.1, 1.2 et pendant la séance des enfants (3.1)    | A   | Chaque correction a sa recette     |
| 2.2 | Essayer sur téléphone le Phaser allégé et les objectifs visibles (PR #247 et #248) | P   | Combat joué sur appareil physique  |
| 2.3 | Étiqueter la version, publier le site et construire l’AAB depuis la même étiquette | P A | Site et AAB servent le même commit |

## 3. Observer et décider avec la famille

| #   | Tâche                                                                                                                                                                       | Qui   | Terminé quand                                                       |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------- |
| 3.1 | Courte séance des enfants : Refuge, premier caprice, pont fermé, deuxième gardien, serpents vitaminés, zombie, rhinocéros, niveaux, vagues après le premier roi du sans-fin | P     | Chaque gêne rattachée à une version et une manipulation             |
| 3.2 | Cadrer Réveil Difficile : étape, alliés blessés, renforts, réessai ; mesurer au simulateur                                                                                  | C P A | Le créateur reconnaît son idée et valide règle et valeurs           |
| 3.3 | Rythme du sans-fin après le premier roi (vagues 7 à 12 du deuxième tour)                                                                                                    | P     | Preuve en partie avant toute retouche ; tanks seulement avec accord |

## 4. Google Play et site

| #   | Tâche                                                                            | Qui | Terminé quand                                                             |
| --- | -------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------- |
| 4.1 | Classification : réponse de Google au questionnaire (ESRB bloque la tranche 6–8) | P   | Contrôle de préparation au vert                                           |
| 4.2 | Testeurs Alpha : 3 inscrits sur 12 au 27 décembre                                | P   | 12 testeurs inscrits                                                      |
| 4.3 | Fiches DE et IT : brouillons à relire ou à abandonner                            | P   | Décision notée                                                            |
| 4.4 | Réexamen AdSense, puis recette de l’encart si Google approuve                    | P A | [Décision publicité Web](publication/PUBLICITE-WEB-PROPOSITION.md) suivie |
| 4.5 | Fréquentation du site : statistiques Infomaniak, ou GA4 à valider séparément     | P   | Option choisie                                                            |

## 5. Communication

| #   | Tâche                                                                                                                  | Qui | Terminé quand                                                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------- |
| 5.1 | Comprendre pourquoi deux vidéos restent à 0 vue : le Short zombie (YouTube, 20 décembre) et Noël (TikTok, 23 décembre) | P A | Cause trouvée, ou vidéos suivantes vues normalement                                |
| 5.2 | Relevé du 5 janvier, comparé à celui du 22 décembre                                                                    | A   | [Suivi de communication](publication/COMMUNICATION.md#point-du-27-décembre) à jour |

## 6. Technique, sans urgence

| #   | Tâche                                                                                 | Qui | Terminé quand                                                                  |
| --- | ------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------ |
| 6.1 | `npm audit` : `plist` 3 via l’outil de ligne de commande de Capacitor, hors jeu livré | A   | Capacitor passe à `plist` 5.0.1 ou plus                                        |
| 6.2 | Performance : rejouer démarrage, WebKit et traces à graine fixe si un écart apparaît  | A   | Mesure comparée au [bilan](archive/BILAN-0.41.0.md#audit-du-démarrage-android) |

## 7. Nouveautés décidées le 13 décembre

Le parent a répondu oui ou non à dix propositions. Elles arrivent dans des versions
importantes ; chaque règle ou valeur est mesurée sur le vrai moteur, puis validée par le parent
(et par le créateur quand l’idée est la sienne) avant d’être codée dans une nouvelle version de
mode. Les parties commencées gardent leurs règles.

| #   | Nouveauté                                                                                                                                                                                                                      | Qui   | Version visée   | Terminé quand                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | --------------- | ------------------------------------------------------------------- |
| 7.1 | **Thèmes saisonniers par date**. Noël est livré sur le site et sur Android. Restent les autres saisons                                                                                                                         | A P   | à fixer         | Le thème suit la date locale au lancement, même hors ligne.         |
| 7.2 | **Réveil Difficile** : fiche de questions pour le créateur, mesure au simulateur, puis règle validée (voir 3.2)                                                                                                                | C P A | à fixer         | Défi jouable, reconnu par le créateur                               |
| 7.4 | **Appel anticipé de la vague** : un bouton pendant la vague fait venir la suivante contre un bonus de pièces mesuré et versionné                                                                                               | P A   | à fixer         | Bonus validé, bouton lisible à 780×360                              |
| 7.5 | **Sans-fin, vagues à thème après le premier roi** (ninjas, volants, œufs…), annoncées ; objectif « vagues 7 à 12 menaçantes » non atteint dans les quatre essais du 23 décembre, à garder ou à sortir du lot ; tanks inchangés | P A   | 0.44.0          | Bandes choisies avec le créateur, mesurées, puis essayées en partie |
| 7.6 | **Atelier du créateur** : un dessin du fils devient une figurine pâte à modeler (dépense Magnific accordée à chaque fois), mention « Inventé par le créateur » sans prénom                                                     | C P A | une par version | Création jouable, validée par le créateur                           |
| 7.7 | **Voix du créateur** : le fils enregistre quelques annonces (« KSSS », arrivée de King Snake, caprices), avec un réglage pour les couper                                                                                       | C P A | 0.44.0          | Voix intégrées, coupables, accord du parent sur leur diffusion      |
| 7.8 | **Défis suivants de l’Expédition**, un par version avec le créateur : Les Ensorcelés, La Grande Frousse, Le Tunnel Secret, Écailles d’Acier, Serpents Fantômes (noms provisoires)                                              | C P A | une par version | Chaque défi reconnu par le créateur                                 |
| 7.9 | **Nouveaux dinosaures et pierre-feuille-ciseaux**, par l’atelier du créateur ; le Spinosaure reste la meilleure unité                                                                                                          | C P A | après 7.6       | Une espèce à la fois, rôle mesuré                                   |

Livrés et sortis de cette liste : le serpent zombie et les trois niveaux ([plan](PLAN-ACTUEL.md#livré-depuis-le-16-décembre)).

Refusé le 13 décembre : le code pour partager une expédition.

## Idées en attente de décision

Elles ne sont pas des travaux promis. Leur arbitrage est dans le
[plan actuel](PLAN-ACTUEL.md#idées-en-attente-de-décision) : quatrième voie et nouvelle
campagne, autres langues, achats et profils en ligne.
