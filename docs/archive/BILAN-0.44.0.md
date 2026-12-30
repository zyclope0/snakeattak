# Snake Attack TD 0.44.0 / build 71 : version du 29 décembre 2026

Version de stabilisation décidée par le parent le 29 décembre. Elle réunit ce que `main` contenait
déjà et n’ajoute aucune règle. **Le site et itch.io la servent. Le build Android est à l’examen chez
Google**, sans accord connu à ce jour.

## Publication du 29 décembre

Étiquette `v0.44.0` sur `ca0e91eca4e41c62f0b2dd28e757ee7dfbfd89ad`, seul code source du site, de la
copie itch.io et du paquet Android. [CI complète](https://github.com/zyclope0/snakeattak/actions/runs/52572798164)
réussie sur ce commit.

| Cible       | État       | Preuve                                                                                                                                                         |
| ----------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site        | En ligne   | [Publication et contrôle en ligne](https://github.com/zyclope0/snakeattak/actions/runs/52577385414) réussis. La page de confidentialité nomme 0.44.0, build 71 |
| itch.io     | En ligne   | Même commit dans `build-info.json`. Lancement et reprise d’une ancienne partie vérifiés, aucun combat joué                                                     |
| AAB signé   | Vérifié    | Certificat d’envoi historique, 0.44.0 / 71, API 24 à 36, aucune permission `INTERNET`, 198 fichiers Web conformes au rapport                                   |
| Google Play | À l’examen | Alpha existante à 100 %, envoi du 29 décembre à 21 h 36, statut lu à 21 h 39. 19 861 appareils compatibles, aucune perte                                       |

SHA-256 de l’AAB : `95a179fbd45769c2d7c5068991b96670095001ca3d94ad71ead77c3bbdd1ae39`.

La signature, l’envoi à Google et la recette ci-dessous ont été menés dans d’autres sessions ; leurs
relevés sont repris ici. L’AAB a été contrôlé une seconde fois avant l’envoi.

**Recette de l’APK signé, téléphone virtuel Android 15, mode avion.** Mise à jour 70 → 71 avec les
deux APK de livraison : cinq alliés, 192 pièces et cristal à 100 % conservés. Vague 2 jouée, pause,
relance à froid sans plantage. Sauvegarde exportée par le partage d’Android puis réimportée, camp
identique. L’essai s’arrête avant la vague 3 : le rhinocéros n’y a pas été rencontré.

**Reste à vérifier.** L’accord de Google, puis la mise à jour par Google Play sur Galaxy S24. Le parent
a répondu « ok » à l’essai de la candidate sur son téléphone, sans relevé détaillé. Le trafic réseau du
build n’a pas été mesuré.

## Ce qui change pour le joueur

| Nouveauté                                                       | Site 0.43.1 | Android 0.43.1 (70) |
| --------------------------------------------------------------- | ----------- | ------------------- |
| Serpent rhinocéros, révision 12, sans-fin v7 et Expédition v9   | Déjà là     | Nouveau             |
| Volet « Dangers » qui tient en paysage avec quatre serpents     | Déjà là     | Nouveau             |
| Étoile suivante, autocollants sur 36, partie nommée à reprendre | Nouveau     | Nouveau             |
| Phaser allégé de 395 Ko, sans le moteur physique Matter         | Nouveau     | Nouveau             |

La page « Nouveautés » du site annonçait que le rhinocéros n’était pas encore sur Android. Elle dit
maintenant « à partir de la version 0.44.0 ». La politique de confidentialité ne change pas : seul
son numéro de version suit le build.

## Notes de version pour Google Play

Reprises telles quelles dans la Console. Moins de 500 caractères par langue. Trois relectures (exactitude, style,
marques d’écriture automatique).

**Français (fr-FR)**

> Le serpent rhinocéros arrive sur Android ! « On peut pas l’arrêter. » Il s’enroule une seconde, puis il fonce une fois, même à travers la palissade. Frappe-le pendant qu’il s’enroule. Il vient dès la vague 8 d’une nouvelle Aventure classique. Après une mission gagnée, le jeu te dit comment avoir l’étoile suivante. Tes parties en cours gardent leurs règles. Merci de tester le jeu en famille !

**English (en-US)**

> The Rhino Snake is now on Android! It coils up for one second, then charges once, even through the palisade. Hit it while it coils. Start a new Classic adventure to meet it from wave 8. After you win a mission, the game tells you how to earn the next star. Games in progress keep their original rules. Thanks for helping our family test the game!

## Contrôles sur le commit `c4a60d35`

| Contrôle                                                                                                | Résultat                                                                          |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Format, tests unitaires, build                                                                          | 1 205 tests : 1 198 réussis, 0 échec, 7 ignorés sous Windows (ils demandent Bash) |
| `test:browser`, `test:discovery`                                                                        | Réussis, aucune erreur de page                                                    |
| `android:sync`, `test:android-web`                                                                      | 196 fichiers identiques, 20 vérifications hors ligne réussies                     |
| `test:saves:update`, `test:saves:family`                                                                | Réussis sur le paquet Android                                                     |
| Construction optimisée (R8)                                                                             | Réussie, 0.44.0 / 71, aucune permission `INTERNET`                                |
| [CI complète de `main`](https://github.com/zyclope0/snakeattak/actions/runs/52524809148) sur `03de59aa` | 9 tâches sur 9 réussies, avant le changement de numéro                            |

## Mise à jour 70 → 71 sur téléphone virtuel

Android 15, 2340 × 1080, mode avion. L’APK livré du build 70 et l’APK optimisé du 71 ont été copiés
puis signés avec la même clé d’essai, car la clé d’envoi n’est pas sur ce poste.

- Avant : Aventure classique en Facile, première vague finie, cinq alliés, 192 pièces, cristal à 100 %.
- Après : même camp, même date de première installation. L’accueil dit « Your game: Classic
  adventure, wave 2 ».
- Vague 2 jouée avec le Phaser allégé, bouton Retour (pause), reprise : 419 pièces, cristal à 100 %.
- Arrêt forcé puis relance : même camp, troisième vague prête. Aucun plantage au journal.

**Limites de cet essai, mené avant la signature.** Aucun téléphone physique, aucune installation par Google Play, aucun essai avec un enfant.
Le rhinocéros n’a pas été rencontré pendant cet essai natif, arrêté à la vague 2. Le partage
d’un fichier familial n’a pas été essayé en natif.

**Défaut vu, déjà présent sur le build 70.** Au premier affichage du camp, le texte « CRISTAL 100 % »
dépasse parfois de sa plaque ; il se remet en place ensuite. Sans effet sur le jeu, non corrigé ici
([backlog 6.3](../BACKLOG.md#6-technique-sans-urgence)).

## Alerte Pillow (GHSA-rr9w-vmjp-9cg9)

Gravité moyenne, sans version corrigée au 29 décembre. Elle vise `ImageMath`, qu’aucun script du
dépôt n’utilise. Pillow sert à préparer des images à la main et n’est ni dans le site ni dans
l’application. Rien à changer avant une version corrigée.
