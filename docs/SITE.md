# Site Web — exploitation sur Infomaniak

Le jeu est publié sur **https://snakeattacktd.com**, à la racine `/`, sur un
hébergement Apache statique. L'adresse et le contact sont définis dans
`src/site.ts`. L'état des livraisons et le suivi des actions du parent figurent
uniquement dans [PLAN-ACTUEL.md](PLAN-ACTUEL.md).

Les décisions, anciennes mesures et étapes d'installation sont conservées dans
[le guide au commit du 6 décembre 2026](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/docs/SITE.md).
Les mentions « à faire » de cette archive décrivent leur date, pas le backlog actuel.

## Construire et vérifier

Utiliser la version Node de `.nvmrc` et les dépendances verrouillées :

```sh
npm ci
npm run verify
npm run test:browser
npm run test:discovery
```

`verify` contrôle le format, les tests unitaires, les types, le build et ses
budgets. `build` produit `dist/` ; `test:browser` joue sur ce build et
`test:discovery` vérifie les pages publiques, leur navigation et le soutien.
Pour lire le résultat localement :

```sh
npm run preview -- --host 127.0.0.1
```

| Sortie                              | Source et contrôle                                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `assets/`             | Jeu assemblé depuis `src/html/`, code et images à empreinte ; `scripts/check-dist.mjs`                                |
| `fr/`, `en/`                        | Pages HTML lisibles sans JavaScript ; `deploy/discoveryCopy.ts`, `deploy/discovery.ts` et `deploy/discoveryAssets.ts` |
| `confidentialite/index.html`        | Politique bilingue, sans script ; `deploy/privacyPage.ts`                                                             |
| `sitemap.xml`, `robots.txt`         | URL publiques réellement générées ; `scripts/check-discovery.mjs`                                                     |
| `.htaccess`, `_headers`, `404.html` | Redirections, sécurité, cache et vraie réponse 404 ; `deploy/policy.ts`                                               |
| `ads.txt`                           | Identification du compte AdSense, sans chargement publicitaire ; `deploy/adsenseVerification.ts`                      |
| `build-info.json`                   | Cible, version, commit source et capacités du build ; `deploy/buildInfo.ts`                                           |
| `version.json`                      | Commit et référence de la publication ; écrit par le workflow                                                         |

`dist-portable/` et `dist-android/` sont des distributions distinctes.
`dist-ads-preview/` et `dist-ads-test/` servent aux recettes locales ; ne jamais
les publier à la place de `dist/`.

## Adresses et découverte

Apache redirige HTTP et `www` vers `https://snakeattacktd.com`. Les règles
HTTPS prennent en compte le proxy Infomaniak pour éviter une boucle. Les pages
HTML sont revalidées (`no-cache`) ; seuls les assets à empreinte ont un cache long.
`_headers` est conservé pour les hébergeurs compatibles ; Apache utilise `.htaccess`.

Chaque page FR/EN a sa canonical absolue et les liens linguistiques réciproques.
La canonical du jeu reste `/` ; celle de la politique est `/confidentialite/`.
Le sitemap inclut le jeu, les pages publiques activées et la confidentialité,
sans profil ni code de départ. `robots.txt` autorise l'exploration et indique
le sitemap. Le prototype reste explorable pour que son en-tête `noindex` soit lu ;
il ne figure pas dans le sitemap. La page 404 reste également hors indexation.

La page « Les personnages » est une galerie en deux familles : les serpents, puis tes
alliés. Chaque portrait mène à une fiche statique (`/fr/personnages/<nom>/`,
`/en/characters/<name>/`) qui marche sans JavaScript. Le lien de retour ramène au
portrait quitté (`#<nom>`). Les fiches figurent au sitemap avec leur jumelle et restent
hors du menu. Les portraits sont découpés depuis les planches du jeu par
`python scripts/export-site-characters.py [dossier-rhino]`, puis commités dans
`resources/site/personnages/` : la construction ne dépend pas de Python. Les textes sont
dans `deploy/characterCopy.ts` ; l’ordre, les vagues et les alliés relevés viennent des
règles du jeu (`deploy/characters.ts`).

Une propriété Search Console ou Bing, un sitemap envoyé et une page indexée
sont trois états distincts. Les fichiers générés ne prouvent aucun de ces
états. Les opérations propriétaire et leur suivi sont dans
[le plan actuel](PLAN-ACTUEL.md), sans demande d'indexation automatisée répétée.

