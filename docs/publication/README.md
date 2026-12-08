# Dossier Google Play — préparation, pas une publication

Ce dossier sert à préparer la fiche du paquet `com.conqueteserpents.famille`.
L’application est gratuite, hors ligne, sans publicité ni achat intégré.
Le [plan actuel](../PLAN-ACTUEL.md) donne le dernier build attesté et les travaux
encore ouverts. Le [guide Android](../ANDROID.md) décrit la construction et
la qualification du bundle signé.

## Utiliser ce dossier

```sh
npm run store:check -- --draft
npm run store:check
```

`store:check` (`scripts/play-preflight.mjs` → `deploy/publicationInputs.ts` →
`deploy/playReadiness.ts`) relit `configuration.json`, `fiches.json`, `captures.json`, les
images, `package.json` et les fichiers Android du dépôt. Il écrit
`reports/store-preparation.json`.

- **Erreur** (le contrôle échoue, même en brouillon) : un SDK publicitaire, de facturation ou
  de mesure dans ce que l'application embarque ; un modèle qui annonce de la publicité, des
  achats, un abonnement ou un compte ; des modules natifs ou une permission INTERNET qui ne
  correspondent pas à la configuration ; une version, une URL de confidentialité ou des
  langues fausses ; une fiche qui annonce le jeu dans une seule langue, dépasse une limite de
  Google Play (titre 30, courte 80, longue 4000 caractères) ou parle d'apparences payantes ;
  une capture dont le chemin sort du dossier, dont l'empreinte ou le format ne correspond
  pas.
- **À faire** (TODO, toléré par `--draft`, bloquant sans lui) : tout ce qui demande un humain
  ou le build exact. La liste est dans [PLAY-CONSOLE.md](PLAY-CONSOLE.md).
- `automaticPublicationAuthorized` vaut toujours `false`. Une coche verte n'est pas une
  autorisation : c'est le parent qui publie, dans la Console.

Le contrôle lit les fichiers du dépôt, pas l'AAB envoyé : ni le manifeste fusionné, ni le
trafic réseau, ni ce que Google ajoute à la distribution. C'est pour cela que ces points
restent à faire à la main.

## Produire les visuels du build exact

Relancer la capture depuis le commit du build à présenter, puis relire les images
face à l’application. Le contrôle repère les captures d’une autre version avec
`assets.stale`.

```sh
npm run build
npm run store:captures
```

La commande refait tout `assets/` : par langue (`fr`, `en`), six vues de téléphone, deux vues
de tablette et la bannière, plus l'icône 512×512 commune. Les camps sont atteints par le vrai
moteur (`scripts/lib/played-camps.mjs`). Les vues de téléphone montrent l'écran entier sous
une accroche, écrite dans `captions` de `fiches.json` et à relire avec la fiche.

Puis relancer `npm run store:check -- --draft` et relire les images face à l'APK.
`npm run store:dossier` régénère `index.html`, la page de relecture du dossier. Sous Windows,
cloner en fins de ligne LF (`git config core.autocrlf false`) : sinon le build dépasse son
budget HTML et les empreintes changent.

## Contenu

- [PLAY-CONSOLE.md](PLAY-CONSOLE.md) : ce que le parent remplit dans la Console, étape par
  étape, et ce qui reste à faire.
- [SECURITE-DES-DONNEES-V2.md](SECURITE-DES-DONNEES-V2.md) : réponses prudentes proposées pour
  le formulaire « Sécurité des données », et ce qu'il faut vérifier sur le build exact avant
  de les donner.
- [CONFIDENTIALITE.md](CONFIDENTIALITE.md) : la politique publiée, ce qu'elle dit de
  l'application, et la cohérence à garder avec la fiche.
- `configuration.json` : la checklist (schéma 2). Ce qui n'est pas prouvé dans le dépôt reste
  `null` ou `false` : identité de l'éditeur sur Play, public cible, classification IARC.
- `fiches.json` : fiches FR et EN validées par le parent (`reviewed`), DE et IT en **brouillon** (`draft-not-reviewed`).
- `captures.json` et `assets/` : images du jeu en FR et EN, mesures et empreintes (0.41.1).
- `sources.json`, `sources-etape-4.json` : pages Google consultées en novembre 2026, pour
  l'ancien modèle. À reconsulter au moment de remplir la Console.
- [PUBLICITE-WEB-PROPOSITION.md](PUBLICITE-WEB-PROPOSITION.md),
  [SOUTIEN-WEB-PAYPAL-PROPOSITION.md](SOUTIEN-WEB-PAYPAL-PROPOSITION.md) : le site Web
  seulement.
- [MONETISATION.md](MONETISATION.md) et [SECURITE-DES-DONNEES-V1.md](SECURITE-DES-DONNEES-V1.md) :
  **historiques**, modèle abandonné le 18 novembre 2026 (publicité entre missions, achats).

## Ressources graphiques

Les originaux restent dans `../resources-2026-11/`, avec leurs empreintes. L'icône retenue est
la création Magnific s7XROQSl8e, source 2048×2048 ; ses dérivés (lanceur Android, export
512×512 sans coins blancs) sont décrits dans
[resources/android-icon/README.md](../../resources/android-icon/README.md). Son style pâte à
modeler / papier mâché fait foi. Aucune génération d'images payante n'est nécessaire pour
refaire les captures, qui viennent du jeu lui-même.
