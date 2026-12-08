# Marche à suivre dans la Play Console — pour le parent

Procédure pour l’application gratuite sans annonce ni achat intégré. Les intitulés
peuvent changer dans la Console. Le parent vérifie les informations et valide les
déclarations à partir du paquet exact. Le [plan actuel](../PLAN-ACTUEL.md) porte le
suivi de la piste et des versions.

## 1. Compte et identité

- Confirmer le **nom de développeur** et l'**adresse de contact publique** affichés sur la
  fiche. La politique publiée nomme un éditeur et une adresse (`src/i18n/privacyPolicy.ts`,
  `src/site.ts`) : vérifier que la Console dit la même chose.
- Confirmer le type de compte (personnel) et que la vérification d'identité est terminée.
- Puis renseigner `publisher` dans `configuration.json` (`name`, `email`, `accountType`,
  `accountVerified`). Rien n'y est inventé aujourd'hui.

## 2. Contenu de l'application (« App content » / « Contenu de l'application »)

| Rubrique                                               | Réponse proposée, à confirmer par le parent                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Règles de confidentialité                              | Vérifier l’URL publique et la mention de version par rapport au build proposé. [Confidentialité](CONFIDENTIALITE.md)                                                                                                                                                                                                                                                                                                  |
| Annonces                                               | « Non, mon application ne contient pas d'annonces. » L'encart du site Web ne fait pas partie de l'application                                                                                                                                                                                                                                                                                                         |
| Accès à l'application                                  | Tout est accessible sans identifiant ni compte. La question pour adulte avant l'export (une multiplication) n'est pas une connexion : la mentionner dans les instructions si la Console le demande                                                                                                                                                                                                                    |
| Public cible et contenu                                | **Décision du parent.** Le jeu vise les 6 à 10 ans ; les tranches de la Console sont plus larges (par exemple 6–8 et 9–12). Avec un public d'enfants, le programme Familles de Google s'applique. Ne pas cocher d'autres âges pour l'éviter                                                                                                                                                                           |
| Sécurité des données                                   | **À remplir par le parent**, après les vérifications du build exact : [SECURITE-DES-DONNEES-V2.md](SECURITE-DES-DONNEES-V2.md)                                                                                                                                                                                                                                                                                        |
| Classification du contenu                              | Questionnaire IARC, rempli honnêtement par le parent. Aucune note (PEGI ou autre) n'est présumée. Faits utiles : des alliés combattent des serpents, dessinés en pâte à modeler (aucun sang dans les textes ni le code ; à confirmer à l'écran) ; aucun échange entre joueurs, aucun chat ; aucun achat ni hasard payant ; aucune localisation ; un fichier peut être partagé par l'adulte vers une autre application |
| Applications d'actualité, santé, finance, gouvernement | Non concernée                                                                                                                                                                                                                                                                                                                                                                                                         |

Après chaque rubrique terminée, cocher le drapeau correspondant de `legal` dans
`configuration.json` (`dataSafetyCompleted`, `audienceApproved`, `iarcCompleted`), et y noter
`targetAgeGroups` et `contentRating` tels que la Console les donne.

### Relevé de la Console, 8 décembre 2026

- **Versions.** Build 67 (0.41.1) disponible sur la piste Alpha depuis le 7 décembre, dans cinq
  pays : Belgique, Canada, France, Luxembourg et Suisse. Le test interne est resté au build 63.
- **Test fermé.** 1 testeur inscrit sur les 12 exigés. La production est inactive.
- **Permissions du bundle 67.** `CHECK_LICENSE` et `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`,
  sans `INTERNET`. Le trafic de ce build n'a pas été mesuré.
- **Contact public.** `sulegnasdev@gmail.com`, confirmé par le parent ; le même sur le site et dans la
  politique de confidentialité.
- **Déclarations.** Aucune donnée collectée ni partagée, pas d'annonce, pas d'identifiant
  publicitaire, URL de confidentialité correcte.
- **Public cible.** Seule la tranche 9–12 est déclarée, alors que le jeu vise les 6 à 10 ans. Le
  parent voulait ajouter 6–8, mais la Console le refuse avec une note ESRB « 10 ans et plus ».
- **Classification.** Celle du 14 novembre donne PEGI 7 et ESRB 10 ans et plus. Un nouveau
  questionnaire, relu avec le parent, est parti à l'examen le 8 décembre : combats fréquents en
  plan éloigné contre des humains et des serpents, cadre fantastique, style enfantin, aucun sang,
  rien d'effrayant. Le résumé annonce PEGI 3 ; l'ESRB reste à 10 ans et plus, donc 6–8 reste
  bloqué.