## Hébergement et connexion de déploiement

Le site utilise le certificat HTTPS d'Infomaniak et un compte FTP + SSH de
déploiement avec une clé **ed25519**. Le dossier cible est celui configuré dans
le Manager. Les journaux d'accès et d'erreurs de l'hébergeur sont distincts des
données locales du jeu ; leur traitement est décrit par la politique publiée.

Le workflow attend ces secrets GitHub Actions, sans valeur dans le dépôt :

| Nom                      | Usage                                           |
| ------------------------ | ----------------------------------------------- |
| `INFOMANIAK_SSH_KEY`     | Clé privée de déploiement                       |
| `INFOMANIAK_SSH_HOST`    | Hôte SSH de l'hébergement                       |
| `INFOMANIAK_SSH_USER`    | Compte de déploiement                           |
| `INFOMANIAK_SITE_PATH`   | Dossier distant du site                         |
| `INFOMANIAK_KNOWN_HOSTS` | Clé publique du serveur, ligne de `known_hosts` |

La clé publique correspondante est autorisée sur l'hébergement. Ne pas placer
la clé privée dans Git, les rapports ou les commandes de diagnostic partagées.

`INFOMANIAK_KNOWN_HOSTS` fixe le serveur attendu : la publication refuse un serveur
qui présenterait une autre clé. Le relever une fois, depuis un poste de confiance,
avec `ssh-keyscan -t ed25519 <hôte>` où `<hôte>` est exactement la valeur de
`INFOMANIAK_SSH_HOST`. Comparer l'empreinte (`ssh-keygen -lf <fichier>`) à celle
qu'affiche le Manager Infomaniak ou sa documentation, puis coller la ligne entière
dans le secret. Sans ce secret, la publication marche encore mais accepte la clé
présentée et l'annonce par un avertissement. Si Infomaniak change la clé du serveur,
la publication s'arrête : relever et vérifier la nouvelle ligne de la même façon.

## Publier

L'unique chemin de publication est le workflow manuel
[« Publier le site »](../.github/workflows/deploy-site.yml), vers Infomaniak.
Une poussée Git ou une fusion ne publie pas le site.

Après autorisation du parent, ouvrir **Actions → Publier le site → Run workflow** :

1. Garder **Use workflow from : main** : ce menu choisit le code du workflow lui-même.
2. Dans `ref`, choisir le commit à publier, appartenant à l'historique de `main`.
3. Écrire `PUBLIER` dans `confirmation`.
4. Laisser `prune` et `urgence` décochés pour une livraison ordinaire.

La garde exige une exécution complète réussie de **Verify game**, déclenchée
par une poussée sur `main`, pour le commit exact. La vérification de PR ne la
remplace pas. Si GitHub ne répond pas ou si la CI n'est pas verte, la publication
s'arrête. Le workflow réexécute ensuite `npm ci` et `npm run verify`, marque le
build, envoie `dist/` par rsync et contrôle le site en ligne. Les publications
sont sérialisées ; la clé temporaire est effacée même en cas d'échec.

Par défaut, les anciens assets restent disponibles pour les pages déjà ouvertes.
`prune` retire les fichiers absents du nouveau build, sauf `.well-known/` et
`.user.ini` ; ce nettoyage demande un choix explicite.

La garde repose sur le workflow de `main`. Elle ne protège pas un lancement
volontaire depuis un autre code de workflow disposant des secrets. Ne pas changer
ce menu pour publier une branche de travail. Toute décision de renforcer la
protection des secrets relève du [plan actuel](PLAN-ACTUEL.md).

Les tests de `tests/publication-guard.test.ts` vérifient les gardes et les
empreintes de `deploy-site.yml` et `check.yml`. Une modification de ces workflows
exige leur relecture et la mise à jour volontaire des empreintes dans ce test.

## Contrôler une publication et revenir en arrière

Depuis le checkout exact du commit publié, avec son build `dist/` :

```sh
node scripts/check-live-site.mjs https://snakeattacktd.com COMMIT_ATTENDU
```

Remplacer `COMMIT_ATTENDU` par le SHA complet. Le contrôle compare les réponses
HTTP, les redirections, les en-têtes, le cache, les pages publiques et la
politique au build local, ainsi que la marque de publication. Lire aussi
`/build-info.json` pour distinguer la cible Web, le commit et les capacités
publicitaires ; le numéro de version seul ne distingue pas deux livraisons.

