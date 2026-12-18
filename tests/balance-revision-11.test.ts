import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_BALANCE_REVISION, zombieRule } from '../src/balanceRevision.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { CURRENT_ENDLESS_VERSION, ENDLESS_RULES } from '../src/endless.ts';
import { collectFallen } from '../src/engine/outcome.ts';
import { spawnSnake } from '../src/engine/spawning.ts';
import { addAlly } from '../src/engine/state.ts';
import { markBite } from '../src/engine/zombie.ts';
import { Game } from '../src/game.ts';
import { nextSeed, seedShare } from '../src/seededRandom.ts';

// Eleventh balance revision, 18 December 2026: the child wants every bitten ally that falls to
// get up as a snake, and a sturdier zombie snake. Life ×2,5 chosen by the parent after 6 750
// simulated games. Every number below is retyped on purpose.
const classic = (revision: 10 | 11, difficulty: 0 | 1 | 2 = 0) =>
  new Game(7, undefined, undefined, revision, undefined, undefined, difficulty);

test('la révision 11 ne change que la chance et la vie du serpent zombie', () => {
  assert.equal(CURRENT_BALANCE_REVISION, 11);
  assert.deepEqual(zombieRule(11), { ...zombieRule(10), chance: 1, hp: 2.5 });
  assert.equal(zombieRule(10)!.chance, 0.5);
  assert.equal(zombieRule(10)!.hp, 1.5);
});

test('le serpent zombie a 2,5 fois la vie d’un serpent simple, 1,5 en révision 10', () => {
  for (const [revision, life] of [
    [10, 150],
    [11, 250],
  ] as const) {
    const game = classic(revision);
    assert.equal(spawnSnake(game, 500, 324, 1, 100, false, 'zombie').hp, life);
    assert.equal(spawnSnake(game, 500, 324, 1, 100, false, 'normal').hp, 100);
  }
});

test('un allié mordu qui tombe se relève toujours en révision 11', () => {
  // A draw that keeps it down in the tenth revision.
  let seed = 1;
  while (seedShare(nextSeed(seed)) < 0.5) seed++;
  for (const [revision, rises] of [
    [10, 0],
    [11, 1],
  ] as const) {
    const game = classic(revision);
    game.wave = 7;
    game.status = 'fighting';
    game.units = [];
    const ally = addAlly(game, 'club', 700, 324);
    const zombie = spawnSnake(game, 670, 324, 1, 100, false, 'zombie');
    markBite(zombie, ally);
    ally.hp = 0;
    game.rng = seed;
    collectFallen(game);
    assert.equal(game.rising.length, rises, `révision ${revision}`);
  }
});

test('code AVENTURE-F, niveaux et sauvegarde de version 22 pour la révision 11', () => {
  for (const difficulty of [0, 1, 2] as const) {
    const game = classic(11, difficulty);
    const departure = departureForGame(game)!;
    const code = encodeDeparture(departure);
    assert.match(code, difficulty ? new RegExp(`^AVENTURE-F-.*-L${difficulty}-`) : /^AVENTURE-F-/);
    assert.deepEqual(decodeDeparture(code), { ok: true, departure });
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).version, 22);
    const back = decodeCheckpoint(camp)!;
    assert.equal(back.balanceRevision, 11);
    assert.equal(back.difficulty, difficulty);
  }
});

test('le sans-fin version 6 joue la révision 11, la version 5 garde la 10', () => {
  assert.equal(CURRENT_ENDLESS_VERSION, 6);
  assert.equal(ENDLESS_RULES[6].balance, 11);
  assert.equal(ENDLESS_RULES[5].balance, 10);
});
