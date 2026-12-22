# Serpent zombie — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** un serpent dont la morsure peut transformer un allié tombé en serpent zombie de sa classe.

**Architecture:** les valeurs vivent dans `zombieRule(revision)` (`src/balanceRevision.ts`), la règle
dans `src/engine/zombie.ts`, appelée depuis les coups, les soins, la collecte des morts et la fin de
vague. L’affichage lit deux marques facultatives d’`Entity` et une liste privée de la partie : les
empreintes des anciennes parties ne bougent pas.

**Tech Stack:** TypeScript, Phaser 3, `node --test`, Pillow pour les planches.

**Spec:** [fiche de conception](../specs/2026-12-17-serpent-zombie-design.md)

## Contraintes communes

- Révision 10 et sans-fin version 5 ; révisions 1 à 9 et sans-fin 1 à 4 inchangés au tirage près.
- Seul `nextRandom(game)` tire, une fois, à la mort d’un allié mordu transformable.
- Phrase du créateur mot pour mot, en français dans les deux langues.
- Pas de sang. Textes par `src/texts/fr|en` puis `npm run texts:build`.
- Aucun crédit Magnific, fusion ou publication sans accord séparé du parent.

## Points à surveiller

- Allié mordu tué par la riposte d’un cobra ou d’un mamba : il peut se transformer aussi.
- Dernier serpent mort pendant un réveil : la vague attend.
- Cristal perdu pendant un réveil : la partie finit, rien ne se lève.
- Spinosaure tombé dans la rivière : le serpent se lève sur sa voie.
- Allié soigné puis remordu : la marque revient.

## Tâche 1 — Révision 10 et places dans les vagues

Fichiers : `src/balanceRevision.ts`, `src/checkpoints.ts` (révision 10 → version 21),
`src/departures.ts` (règle `E`), `src/enemies.ts`, `src/waves.ts`, `src/flying.ts`.

Produit : `ZombieRule { chance: 0.5; riseIn: 2.5; crystalGap: 60; heal: 20; healEvery: 3; healRange: 110 }`,
`zombieRule(revision): ZombieRule | null`, `enemies.zombie` (vie 1,5, vitesse 0,75, morsure 1,5),
`ZOMBIE_PLACES`.

- [ ] Test `tests/balance-revision-10.test.ts` : places par vague (5, 6, 7 : 5 ; 8 : 11, 5 ; 9 : 15, 8 ;
      10 : 15, 14, 1 ; 11 : 16, 15, 1 ; 12 : 19, 15, 14), aucune différence ailleurs avec la révision 9,
      aucun zombie volant, code et sauvegarde aller-retour. Échec, code, succès, commit.

## Tâche 2 — La règle

Fichiers : `src/engine/zombie.ts`, `state.ts` (`bitten?: true`, `zombie?: true`, `healCool?: number`),
`damage.ts`, `allies.ts`, `outcome.ts`, `spawning.ts`, `src/game.ts`.

Produit : `ZOMBIE_OF: Partial<Record<Kind, EnemyKind>>`, `markBite(game, source, target)`,
`cureBite(ally)`, `fallBitten(game, ally)`, `raiseZombies(game, dt)`, `tendZombies(game, dt)`,
`game.rising: readonly Rising[]` avec `Rising { id, kind, x, y, riseIn }`.

- [ ] Tests : morsure et marque ; guérison ; remorsure ; tirage sous et au-dessus de 0,5 ; chaque ligne
      du tableau ; héros et palissade jamais, sans tirage ; un zombie levé ne marque personne ; la vague
      attend ; place près du cristal et dans la rivière ; soigneur (20 PV, 3 s, jamais le roi ni sa
      cour) ; marques effacées à la fin de la vague. Échec, code, succès, commit.

## Tâche 3 — Sans-fin 5, révision courante, mesures

Fichiers : `src/endless.ts`, `tests/endless*.test.ts`, `tests/engine-traces.test.ts` et sa fixture.

- [ ] Empreintes ajoutées pour la révision 10 et le sans-fin 5 ; les anciennes identiques.
- [ ] `npm run balance:modes` : 150 parties par case en classique, 48 en sans-fin, contre la révision 9.
      Les seuils de la fiche décident du retour au parent. Commit.

## Tâche 4 — Textes et annonce

Fichiers : `src/texts/fr|en/snakes.ts`, `recruiting`/`advice` selon `threatPreview.ts`,
`src/render/newcomers.ts`, `src/render/presentation.ts`.

- [ ] Test : la bannière de la vague 5 porte la phrase exacte ; l’index montre le Serpent zombie,
      vague 5, avec sa règle en deux langues. `npm run test:locale`. Commit.

## Tâche 5 — Plateau et dessins

Fichiers : `src/art.ts` (`zombieArt(unit)`), `src/render/actors.ts`, `src/render/missionAssets.ts`,
`scripts/assemble-zombies.py`, planches `serpents-zombies-*.webp`, fichier de provenance.

- [ ] Accord du parent sur le coût et l’envoi du dessin, puis génération de la figurine.
- [ ] Neuf serpents adaptés par script, repos et attaque, avec pièce rouge cousue.
- [ ] Signe « mordu » avec forme propre, allié tombé visible pendant le réveil.
- [ ] Captures relues à 780×360, 812×375 et 1280×800. Commit.

## Tâche 6 — Livraison

- [ ] `docs/equilibrage/BILAN-REVISION-10.md`, plan actuel, backlog, conception, page Nouveautés.
- [ ] `npm run verify`, `npm run test:browser`, recettes de la CI touchées, `npm run build:android`.
- [ ] Relecture neuve de toute la branche, corrections, PR vers `main`. Fusion après accord.
