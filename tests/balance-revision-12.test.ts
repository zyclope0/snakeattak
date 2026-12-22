import test from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_BALANCE_REVISION } from '../src/balanceRevision.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { CURRENT_ENDLESS_VERSION, ENDLESS_RULES } from '../src/endless.ts';
import { waveStats } from '../src/data.ts';
import { Game } from '../src/game.ts';
import { variantFor } from '../src/waves.ts';

// Twelfth balance revision, 22 December 2026: the rhinoceros snake of the child comes in every
// wave from the eighth, twice in the last two (frequency chosen by the parent after 4 200
// simulated games). Every number below is retyped on purpose.
const wave = (w: number, revision: 11 | 12) =>
  Array.from({ length: waveStats(w).count }, (_, i) => variantFor(w, i + 1, revision));
const count = (kinds: string[], kind: string) => kinds.filter((k) => k === kind).length;

test('la révision 12 amène un rhinocéros par vague dès la vague 8, deux aux vagues 11 et 12', () => {
  assert.equal(CURRENT_BALANCE_REVISION, 12);
  for (let w = 1; w <= 12; w++) {
    const expected = w < 8 ? 0 : w < 11 ? 1 : 2;
    assert.equal(count(wave(w, 12), 'rhino'), expected, `vague ${w}`);
    assert.equal(count(wave(w, 11), 'rhino'), 0, `vague ${w} en révision 11`);
  }
});

test('le rhinocéros ne prend que la place d’un serpent simple, d’un vif ou d’un ressort', () => {
  for (let w = 1; w <= 12; w++) {
    const before = wave(w, 11);
    const after = wave(w, 12);
    assert.equal(after.length, before.length);
    after.forEach((kind, i) => {
      if (kind === 'rhino')
        assert.ok(['normal', 'runner', 'spring'].includes(before[i]!), `vague ${w}`);
      else assert.equal(kind, before[i], `vague ${w}, place ${i + 1}`);
    });
    // The zombie snakes keep every place they had.
    assert.equal(count(after, 'zombie'), count(before, 'zombie'));
  }
  assert.equal(variantFor(8, 1, 12), 'rhino');
  assert.equal(variantFor(8, 1, 11), 'normal');
});

test('code AVENTURE-G, niveaux et sauvegarde de version 23 pour la révision 12', () => {
  for (const difficulty of [0, 1, 2] as const) {
    const game = new Game(7, undefined, undefined, 12, undefined, undefined, difficulty);
    const departure = departureForGame(game)!;
    const code = encodeDeparture(departure);
    assert.match(code, difficulty ? new RegExp(`^AVENTURE-G-.*-L${difficulty}-`) : /^AVENTURE-G-/);
    assert.deepEqual(decodeDeparture(code), { ok: true, departure });
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).version, 23);
    const back = decodeCheckpoint(camp)!;
    assert.equal(back.balanceRevision, 12);
    assert.equal(back.difficulty, difficulty);
  }
});

test('le sans-fin version 7 joue la révision 12, la version 6 garde la 11', () => {
  assert.equal(CURRENT_ENDLESS_VERSION, 7);
  assert.equal(ENDLESS_RULES[7].balance, 12);
  assert.equal(ENDLESS_RULES[6].balance, 11);
});
