import test from 'node:test';
import assert from 'node:assert/strict';
import { allyExists, CURRENT_BALANCE_REVISION } from '../src/balanceRevision.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { kinds, unlockWave, waveStats } from '../src/data.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { CURRENT_ENDLESS_VERSION, ENDLESS_RULES } from '../src/endless.ts';
import { flyingVariant } from '../src/flying.ts';
import { Game } from '../src/game.ts';
import { variantFor } from '../src/waves.ts';

// Thirteenth balance revision, 1 January 2027: the Diplodocus and the poison, hypnotist and
// walking snakes of the child. Every number below is retyped on purpose.
const wave = (w: number, revision: 12 | 13) =>
  Array.from({ length: waveStats(w).count }, (_, i) => variantFor(w, i + 1, revision));
const GUESTS = ['walker', 'poison', 'hypnotist'];

test('la révision 13 invite un ou deux nouveaux serpents par vague dès la vague 4', () => {
  assert.equal(CURRENT_BALANCE_REVISION, 13);
  const guests = (w: number) =>
    wave(w, 13)
      .filter((kind) => GUESTS.includes(kind))
      .sort();
  assert.deepEqual(
    Array.from({ length: 12 }, (_, i) => guests(i + 1)),
    [
      [],
      [],
      [],
      ['walker'],
      ['poison'],
      ['hypnotist'],
      ['walker'],
      ['hypnotist', 'poison'],
      ['poison', 'walker'],
      ['hypnotist', 'walker'],
      ['hypnotist', 'poison'],
      ['poison', 'walker'],
    ],
  );
});

test('un invité prend la place d’un autre serpent, sans allonger la vague ni chasser un rhinocéros', () => {
  for (let w = 1; w <= 12; w++) {
    const before = wave(w, 12);
    wave(w, 13).forEach((kind, i) => {
      if (GUESTS.includes(kind)) assert.notEqual(before[i], 'rhino', `vague ${w}`);
      else assert.equal(kind, before[i], `vague ${w}, place ${i + 1}`);
      // None of them becomes a flying snake.
      if (GUESTS.includes(kind)) assert.equal(flyingVariant(kind as 'walker', w, i + 1), kind);
    });
    assert.ok(!before.some((kind) => GUESTS.includes(kind)));
  }
});

test('le Diplodocus se recrute dès la vague 6, dans la révision 13 seulement', () => {
  assert.equal(unlockWave.diplodocus, 6);
  assert.equal(allyExists('diplodocus', 12), false);
  for (const [revision, allowed] of [
    [12, false],
    [13, true],
  ] as const) {
    const game = new Game(7, undefined, undefined, revision);
    game.units = [];
    game.gold = 1000;
    game.wave = 4;
    assert.equal(game.recruit('diplodocus', 948, 324), false);
    game.wave = 5;
    assert.equal(game.recruit('diplodocus', 948, 324), allowed);
    if (allowed) assert.equal(game.gold, 1000 - kinds.diplodocus.cost);
  }
});

test('code AVENTURE-J, niveaux et sauvegarde de version 25 pour la révision 13', () => {
  for (const difficulty of [0, 1, 2] as const) {
    const game = new Game(7, undefined, undefined, 13, undefined, undefined, difficulty);
    const departure = departureForGame(game)!;
    const code = encodeDeparture(departure);
    assert.match(code, difficulty ? new RegExp(`^AVENTURE-J-.*-L${difficulty}-`) : /^AVENTURE-J-/);
    assert.deepEqual(decodeDeparture(code), { ok: true, departure });
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).version, 25);
    const back = decodeCheckpoint(camp)!;
    assert.equal(back.balanceRevision, 13);
    assert.equal(back.difficulty, difficulty);
  }
});

test('le sans-fin version 8 joue la révision 13, la version 7 garde la 12', () => {
  assert.equal(CURRENT_ENDLESS_VERSION, 8);
  assert.equal(ENDLESS_RULES[8].balance, 13);
  assert.equal(ENDLESS_RULES[7].balance, 12);
});
