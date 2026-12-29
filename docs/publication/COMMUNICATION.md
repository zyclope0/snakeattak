# Communication de Snake Attack TD

État établi le 8 décembre 2026, mis à jour le 27 décembre : lire d’abord le [point du 27 décembre](#point-du-27-décembre). Le [plan actuel](../PLAN-ACTUEL.md) suit la livraison du jeu. Ce document suit les contenus, leur diffusion et les résultats utiles pour la suite.

## Ce qu’on veut faire découvrir

**Snake Attack TD** est un jeu gratuit de défense sur trois voies, en français et en anglais, imaginé en famille. Les vidéos montrent une décision que le joueur peut prendre et son résultat sur le plateau. Les figurines et les décors reprennent la pâte à modeler et le papier mâché de l’icône approuvée. [Vision et direction artistique](../../GAME_DESIGN.md)

| Public                     | Promesse et preuve à l’écran                                                                                           | Action proposée                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Joueur qui découvre le jeu | Pose un allié, lance la vague et regarde la défense tenir. Montre le geste et le cristal dans la même séquence.        | Jouer gratuitement dans le navigateur                  |
| Amateur de tower defense   | Chaque voie invite à une décision. Montre le placement qui change une bataille, ou la règle d’un caprice et son effet. | Essayer la mission ou le défi montré                   |
| Parent curieux             | Jeu familial, gratuit et accessible sans compte. Montre le plateau réel et le ton du jeu.                              | Découvrir le jeu ou consulter l’espace Parents du site |

Porte d’entrée commune **snakeattacktd.com**. Le jeu est présenté comme un loisir familial grand public. Les communications sur Android suivent la disponibilité et le build effectivement vérifiés dans la [procédure Play](PLAY-CONSOLE.md). Un Short saisonnier peut habiller le jeu tout en présentant sa vraie version jouable. Employer « clin d’œil de Noël » pour la vidéo du cadeau.

## Contenus déjà produits

| Contenu                                          | État au 8 décembre                                                                                                                                                                          | Preuve ou prochaine décision                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Chaîne YouTube Snake Attack TD                   | Nom, bannière et identité en place.                                                                                                                                                         | [@SnakeAttackTD](https://www.youtube.com/@SnakeAttackTD)                                                                  |
| FR « Protège le cristal ! \| Snake Attack TD »   | Public depuis le 8 décembre. Français, « conçu pour les enfants ». Contrôle YouTube des droits terminé sans problème détecté.                                                               | [Short public](https://www.youtube.com/shorts/Ia5N-7GhrnU)                                                                |
| EN « Protect the crystal! \| Snake Attack TD »   | Brouillon vérifié dans Studio. Titre, description, langue anglaise et « conçu pour les enfants » enregistrés.                                                                               | À relire après le relevé du FR à 72 h                                                                                     |
| Noël FR « Le cadeau du serpent » (titre proposé) | V2 livrée, en attente d’écoute sur téléphone. Le premier mix synthétique a été écarté après le retour du parent. La V2 associe un arrangement de Casse-Noisette et du bruitage synchronisé. | Valider le mix, puis importer en brouillon et contrôler les droits dans Studio                                            |
| Windsor.ai                                       | Connexion et trois sources indiquées par le parent.                                                                                                                                         | Confirmer le compte, les noms des trois sources, la chaîne ou propriété filtrée, et le délai de remontée de chaque source |
| Instagram et Facebook                            | Mis à jour le 12 décembre : voir [Point du 12 décembre](#point-du-12-décembre).                                                                                                             | Publications programmées dans Meta Business Suite                                                                         |

Les trois masters durent 15 s, en 1080 × 1920 à 30 i/s, H.264 et AAC stéréo. Les rushs de jeu ont été capturés en FR et EN sur le Web à partir du commit `ed03b053`. Le FR et l’EN reprennent le même plan de fin Higgsfield. Noël commence par un plan Higgsfield distinct, suivi d’une vraie défense. Son image encodée est identique entre V1 et V2. Le mix V2 a été mesuré à −18,1 LUFS intégrés et −2,4 dBTP. La perception de la musique et des bruitages reste à valider sur haut-parleur de téléphone.

Les masters ont été livrés en téléchargement dans la discussion de production. Conserver les fichiers, les pistes et les références de licence dans l’espace média du projet. Git contient leur identité et les décisions, tandis que le site et l’APK embarquent leurs propres ressources de jeu.

| Master livré                           | SHA-256                                                            |
| -------------------------------------- | ------------------------------------------------------------------ |
| `Snake-Attack-TD-Short-FR-V2.mp4`      | `db930b5ca37593fc41c52c025cd86b247930869e793f20beeaebbcc1e5428029` |
| `Snake-Attack-TD-Short-EN-V2.mp4`      | `a010a5039bf45224f18e22c45f247d69998698f89c5c7693ec9750beab934b57` |
| `Snake-Attack-TD-Short-Noel-FR-V2.mp4` | `b9fdfc45c225fab4122031e161e784e2687adf1747bc8fbc82f5be1220e628b6` |

### Textes et crédits

- **FR de lancement.** « Place tes alliés et repousse les serpents sur trois voies dans un monde de pâte à modeler et de papier mâché. Snake Attack TD se joue gratuitement en français ou en anglais. Le lien pour jouer est sur le profil de la chaîne. »
- **EN de lancement.** “Place your allies, hold three lanes and fend off snakes in a world of modelling clay and papier-mâché. Play Snake Attack TD for free in English or French. The link to play is on our channel profile.”
- **Noël FR proposé.** « Le serpent a ouvert son cadeau un peu trop tôt. Un clin d’œil de Noël suivi d’une vraie défense du cristal. Joue gratuitement en français ou en anglais via le lien du profil. »

Le crédit des versions FR et EN est « Treasure Hunter », Bo Jingles, domaine public CC0. [Source](https://opengameart.org/content/treasure-hunter)

Pour Noël V2, crédit à reprendre sur chaque plateforme « Dance of the Sugar Plum Fairies », arrangement de Kevin MacLeod (incompetech.com), extrait raccourci et mixé, CC BY 3.0. Référence d’enregistrement `USUAN1100270`. [Source de l’enregistrement](<https://commons.wikimedia.org/wiki/File:Dance_of_the_Sugar_Plum_Fairies_(ISRC_USUAN1100270).mp3>) · [Licence](https://creativecommons.org/licenses/by/3.0/)

Les bruitages de Noël V2 sont en CC0. [Clochettes de se2001](https://freesound.org/people/se2001/sounds/478601/) · [Clochette de Selector](https://freesound.org/people/Selector/sounds/369506/) · [Boîte de newagesoup](https://freesound.org/people/newagesoup/sounds/364740/) · [Tissu de khenshom](https://freesound.org/people/khenshom/sounds/481075/) · [Impacts Kenney](https://kenney.nl/assets/impact-sounds)

## Point du 27 décembre

Relevé en lecture seule dans la nuit du 26 au 27 décembre. Les sections plus bas gardent le plan
et les états d’origine ; ce point les remplace quand ils diffèrent.

- **Testeurs Android : 3 sur 12**, comme le 22 décembre. Le groupe Google reste à 7 membres.
- **Pub Meta « Testeurs Android » terminée le 23 décembre.** 247 visites de la page, 2 nouveaux
  testeurs pendant la campagne, sans lien prouvé. La règle d’arrêt (moins de 3 nouveaux testeurs
  pour 30 CHF) s’applique : ne pas la relancer telle quelle.
- **YouTube** : quatre Shorts publics (FR, EN, « Le serpent arrive ! », zombie). Le Short zombie
  reste à 0 vue.
- **TikTok** : la vidéo de Noël est partie le 23 décembre et reste à 0 vue.
- **Facebook** : 1 abonné. Le serpent rhinocéros est publié depuis le 23 décembre.
- **itch.io** : [page publique](https://zyclope0.itch.io/snake-attack-td) depuis le 22 décembre. C’est
  une copie à mettre à jour après chaque publication du site.
- **Instagram** : compte bloqué, mis de côté par le parent.

Encore programmés, à 19 h : le film « Du dessin au jeu » le 27 décembre (YouTube, Facebook) et le
30 (TikTok), l’appel aux testeurs le 29 et les défis du créateur le 3 janvier (Facebook).

## Point du 12 décembre

Le plan de communication du 12 décembre au 7 février est rangé hors de Git, dans
`artifacts/promotion/PLAN-COM-PUB-HONNETE.md`, avec les visuels et les légendes. Son objectif
immédiat : réunir au moins 12 testeurs Android pour les 14 jours de test fermé exigés par Google.

**Comptes**

- La Page Facebook « Snake Attack TD » et l'Instagram professionnel `@snake_attacktd` sont reliés
  dans Meta Business Suite.
- Le compte publicitaire Meta a un moyen de paiement depuis le 12 décembre. Aucune pub n'est
  lancée, et le plafond de dépense reste à régler.
- Testeurs inscrits dans la Play Console : **1 sur 12**, relevé du 12 décembre.

**Fiche Google Play.** Les descriptions courtes FR et EN de la PR #211 ont été copiées dans la
Console et envoyées à l'examen le 12 décembre.

**Publications programmées** (heure Europe/Zurich)

| Date               | Réseaux               | Contenu                                                                    |
| ------------------ | --------------------- | -------------------------------------------------------------------------- |
| 13 décembre, 11:00 | Facebook              | Post 2                                                                     |
| 14 décembre, 19:00 | Facebook et Instagram | « On cherche des familles testeuses », visuel 4:5                          |
| 16 décembre, 19:00 | Facebook et Instagram | Reel « Protège le cristal ! » (Short FR V2)                                |
| 19 décembre, 11:00 | Facebook et Instagram | Reel de Noël (Noël FR V2). Le contrôle des droits de Meta n'a rien trouvé. |

**Point de contrôle du 19 décembre.** Sous 6 testeurs, une pub Meta de 30 CHF est proposée au
parent. Elle vise des adultes de 25 à 50 ans, n'utilise ni pixel ni reciblage, et un plafond
borne le compte. À 6 testeurs ou plus, on continue sans payer.

## Plan du 8 décembre au 7 janvier

Les dates après le 8 décembre sont des fenêtres de travail. L’objectif du mois est de trouver une accroche compréhensible et reproductible, puis de vérifier quel canal mène au jeu. Un Short YouTube environ par semaine et un relais Meta éventuel représentent le rythme d’essai.

| Quand                     | Action                                                                                                                                                                             | Décision ou preuve attendue                                                                                            |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 9 décembre, à 24 h du FR  | Faire le premier relevé dans Studio. Tester le lien depuis le profil de la chaîne sur téléphone.                                                                                   | Compteurs horodatés, fenêtre écoulée et bonne destination. Un relevé précoce décrit le lancement.                      |
| 11 décembre, à 72 h du FR | Lire la rétention du FR si elle est disponible. Écouter Noël V2 sur le haut-parleur d’un téléphone et vérifier le brouillon EN.                                                    | Choisir entre publier l’EN prêt et raccourcir son ouverture si un décrochage précoce net le justifie.                  |
| 12–14 décembre            | Diffuser l’EN après validation de son accroche, si l’extrait convient à un public anglophone.                                                                                      | Lien public vérifié, puis relevés à 24 h et 72 h. Consigner la langue et la source de trafic pour lire les écarts.     |
| 18–20 décembre            | Diffuser Noël FR V2 après écoute, contrôle de droits et accord de publication.                                                                                                     | Une vidéo saisonnière disponible avant Noël. Si le son reste gênant, le corriger avant la mise en ligne.               |
| 21–29 décembre            | Relayer **un** master sur Instagram, puis sur Facebook si la Page et ses accès sont prêts. Tester en parallèle un prochain Short FR qui ouvre directement sur une décision de jeu. | Un fichier propre par plateforme, un lien de profil fonctionnel et un contrôle d’affichage sur téléphone.              |
| 30 décembre–7 janvier     | Relire les trois formats et choisir la prochaine série à produire.                                                                                                                 | Comparer les signaux à durée et langue comparables. Garder une décision écrite sur l’ouverture, le format et le canal. |

Chaque extrait suit une question simple. La découverte montre un placement et sa conséquence. Le défi montre une règle expliquée par le geste et l’issue. Les coulisses montrent une figurine ou une matière, puis son équivalent en jeu. Les fêtes servent de décor à un gag, suivi d’une vraie séquence de combat.

**Prochain essai récurrent.** Ouvrir sur le pont menacé pendant les deux premières secondes. Enchaîner avec un renfort que le spectateur peut identifier et la conséquence lisible sur la ligne. Finir avec le cristal et le lien du profil. Identifier l’extrait par mission, commit et langue. Garder le changement d’accroche comme principale différence si une comparaison est prévue.

## Diffusion et outils

| Outil ou canal                   | Emploi dans ce plan                                                                                               | Avant de l’utiliser                                                                                                                                                                                                                                                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| YouTube Studio                   | Import, brouillons, classification, droits et mesure native.                                                      | Vérifier le compte `@SnakeAttackTD`, le master, la langue et le lien public. Le navigateur TinyFish sait reprendre un brouillon. L’import du fichier depuis Codex est passé par la manipulation du parent.                                                                                                             |
| Higgsfield                       | Animer un plan court à partir de l’icône officielle. Les deux rendus déjà réalisés étaient à 64 crédits chacun.   | Relire le plan, contrôler les silhouettes et la compréhension du gag. Suivre la règle du dépôt pour engager de nouveaux crédits.                                                                                                                                                                                       |
| Playwright, FFmpeg et FFprobe    | Capturer le vrai jeu, monter le vertical et vérifier pistes, durée, définition, pics audio et décodage.           | Vérifier ensuite sur téléphone à volume courant et sans son. Contrôler l’ouverture, la chute, le HUD, le logo et le lien avec les commandes de la plateforme visibles.                                                                                                                                                 |
| Instagram et Meta Business Suite | Publier un Reel à partir du master propre, gérer la Page Facebook et lire les statistiques natives disponibles.   | Confirmer compte professionnel, page officielle, accès et lien du profil. Vérifier l’aperçu natif, les sous-titres et les crédits. [Guide Reels](https://about.instagram.com/blog/announcements/instagram-ranking-explained) · [Associer la Page](https://www.facebook.com/business/help/898752960195806?locale=fr_FR) |
| Windsor.ai                       | Regrouper les indicateurs disponibles par chaîne et canal.                                                        | Contrôler l’origine des champs et le délai de remontée. Comparer la première ligne avec Studio. [Champs de la source YouTube](https://windsor.ai/data-field/youtube/)                                                                                                                                                  |
| Infomaniak                       | Lire les statistiques agrégées côté site et vérifier quels référents et paramètres de campagne sont exploitables. | Confirmer les champs dans le Manager avant de chiffrer une provenance. Les visites d’hébergement peuvent inclure les robots. [Statistiques Infomaniak](https://www.infomaniak.com/fr/support/faq/83/afficher-les-statistiques-web) · [Guide du site](../SITE.md)                                                       |

Importer le master sans filigrane de plateforme. Pour une version parlée, relire les sous-titres de la langue publiée. Conserver les noms et annonces du créateur tels qu’ils figurent dans [Caprices](../CAPRICES.md). Pour chaque vidéo, consigner master, crédits, aperçu sur téléphone, vérification des droits, classement d’audience et lien public contrôlé après publication.

YouTube demande de juger l’audience de la **vidéo**. Un contenu qui entend toucher aussi les enfants peut relever du public mixte considéré comme « conçu pour les enfants ». Le FR public et l’EN en brouillon portent ce réglage. Noël vise aussi les jeunes joueurs. Prévoir l’appel vers le profil et le site, avec les commentaires, notifications, fiches et écrans de fin indisponibles pour ces vidéos. [Critères d’audience](https://support.google.com/youtube/answer/9528076?hl=fr) · [Fonctions concernées](https://support.google.com/youtube/answer/9527654?hl=fr)

Les relais Instagram et Facebook s’adressent aux parents et aux joueurs ayant l’âge requis par le service. Utiliser l’identité du jeu, ses personnages et sa capture, sans exposer l’identité d’enfants ni demander de données personnelles dans une légende, un formulaire ou un message. Les groupes et communautés restent un relais occasionnel quand leurs règles autorisent les présentations de jeux. [Âge des comptes Meta](https://about.fb.com/news/2021/07/age-verification/)

Le parent pilote les comptes officiels et donne les accords prévus dans [AGENTS.md](../../AGENTS.md). Le montage, les brouillons et les mesures peuvent être préparés en amont. Garder la diffusion organique et la [publicité sur le site](PUBLICITE-WEB-PROPOSITION.md) comme deux opérations distinctes. Le périmètre Android et sa déclaration restent décrits dans [le dossier Play](README.md).

## Mesurer et décider

| Signal                                                                | Source et moment                                                                                   | Interprétation                                                                                                                                                        |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vues engagées, durée moyenne, pourcentage moyen regardé               | YouTube Studio à 24 h et 72 h. Windsor lorsque les champs remontent.                               | Sur des vidéos de même longueur, suivre si les personnes qui ont choisi de regarder restent pendant la démonstration.                                                 |
| Part « Ont continué de regarder », premières secondes de la courbe    | YouTube Studio, surtout à 72 h.                                                                    | Si plusieurs clips comparables décrochent dès l’ouverture, montrer le geste ou le danger plus vite. Examiner aussi la lisibilité du premier plan et le confort audio. |
| Exposition par source, langue, plateforme et durée depuis publication | Rapports natifs, puis Windsor pour les champs disponibles.                                         | FR, EN et Noël atteignent des publics et des contextes différents. Décrire leurs résultats avant de conclure sur une variation de montage.                            |
| Arrivées sur le site                                                  | Statistiques d’hébergement après vérification des référents et paramètres effectivement restitués. | Un clic ou une visite n’établit ni une partie jouée ni un joueur unique. Le lien du profil mesure au mieux le canal qui le porte.                                     |

Lire les chiffres Shorts selon leur définition et leur fenêtre de remontée. Les vues engagées et la durée moyenne figurent dans Windsor. La part qui a continué de regarder se relève dans Studio. Si le volume est faible ou la rétention absente, garder la formulation « observation à confirmer » et faire un deuxième extrait comparable. [Statistiques YouTube](https://support.google.com/youtube/answer/12220281?hl=fr) · [Rétention](https://support.google.com/youtube/answer/9314415?hl=fr) · [Champs Windsor](https://windsor.ai/data-field/youtube/#views)

Si le décrochage se répète avant le premier geste, raccourcir l’intro au prochain montage. Si le décrochage se concentre au passage au plateau, agrandir l’action et revoir le raccord. Si les spectateurs restent et que les arrivées attribuables sont faibles ou inconnues, vérifier le parcours du profil réel et la mesure côté site avant de changer le contenu.

Les URL des descriptions de Shorts sont non cliquables. Le chemin proposé est **Short → profil → jeu**. Le 8 décembre, un essai public d’URL avec paramètres UTM a ouvert la racine du jeu en HTTP 200, avec les paramètres conservés et la canonical à la racine. La page et le script principal contrôlés ne montraient pas de balise GA4. Le plan commence donc par les rapports natifs et la vérification de ce que l’hébergeur restitue. [Liens YouTube](https://support.google.com/youtube/answer/13748639?hl=fr) · [Fréquentation du site](../PLAN-ACTUEL.md#suivi-indépendant-du-jeu)

Lien de profil YouTube prêt à tester dans un rapport qui prend ces paramètres en charge. Pour Meta, remplacer la source par `instagram` ou `facebook` sur le profil correspondant. [Ouvrir le jeu avec les paramètres de campagne](https://snakeattacktd.com/?utm_source=youtube&utm_medium=organic_social&utm_campaign=shorts_launch&utm_content=channel_profile)

Pour le relevé, créer une ligne par vidéo et fenêtre avec **date en Europe/Zurich**, canal, langue, format, identifiant public, durée, 24 h ou 72 h, source, vues engagées, durée moyenne, part qui a continué de regarder, provenance des visites si disponible et décision. Inscrire « non disponible » lorsqu’un rapport manque. Conserver seulement des agrégats, sans identifiants de spectateurs.

## Relecture critique

Points de vue simulés pour challenger le plan. Les résultats de terrain viendront des mesures Studio et des retours volontaires du parent et des testeurs.

| Point de vue              | Objection                                                                                     | Décision retenue                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Production audiovisuelle  | Un mix peut respecter les crêtes et rester désagréable sur téléphone.                         | Écoute sur haut-parleur avant le Short de Noël. Les références et les crédits suivent le master exact.           |
| Analyse                   | Une vue ou une visite d’hébergement peut gonfler le bilan sans correspondre à un joueur.      | Lire l’attention dans Studio, confirmer les référents côté site et garder les deux mesures distinctes.           |
| Publication et modération | Un système de commentaires ou de rappels devient inutilisable selon le classement d’audience. | Préférer l’action visible dans le Short et le lien du profil. Évaluer l’audience à chaque vidéo.                 |
| Parent                    | Une animation pourrait faire croire que le jeu propose un événement de Noël.                  | Identifier le clin d’œil, montrer une vraie partie et orienter vers la version jouable.                          |
| Débutant                  | Un plateau agité explique mal le rôle du joueur.                                              | Montrer une pose, une réponse de la défense et l’effet sur le cristal.                                           |
| Amateur de tower defense  | Le style attire, mais une belle figurine seule ne montre aucun choix tactique.                | Donner une vraie décision à voir dans les clips récurrents. Garder l’animation pour les formats qui s’y prêtent. |

Après chaque publication, dater le lien et son état dans ce document. Après les relevés à 24 h et 72 h, conserver les mesures avec leur source et reporter ici la décision qui change la prochaine vidéo.
