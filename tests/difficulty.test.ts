import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { waveStats } from '../src/data.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { DIFFICULTY_FACTORS } from '../src/difficulty.ts';
import { ENDLESS_RULES } from '../src/endless.ts';
import { addRecord, readRecords, recordsAtLevel, writeRecords } from '../src/endlessRecords.ts';
import { Game } from '../src/game.ts';
import { createMissionRun } from '../src/missions.ts';
import { createCareer, readCareerState, starsAtLevel } from '../src/progression.ts';

// The three levels, decided by the parent on 18 December 2026. The factors are retyped here on
// purpose: a change in src/difficulty.ts must be seen.
const at = (level: 0 | 1 | 2, seed = 7) =>
  new Game(seed, undefined, undefined, 10, undefined, undefined, level);

test('Facile est le jeu d’avant ; Normal et Difficile rendent les serpents plus solides', () => {
  assert.deepEqual(DIFFICULTY_FACTORS, {
    0: { hp: 1, bite: 1 },
    1: { hp: 1.45, bite: 1.05 },
    2: { hp: 1.6, bite: 1.2 },
  });
  const wave = waveStats(5);
  const base = at(0).strengthen(wave);
  assert.deepEqual(new Game(7, undefined, undefined, 10).strengthen(wave), base);
  const hard = at(2).strengthen(wave);
  assert.ok(Math.abs(hard.hp - base.hp * 1.6) < 1e-9);
  assert.ok(Math.abs(hard.damage - base.damage * 1.2) < 1e-9);
  assert.equal(hard.reward, base.reward);
  assert.equal(hard.count, base.count);
});

test('un niveau n’existe que dans l’aventure classique et sans fin de la révision 10', () => {
  assert.throws(() => new Game(7, undefined, undefined, 9, undefined, undefined, 1));
  assert.throws(
    () => new Game(7, undefined, createMissionRun('refuge', 7), 1, undefined, undefined, 2),
  );
  assert.throws(() => new Game(7, undefined, undefined, 10, undefined, undefined, 3 as 1));
  const rules = ENDLESS_RULES[5];
  assert.equal(new Game(7, undefined, undefined, 10, undefined, rules, 2).difficulty, 2);
});

test('le code de départ porte le niveau ; Facile et les anciens codes ne changent pas', () => {
  const facile = encodeDeparture({ kind: 'classic', seed: 4242, balance: 10 });
  assert.match(facile, /^AVENTURE-E-\w{4}-\w{4}-\w{2}$/);
  for (const difficulty of [1, 2] as const) {
    const code = encodeDeparture({ kind: 'classic', seed: 4242, balance: 10, difficulty });
    assert.match(code, new RegExp(`^AVENTURE-E-\\w{4}-\\w{4}-L${difficulty}-\\w{2}$`));
    assert.deepEqual(decodeDeparture(code), {
      ok: true,
      departure: { kind: 'classic', seed: 4242, balance: 10, difficulty },
    });
    assert.equal(encodeDeparture(departureForGame(at(difficulty, 4242))!), code);
  }
  assert.deepEqual(decodeDeparture(facile), {
    ok: true,
    departure: { kind: 'classic', seed: 4242, balance: 10 },
  });
  assert.throws(() => encodeDeparture({ kind: 'classic', seed: 1, balance: 9, difficulty: 1 }));
  // A level written by hand on another revision is not a code of the game.
  const old = encodeDeparture({ kind: 'classic', seed: 4242, balance: 9 });
  assert.equal(decodeDeparture(old.replace(/-(\w\w)$/, '-L1-$1')).ok, false);
});

test('la sauvegarde garde le niveau ; un camp Facile s’écrit comme avant', () => {
  const facile = encodeCheckpoint(at(0))!;
  assert.doesNotMatch(facile, /difficulty/);
  const hard = encodeCheckpoint(at(2))!;
  assert.equal(decodeCheckpoint(hard)!.difficulty, 2);
  assert.equal(decodeCheckpoint(facile)!.difficulty, 0);
  for (const wrong of [0, 3, '1', null])
    assert.equal(
      decodeCheckpoint(hard.replace('"difficulty":2', `"difficulty":${JSON.stringify(wrong)}`)),
      null,
    );
});

test('chaque niveau garde ses étoiles, et le dernier niveau choisi', () => {
  const career = createCareer();
  const game = at(1);
  game.campaign.chapterStars[0] = 3;
  career.sync(game);
  assert.deepEqual(starsAtLevel(career.state, 0), [0, 0, 0]);
  assert.deepEqual(starsAtLevel(career.state, 1), [3, 0, 0]);
  assert.deepEqual(starsAtLevel(career.state, 2), [0, 0, 0]);
  career.chooseLevel(2);
  const again = readCareerState(JSON.stringify(career.state))!;
  assert.equal(again.level, 2);
  assert.deepEqual(again.levelStars, [
    [3, 0, 0],
    [0, 0, 0],
  ]);
  career.chooseLevel(0);
  assert.equal(Object.hasOwn(career.state, 'level'), false);
  assert.equal(readCareerState(JSON.stringify({ ...career.state, level: 3 })), null);
});

test('chaque niveau garde ses cinq records du sans-fin', () => {
  let records = readRecords(null);
  for (let run = 1; run <= 5; run++)
    records = addRecord(records, { wave: 12 + run, kings: 1, rules: 5, run }).records;
  for (let run = 6; run <= 12; run++)
    records = addRecord(records, { wave: 30, kings: 2, rules: 5, run, level: 2 }).records;
  assert.equal(recordsAtLevel(records, 0).length, 5);
  assert.equal(recordsAtLevel(records, 2).length, 5);
  assert.deepEqual(readRecords(writeRecords(records)), records);
  const first = addRecord(records, { wave: 13, kings: 1, rules: 5, run: 99, level: 1 });
  assert.equal(first.best, true);
  assert.equal(
    readRecords(
      JSON.stringify({ version: 1, best: [{ wave: 3, kings: 0, rules: 4, run: 1, level: 1 }] }),
    ).length,
    0,
  );
});
