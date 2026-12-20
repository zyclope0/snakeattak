# Snake Attack TD

Un jeu familial de défense imaginé sur papier par un enfant. Prépare un camp,
protège le cristal sur trois voies interconnectées, puis regarde tes alliés
combattre et se soigner de façon autonome. Le jeu se joue en français ou en anglais.
Il s’appelait « La Conquête des Serpents » en français jusqu’au 20 décembre 2026.

[Jouer](https://snakeattacktd.com/) · [Guide du jeu](https://snakeattacktd.com/fr/comment-jouer/)
· [Plan actuel et versions livrées](docs/PLAN-ACTUEL.md) · [Documentation](docs/README.md)

Le jeu comprend six missions, les caprices et leurs carnets, les douze vagues
de l’Aventure classique, la Grande Expédition, l’Aventure sans fin et le combat
caché Classic Snake. Le dernier camp préparé se conserve sur l’appareil. La
sauvegarde familiale permet le transfert volontaire de l’aventure d’un joueur.

## Démarrer

Utiliser la version de Node indiquée dans [.nvmrc](.nvmrc), puis lancer Vite.

```sh
npm ci
npm run dev
```

## Vérifier et compiler

```sh
npx playwright install chromium
npm run verify
npm run test:browser
```

`verify` vérifie le format, les tests, les types, la compilation Web et les
budgets. Les recettes propres à chaque changement sont dans
[la CI](.github/workflows/check.yml) et [package.json](package.json).

| Cible    | Commande                 | Sortie ou procédure                                                             |
| -------- | ------------------------ | ------------------------------------------------------------------------------- |
| Web      | `npm run build`          | `dist/`, servi en HTTP(S). [Publication Infomaniak](docs/SITE.md)               |
| Portable | `npm run build:portable` | `dist-portable/index.html`, à ouvrir sur ordinateur                             |
| Android  | `npm run build:android`  | `dist-android/`, jeu local pour Capacitor. [APK et AAB signés](docs/ANDROID.md) |

## Contribuer

Lire les [instructions du projet](AGENTS.md), la [vision du jeu](GAME_DESIGN.md)
et [l’architecture](docs/ARCHITECTURE.md). Garder le moteur déterministe et
indépendant du rendu. Les sauvegardes et les codes de départ pris en charge
conservent leurs versions. Le [dossier Play](docs/publication/README.md) décrit
la fiche, les déclarations et les visuels du build Android.

Les éléments originaux du projet sont sous **licence propriétaire, tous droits
réservés**. Les composants tiers conservent leur licence.
[Licence](LICENSE) · [Mentions des composants tiers](THIRD_PARTY_NOTICES.md)