Pour revenir en arrière, relancer le **même workflow depuis main** avec le SHA
d'un commit précédemment publié et vérifié. Il doit appartenir à `main` et
passer la garde. Si la preuve de CI n'est plus disponible, seul le parent peut
choisir `urgence` pour ce retour arrière : cette case ne lève jamais la condition
« commit dans main » et ne sert pas à livrer du nouveau code. Le contrôle en
ligne reste exécuté.

Un retour du site à un ancien commit ne restaure ni ne rétrograde les données
des navigateurs. Vérifier la compatibilité des sauvegardes avant de choisir la
version. En cas d'erreur 500 liée à `.htaccess`, utiliser le Manager pour rétablir
la dernière configuration connue, puis corriger `deploy/policy.ts` avant de republier.

## Confidentialité, publicité et soutien

`src/i18n/privacyPolicy.ts` est la source unique du texte FR/EN approuvé, utilisé
par la page publique et la fenêtre hors ligne de l'application. Les fixtures de
`tests/privacy-policy.test.ts` en contrôlent le contenu. Une modification du
texte demande une décision de l'éditeur dans les deux langues ; ce guide ne le
réécrit pas. Voir [le dossier de confidentialité](publication/CONFIDENTIALITE.md).

**AdSense reste désactivé** : `WEB_AD_DELIVERY` vaut `disabled` dans
`src/ui/webAds/contract.ts`. Les builds normaux n'expédient aucun runtime
publicitaire, même dormant ; `scripts/check-web-ad-disabled.mjs` le contrôle.
La meta `google-adsense-account` et `ads.txt` servent seulement à la liaison du
compte. Ils ne prouvent ni l'approbation Google ni une diffusion autorisée.

Le refus « Contenu à faible valeur informative » et l'enrichissement des guides
du 6 décembre sont documentés dans [le guide historique](https://github.com/zyclope0/snakeattak/blob/2f20f108328afcc0e95c54f8d8f35d5ca140e6f6/docs/SITE.md#refus-adsense-pour--contenu-à-faible-valeur-informative---6-décembre-2026).
Le suivi du réexamen appartient au parent : son état figure dans
[PLAN-ACTUEL.md](PLAN-ACTUEL.md). Ne pas soumettre ni relancer une demande sur la
seule base de ce guide. Une éventuelle activation est une opération distincte,
avec accord du parent, approbation Google, réglages et traitement des données
revérifiés, puis recette réseau réelle ; les décisions de novembre restent
consultables dans [la proposition publicitaire](publication/PUBLICITE-WEB-PROPOSITION.md).

Le soutien PayPal reste facultatif, réservé aux adultes et sans avantage de jeu.
Le lien de paiement se trouve uniquement dans le bloc des pages parents FR/EN ;
les liens de soutien des autres pages mènent à ce bloc. Aucun SDK, iframe ou
préchargement PayPal n'est ajouté. La recette intercepte les ouvertures sans
payer. Voir [les textes approuvés](publication/SOUTIEN-WEB-PAYPAL-PROPOSITION.md).

Android est compilé séparément, sans pages de découverte, liens de soutien,
code AdSense ou permission réseau de l'application. Le portable exclut aussi
le contenu réservé au Web et la publicité. La confidentialité hors ligne reste
disponible. Les commandes `build:android` et `build:portable` vérifient ces
séparations ; le contrôle Android est détaillé dans [ANDROID.md](ANDROID.md).

## Sauvegardes et changement d'origine

Le stockage Web appartient à l'origine du navigateur : changer de domaine,
de protocole ou de port ne déplace aucune partie. Garder le jeu à `/` sur la
même origine préserve son accès habituel aux données. Les sauvegardes Android
sont indépendantes de l'hébergement Web.

Avant une migration, exporter depuis l'ancien site avec **Pour les parents →
Sauvegarde familiale**, puis importer le fichier sur le nouveau site. Répéter
pour chaque joueur ; conserver les fichiers et lire le résumé avant remplacement.
Le contenu transporté dépend de la version exportée : les formats récents
emportent aussi l'expédition, le voyage, les records du sans-fin et les pommes
du joueur actif. Un ancien export ne contient pas nécessairement ces données.
La liste des profils et les réglages du navigateur ne migrent pas automatiquement.
`src/familyBackup.ts`, ses lecteurs historiques et `npm run test:family` font foi.
