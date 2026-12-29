# Backlog — 29 décembre 2026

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

## 1. Publier la 0.44.0 de stabilisation

Décision du parent du 29 décembre : publier le contenu actuel de `main`, rhinocéros compris, avant
d’ouvrir le lot des quatre créations. Le build 70 n’est plus qualifié à part ; ses essais se font sur
la version candidate. La candidate est prête : [bilan et notes de version](archive/BILAN-0.44.0.md).

| #   | Tâche                                                                                                                                                   | Qui | Terminé quand                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ----------------------------------------------------- |
| 1.2 | Essayer la candidate sur Galaxy S24 : mise à jour sans perte de progression, un combat joué avec le Phaser allégé, objectifs visibles (PR #247 et #248) | P   | Résultat noté dans le plan                            |
| 1.3 | Affichage partiel des boutons sur tablette : non signalé dans le retour du 29 décembre. À rouvrir s’il revient                                          | P A | Sans suite si rien n’est signalé avant la publication |
| 1.4 | Étiqueter, publier le site et construire l’AAB depuis la même étiquette                                                                                 | P A | Site et AAB servent le même commit                    |
| 1.5 | Consigner l’empreinte des AAB 67 et 0.44.0 et repasser les champs `review` de [la checklist](publication/configuration.json)                            | P A | Champs alignés sur les preuves de la 0.44.0           |

## 2. Cadrer la 0.45.0 : quatre créations

Le Diplodocus allié et les serpents poison, hypnotiseur et marcheur sortent ensemble. Les
figurines sont prêtes. Rien n’est codé avant 2.3.

| #   | Tâche                                                                                                                                   | Qui   | Terminé quand                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------------------------- |
| 2.1 | Recueillir le pouvoir de chaque création avec les mots du créateur                                                                      | C P   | Une phrase du créateur par création   |
| 2.2 | Écrire les règles et choisir les vagues et les modes. En Aventure classique, plus aucun serpent simple n’est remplaçable dès la vague 8 | C P A | Fiche de règles validée par le parent |
| 2.3 | Mesurer chaque création seule, puis les quatre ensemble, sur le vrai moteur                                                             | P A   | Valeurs acceptées par le parent       |

## 3. Observer et décider avec la famille

| #   | Tâche                                                                                                                                                                          | Qui   | Terminé quand                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | ------------------------------------------------------------------- |
| 3.1 | Le créateur a beaucoup joué à la 0.43.1 sur Android et sur le site et tout lui va (rapporté par le parent le 29 décembre). Observer les prochaines nouveautés de la même façon | P     | Chaque gêne rattachée à une version et une manipulation             |
| 3.2 | Cadrer Réveil Difficile : étape, alliés blessés, renforts, réessai ; mesurer au simulateur                                                                                     | C P A | Le créateur reconnaît son idée et valide règle et valeurs           |
| 3.3 | Rythme du sans-fin après le premier roi (vagues 7 à 12 du deuxième tour)                                                                                                       | P     | Preuve en partie avant toute retouche ; tanks seulement avec accord |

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

| #   | Tâche                                                                                                                                   | Qui | Terminé quand                                                                  |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------ |
| 6.1 | `npm audit` : `plist` 3 via l’outil de ligne de commande de Capacitor, hors jeu livré                                                   | A   | Capacitor passe à `plist` 5.0.1 ou plus                                        |
| 6.2 | Performance : rejouer démarrage, WebKit et traces à graine fixe si un écart apparaît                                                    | A   | Mesure comparée au [bilan](archive/BILAN-0.41.0.md#audit-du-démarrage-android) |
| 6.3 | Au premier affichage du camp sur téléphone, « CRISTAL 100 % » dépasse parfois de sa plaque. Vu sur les builds 70 et 71, se corrige seul | A   | Plaque et texte alignés dès le premier affichage                               |
| 6.4 | Alerte Pillow (outil d’images hors jeu livré, fonction visée non utilisée)                                                              | A   | Version corrigée publiée et reprise dans `requirements-art.txt`                |

## 7. Nouveautés décidées le 13 décembre

Le parent a répondu oui ou non à dix propositions. Elles arrivent dans des versions
importantes ; chaque règle ou valeur est mesurée sur le vrai moteur, puis validée par le parent
(et par le créateur quand l’idée est la sienne) avant d’être codée dans une nouvelle version de
mode. Les parties commencées gardent leurs règles.

| #   | Nouveauté                                                                                                                                                                                                                      | Qui   | Version visée                          | Terminé quand                                                       |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----- | -------------------------------------- | ------------------------------------------------------------------- |
| 7.1 | **Thèmes saisonniers par date**. Noël est livré sur le site et sur Android. Restent les autres saisons                                                                                                                         | A P   | à fixer                                | Le thème suit la date locale au lancement, même hors ligne.         |
| 7.2 | **Réveil Difficile** : fiche de questions pour le créateur, mesure au simulateur, puis règle validée (voir 3.2)                                                                                                                | C P A | à fixer                                | Défi jouable, reconnu par le créateur                               |
| 7.4 | **Appel anticipé de la vague** : un bouton pendant la vague fait venir la suivante contre un bonus de pièces mesuré et versionné                                                                                               | P A   | à fixer                                | Bonus validé, bouton lisible à 780×360                              |
| 7.5 | **Sans-fin, vagues à thème après le premier roi** (ninjas, volants, œufs…), annoncées ; objectif « vagues 7 à 12 menaçantes » non atteint dans les quatre essais du 23 décembre, à garder ou à sortir du lot ; tanks inchangés | P A   | après la 0.45.0                        | Bandes choisies avec le créateur, mesurées, puis essayées en partie |
| 7.6 | **Atelier du créateur** : un dessin du fils devient une figurine pâte à modeler (dépense Magnific accordée à chaque fois), mention « Inventé par le créateur » sans prénom                                                     | C P A | quatre en 0.45.0, puis une par version | Création jouable, validée par le créateur                           |
| 7.7 | **Voix du créateur** : le fils enregistre quelques annonces (« KSSS », arrivée de King Snake, caprices), avec un réglage pour les couper                                                                                       | C P A | après la 0.45.0                        | Voix intégrées, coupables, accord du parent sur leur diffusion      |
| 7.8 | **Défis suivants de l’Expédition**, un par version avec le créateur : Les Ensorcelés, La Grande Frousse, Le Tunnel Secret, Écailles d’Acier, Serpents Fantômes (noms provisoires)                                              | C P A | une par version                        | Chaque défi reconnu par le créateur                                 |
| 7.9 | **Nouveaux dinosaures et pierre-feuille-ciseaux**, par l’atelier du créateur ; le Spinosaure reste la meilleure unité                                                                                                          | C P A | Diplodocus en 0.45.0                   | Une espèce à la fois, rôle mesuré                                   |

Livrés et sortis de cette liste : le serpent zombie et les trois niveaux ([plan](PLAN-ACTUEL.md#livré-depuis-le-16-décembre)).

Refusé le 13 décembre : le code pour partager une expédition.

## Idées en attente de décision

Elles ne sont pas des travaux promis. Leur arbitrage est dans le
[plan actuel](PLAN-ACTUEL.md#idées-en-attente-de-décision) : quatrième voie et nouvelle
campagne, autres langues, achats et profils en ligne.