- **Fiche.** Textes FR et EN, bannières, six captures de téléphone et deux de tablette par langue
  envoyés puis publiés par Google le 8 décembre. L'icône n'a pas changé. Le parent a choisi de
  signaler l'icône et les bannières comme créées avec l'IA, pas les captures.

## 3. Fiche principale

- Textes : `fiches.json`, brouillons FR, EN, DE et IT, dans les limites de Google Play. **À
  relire par un humain**, de préférence quelqu'un qui parle l'allemand et l'italien. Chaque
  fiche dit exactement que le jeu est en français et en anglais ; les fiches DE et IT disent
  en plus qu'il n'est pas traduit dans leur langue.
- Titres : « La Conquête des Serpents » en français, « Snake Attack TD » en anglais, comme dans
  le jeu et dans `android/app/src/main/res/values*/strings.xml`. Les fiches DE et IT
  proposent « Snake Attack TD », parce qu'un appareil allemand ou italien ouvre le jeu en
  anglais ; mais son lanceur y affiche « La Conquête des Serpents » (seules les ressources FR
  par défaut et EN existent). **Choix du parent.**
- Catégorie (Jeux, puis Stratégie ou Famille…) et adresse de contact : choix du parent.
- Images, refaites pour la version 0.41.1 : envoyer `assets/fr/` sur la fiche française et
  `assets/en/` sur la fiche anglaise (téléphone dans l'ordre des numéros, tablette, bannière
  `feature-1024x500.jpg`), et `assets/icon-512.png` comme icône. Les fiches DE et IT, si elles
  sont publiées, reprennent les images anglaises. Relire chaque image face à l'APK envoyé.
- Une fois relues : `status: "reviewed"` dans chaque fiche, puis `localizedCopiesReviewed` et
  `assetsApproved` à `true`. Le contrôle refuse une fiche encore en brouillon si la relecture
  est cochée.

## 4. Le build envoyé

- Construire l'AAB signé du build exact ([guide Android](../ANDROID.md)) ;
  vérifier la signature, le paquet, versionCode et versionName.
- Relever le **manifeste fusionné** (permissions) et le **trafic réseau** du build exact, au
  premier lancement, en partie, à l'export : voir [SECURITE-DES-DONNEES-V2.md](SECURITE-DES-DONNEES-V2.md).
- Essayer ce build sur un **téléphone physique** selon la
  [recette native](../ANDROID.md#recette-native-avant-envoi).
- Puis `signedAabVerified`, `mergedManifestAndTrafficReviewed` et `physicalAndroidPassed` à
  `true` dans `review`.

## 5. Test fermé puis accès à la production

Pour un compte **personnel créé après le 13 novembre 2023**, Google demande un
test fermé avec **au moins 12 testeurs inscrits pendant 14 jours sans interruption**
avant la demande d’accès à la production. [Exigences Google Play](https://support.google.com/googleplay/android-developer/answer/14151465?hl=fr) Google pose ensuite des questions sur le
test ; il peut refuser. Pas de testeurs payés ni de service « 12 testeurs »
([TESTEURS-ET-JOUEURS.md](../TESTEURS-ET-JOUEURS.md)). Quand c'est fait :
`closedTestCompleted` à `true`.

### Invitation prête à adapter — aucun envoi automatique

> Bonjour ! Nous préparons La Conquête des Serpents, un petit jeu de défense né d'un jeu sur
> papier inventé par un enfant. Nous cherchons des adultes pour le test fermé Android, avec
> leurs enfants s'ils le souhaitent, sous leur surveillance. Le jeu est gratuit, sans
> publicité et sans achat. Il faut rester inscrit pendant toute la durée demandée par Google.
> Si vous êtes partant, je vous envoie le lien d'inscription. Merci !

Envoyer ce message, lancer une piste ou demander la production : toujours une action du
parent.

## Lire le contrôle de préparation

`npm run store:check -- --draft` liste les erreurs et les preuves encore manquantes
dans le dossier du dépôt. Renseigner les champs à partir des justificatifs du build
et de la Console. Le [plan actuel](../PLAN-ACTUEL.md) indique l’ordre des opérations
restantes.

Sources : [inscription](https://support.google.com/googleplay/android-developer/answer/6112435),
[tests des nouveaux comptes](https://support.google.com/googleplay/android-developer/answer/14151465),
[images et fiches](https://support.google.com/googleplay/android-developer/answer/1078870),
[Sécurité des données](https://support.google.com/googleplay/android-developer/answer/10787469),
[Familles](https://support.google.com/googleplay/android-developer/answer/9893335). Relire les règles au moment de remplir la Console.
