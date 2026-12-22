# Guide Android

Le jeu Android s’exécute hors ligne dans la WebView de Capacitor, en paysage. Le
paquet Play est `com.conqueteserpents.famille`. Les fichiers du jeu, les polices
et la confidentialité FR/EN sont embarqués. Le contrôle du paquet exclut les
pages publiques, le lien de soutien et la publicité du site.
[Configuration Capacitor](../capacitor.config.ts) · [Manifeste](../android/app/src/main/AndroidManifest.xml)

L’état du build distribué et de sa recette figure dans le [plan actuel](PLAN-ACTUEL.md).
Les livraisons et essais antérieurs sont conservés dans
[l’intégralité du guide au 6 décembre 2026](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/docs/ANDROID.md).

## Prérequis

| Outil ou réglage           | Valeur et source                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node et dépendances        | Node 24.x, puis `npm ci`. Capacitor Core, CLI et Android sont verrouillés en 8.6.0. [Node](../.nvmrc) · [Verrou npm](../package-lock.json)                                                                                                                                                                                                      |
| Java                       | JDK 21 complet, sélectionné par `JAVA_HOME`. [Configuration Java générée par Capacitor](../android/app/capacitor.build.gradle)                                                                                                                                                                                                                  |
| Android SDK                | Platform API 36 et Build Tools 36.0.0. Indiquer le SDK dans `ANDROID_HOME`. Le script de publication accepte aussi `ANDROID_SDK_ROOT` et utilise la version stable la plus récente des Build Tools installés. Installer Platform Tools pour `adb`. [SDK](../android/variables.gradle) · [Script de publication](../scripts/android-package.mjs) |
| Gradle                     | Wrapper 8.14.3, Android Gradle Plugin 8.13.0. Le wrapper récupère ses dépendances à la première construction. [Wrapper](../android/gradle/wrapper/gradle-wrapper.properties) · [Plugin Gradle](../android/build.gradle)                                                                                                                         |
| Android Studio, facultatif | Otter 2025.2.1 ou plus récent, avec le JDK 21 sélectionné pour Gradle. [Environnement Capacitor 8](https://github.com/ionic-team/capacitor-docs/blob/main/versioned_docs/version-v8/main/getting-started/environment-setup.md)                                                                                                                  |
| Appareil                   | SDK minimum 24, compilation et cible 36, WebView 108 minimum. [SDK](../android/variables.gradle) · [WebView](../deploy/androidWebView.ts)                                                                                                                                                                                                       |
| Recette navigateur         | `npx playwright install chromium` après `npm ci`. La construction signée utilise les recettes navigateur. [Script de publication](../scripts/android-package.mjs)                                                                                                                                                                               |

## Construire les fichiers de jeu et l’APK d’essai

Lancer les commandes depuis la racine du dépôt.

| Commande                    | Sortie                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `npm run build`             | Site public dans `dist/`.                                                                                             |
| `npm run build:android`     | Contenu Android seul dans `dist-android/`, contrôlé à la construction.                                                |
| `npm run android:sync`      | Reconstruit `dist-android/`, synchronise Capacitor et compare le résultat dans `android/app/src/main/assets/public/`. |
| `npm run android:open`      | Ouvre le projet natif dans Android Studio. Synchroniser avant d’y lancer une version à jour du jeu.                   |
| `npm run android:apk:debug` | Reconstruit, synchronise et assemble `artifacts/android/conquete-serpents-v<version>-debug.apk`.                      |

`npx cap sync android` seul recopie le dernier `dist-android/` déjà construit.
Le projet natif `android/` est suivi dans Git.
[Commandes npm](../package.json) · [Contrôle de synchronisation](../scripts/check-android-sync.mjs)

L’APK **Serpents (test)** porte l’identifiant `com.conqueteserpents.famille.test`
et le suffixe de version `-test`. Il cohabite avec la version Play et conserve
ses propres sauvegardes. Pour un essai famille sans compteur, fixer
`SERPENTS_PERF=0` avant la commande debug. Le compteur est activé par défaut dans
ce script. Vérifier la connexion avec `adb devices`, puis installer avec
`adb install -r <fichier.apk>` sur la cible de test.
[Script debug](../scripts/android-debug.mjs) · [Variantes Gradle](../android/app/build.gradle)

## Livraison reproductible

Construire depuis un commit propre. Pour une nouvelle livraison Play, choisir
un `versionCode` supérieur au dernier code déjà utilisé dans Play Console.
Garder `versionName` aligné avec `package.json` et `package-lock.json`, puis
reporter la version et le code dans `POLICY_APP`.
[Version native](../android/app/build.gradle) · [Politique embarquée](../src/i18n/privacyPolicy.ts)

Renseigner en privé `SERPENTS_UPLOAD_KEYSTORE`, `SERPENTS_UPLOAD_KEY_ALIAS`,
`SERPENTS_UPLOAD_STORE_PASSWORD` et, si différent, `SERPENTS_UPLOAD_KEY_PASSWORD`.
Garder le keystore et ses mots de passe hors du dépôt, des journaux partagés
et des livrables. Le script vérifie le certificat d’envoi d’origine.

```sh
npm ci
npx playwright install chromium
npm run android:package
```

Le script joue `verify`, la recette navigateur, les contrôles de signatures
et la recette hors ligne du paquet Android. Il synchronise les fichiers,
construit le release avec R8, signe le bundle puis en dérive un APK universel
avec bundletool. Il vérifie les signatures, les versions, le manifeste, le
mapping et les fichiers embarqués dans les deux paquets. Le manifeste fusionné
ne demande que la permission privée AndroidX et exclut `INTERNET`.
[Script de publication](../scripts/android-package.mjs) · [Contrôles Android](../deploy/androidDistribution.ts)

Le dossier de sortie est `artifacts/android/conquete-serpents-v<version>-build<code>/`.
Un dossier déjà présent est refusé. `SERPENTS_RELEASE_DIR` permet de choisir une
nouvelle destination et `SERPENTS_GRADLE_OFFLINE=1` de passer Gradle hors réseau
lorsque ses dépendances sont en cache.

| Fichier                                                         | Usage                                                                                           |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `*-play.aab`                                                    | Bundle signé à importer dans Play Console après recette native.                                 |
| `*-release.apk`                                                 | APK universel du même bundle, signé avec la clé d’envoi, pour la recette sur une cible dédiée.  |
| `*-mapping.txt`                                                 | Correspondances R8, également intégrées à l’AAB.                                                |
| `SHA256SUMS.txt`, `release-report.json`, `android-manifest.xml` | Empreintes, source exacte, contrôles de construction et manifeste à archiver avec la livraison. |

Dans le cloud, exécuter les mêmes scripts sur un environnement muni du JDK et
du SDK. Le workflow GitHub **Verify game** contrôle le paquet Web Android et
ses scénarios hors ligne, ainsi que le code de vérification des signatures.
La compilation et la signature natives se font par les commandes ci-dessus.
La mise en ligne du site est une opération distincte.
[CI](../.github/workflows/check.yml) · [Publication du site](SITE.md) · [Play Console](publication/PLAY-CONSOLE.md)

## Recette native avant envoi

Google Play App Signing signe les installations Play avec son certificat
d’application. Comparer les certificats avant une mise à jour. Tester avec
deux APK de même signature sur une cible dédiée ou par la piste Play autorisée.
En cas d’incompatibilité, conserver l’installation familiale et ses données.
Le même principe s’applique à deux APK debug construits avec des clés différentes.
[Signature Android](https://developer.android.com/studio/publish/app-signing)

1. Vérifier les empreintes et le commit du rapport. Installer et lancer
   l’APK de publication optimisé sur un appareil dédié ou un émulateur accéléré.
2. Démarrer à froid en mode avion. Ouvrir l’accueil et la confidentialité
   FR/EN, jouer une vague en paysage, vérifier les marges, la pause et Retour.
3. Forcer l’arrêt et reprendre le camp. Pour qualifier une mise à jour,
   comparer les joueurs, les pièces et la progression avant et après.
4. Dans un profil de test, essayer l’export familial après la question adulte
   puis réimporter le fichier. Noter l’appareil, Android, la WebView, le code
   installé et le résultat dans le dossier de recette.

Le rapport de construction laisse la qualification native ouverte jusqu’à cet
essai. Le [protocole détaillé du build 65](archive/ANDROID-BUILD-65.md#contrôles-natifs)
donne les cas utiles pour le partage et les sauvegardes.

## Build 66 — livraison Play

Le 29 novembre 2026, l’AAB **0.41.0 / 66** a été compilé dans le cloud depuis
`87bee2d99bc75afcde26bee8211e93d335ce3520`, dont le parent `9f39d9c` correspond
au site alors publié. Le build a passé 1 109 tests unitaires, la recette
navigateur et 15 contrôles Android hors ligne. Bundletool a validé l’AAB.
Les 178 fichiers Web embarqués correspondent à la cible Android. Le manifeste
confirme les SDK 24 et 36 et l’absence d’`INTERNET`. Le mapping R8 est embarqué.

Le parent a signé le bundle avec la clé d’envoi d’origine. Le journal transmis
vérifie les 629 entrées signées. L’empreinte SHA-256 du bundle signé est
`ce87bde5c438e12aabc5094626ae92a55f36e38eee72358513a27a20fb9828ec`.
Le parent a ensuite confirmé la publication sur Google Play.
[Recette native](#recette-native-avant-envoi) · [Suivi de la qualification et de la piste Play](PLAN-ACTUEL.md)
