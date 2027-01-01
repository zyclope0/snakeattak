import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { CURRENT_BALANCE_REVISION, SPINOSAURUS, spinosaurusRule } from '../src/balanceRevision.ts';
import {
  CURRENT_MISSION_NEWCOMERS,
  CURRENT_MISSION_PATHS,
  createMissionRun,
} from '../src/missions.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { crystalDamage, ENDLESS_RULES, endlessStats, playedWave } from '../src/endless.ts';
import { BOON_RULES } from '../src/boons.ts';
import { readRecords, writeRecords } from '../src/endlessRecords.ts';
import { TOTAL_WAVES } from '../src/gameConstants.ts';
import { Session } from '../src/session.ts';
import { createMissionProgressController } from '../src/missionProgress.ts';
import { readFamilyBackup, writeFamilyBackup } from '../src/familyBackup.ts';
import { createCareer } from '../src/progression.ts';
import { createCapriceAlbums } from '../src/capriceAlbums.ts';

test('un nouveau départ classique prend la révision 13 et les anciens gardent leur code et leur camp', () => {
  const seed = 0xffffffff;
  for (const [game, revision, codeRule, campVersion] of [
    [new Game(seed, undefined, undefined, 7), 7, '9', 14],
    [new Game(seed, undefined, undefined, 8), 8, 'A', 17],
    [new Game(seed, undefined, undefined, 9), 9, 'C', 19],
    [new Game(seed, undefined, undefined, 10), 10, 'E', 21],
    [new Game(seed, undefined, undefined, 11), 11, 'F', 22],
    [new Game(seed, undefined, undefined, 12), 12, 'G', 23],
    [new Session(seed).game, 13, 'J', 25],
  ] as const) {
    assert.equal(game.balanceRevision, revision);
    const departure = departureForGame(game)!;
    const code = encodeDeparture(departure);
    assert.match(code, new RegExp(`^AVENTURE-${codeRule}-`));
    assert.deepEqual(decodeDeparture(code), { ok: true, departure });
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).version, campVersion);
    assert.equal(encodeCheckpoint(decodeCheckpoint(camp)!), camp);
  }
  assert.equal(spinosaurusRule(CURRENT_BALANCE_REVISION), SPINOSAURUS);
});

test('un nouveau caprice du Refuge garde ses voies, ses serpents, son code et son camp à la reprise', () => {
  const seed = 0xffffffff;
  const original = createMissionRun('refuge', seed, undefined, 2, 2);
  const fresh = createMissionRun(
    'refuge',
    seed,
    undefined,
    2,
    CURRENT_MISSION_PATHS,
    CURRENT_MISSION_NEWCOMERS,
  );
  const third = createMissionRun('refuge', seed, undefined, 2, 3);
  const fourth = createMissionRun('refuge', seed, undefined, 2, 4);
  assert.deepEqual(third, { ...original, paths: 3 });
  assert.deepEqual(fourth, { ...original, paths: 4 });
  assert.deepEqual(fresh, { ...original, paths: 4, newcomers: 'both' });
  for (const [run, rule, version] of [
    [original, '0', 16],
    [third, 'B', 18],
    [fourth, 'D', 20],
    [fresh, 'H', 24],
  ] as const) {
    const departure = { kind: 'mission', run: { ...run, caprice: 'refuge-petit' } } as const;
    const code = encodeDeparture(departure);
    assert.match(code, new RegExp(`^REFUGE-${rule}-.*-S1-`));
    assert.deepEqual(decodeDeparture(code), { ok: true, departure });
    const game = new Game(seed, undefined, departure.run);
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).version, version);
    const resumed = decodeCheckpoint(camp)!;
    assert.deepEqual(resumed.mission, departure.run);
    assert.equal(encodeCheckpoint(resumed), camp);
    for (const wrongVersion of [16, 18, 20, 24].filter((other) => other !== version))
      assert.equal(
        decodeCheckpoint(JSON.stringify({ ...JSON.parse(camp), version: wrongVersion })),
        null,
      );
    const progress = createMissionProgressController();
    assert.ok(progress.rememberCamp(game));
    const file = writeFamilyBackup(
      camp,
      createCareer().state,
      progress.state,
      createCapriceAlbums(),
    );
    const family = readFamilyBackup(file!)!;
    assert.equal(family.camp, camp);
    assert.equal(family.missions?.retryCamp, camp);
    assert.deepEqual(family.missions?.lastRuns.refuge, departure.run);
  }
});

test('les versions 3 à 8 du sans-fin reprennent après le roi avec les règles et cadeaux de la version 2', () => {
  const session = new Session(7);
  session.restartEndless(7);
  const current = session.game;
  assert.equal(current.endless?.version, 8);
  assert.equal(current.balanceRevision, 13);
  const two = ENDLESS_RULES[2];
  for (const later of [
    ENDLESS_RULES[3],
    ENDLESS_RULES[4],
    ENDLESS_RULES[5],
    ENDLESS_RULES[6],
    ENDLESS_RULES[7],
    current.endless!,
  ]) {
    assert.equal(BOON_RULES[later.version], BOON_RULES[two.version]);
    for (const wave of [0, 1, 4, 8, TOTAL_WAVES])
      assert.equal(playedWave(later, 2, wave), playedWave(two, 2, wave));
    assert.equal(crystalDamage(later, 2, 9), crystalDamage(two, 2, 9));
    assert.deepEqual(
      endlessStats({ hp: 10, damage: 5, reward: 20 }, later, 2),
      endlessStats({ hp: 10, damage: 5, reward: 20 }, two, 2),
    );
  }
  for (const rules of [
    ENDLESS_RULES[1],
    two,
    ENDLESS_RULES[3],
    ENDLESS_RULES[4],
    ENDLESS_RULES[5],
    ENDLESS_RULES[6],
    current.endless!,
  ]) {
    const game = new Game(7, undefined, undefined, rules.balance, undefined, rules);
    game.wave = TOTAL_WAVES - 1;
    assert.ok(game.startWave());
    game.remaining = 0;
    game.enemies = [];
    game.eggs = [];
    game.step(1 / 30);
    assert.equal(game.kings, 1);
    assert.ok(game.chooseReward(game.boonOffer[0]));
    const camp = encodeCheckpoint(game)!;
    assert.equal(JSON.parse(camp).endless, rules.version);
    const resumed = decodeCheckpoint(camp)!;
    assert.deepEqual(resumed.endless, game.endless);
    assert.deepEqual(resumed.boons, game.boons);
    assert.equal(resumed.kings, 1);
    assert.equal(encodeCheckpoint(resumed), camp);
    const record = [{ wave: TOTAL_WAVES, kings: 1, rules: rules.version, run: 7 }];
    assert.deepEqual(readRecords(writeRecords(record)), record);
  }
});
