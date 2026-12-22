import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_MISSION_NEWCOMERS,
  MISSIONS,
  MISSION_SETUPS,
  createMissionRun,
  isPersistableMissionRun,
  missionSetup,
  missionWave,
  readMissionRun,
} from '../src/missions.ts';
import type { MissionRun } from '../src/missions.ts';
import { CAPRICES, CREATOR_CHALLENGES } from '../src/caprices.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { zombieRule, zombieRuleOf } from '../src/balanceRevision.ts';
import { Game } from '../src/game.ts';
import { planExpedition } from '../src/expeditionPlan.ts';
import { CURRENT_EXPEDITION_VERSION } from '../src/expeditionTuning.ts';

const seed = 0x2b1e3a;
/** Every setup of every mission and challenge, with the newcomers of today or without. */
function runs(newcomers?: 'both') {
  const ids = [
    ...MISSIONS.map((m) => ({ missionId: m.id, caprice: undefined })),
    ...[...CAPRICES, ...CREATOR_CHALLENGES].map((c) => ({
      missionId: c.missionId,
      caprice: c.id,
    })),
  ];
  return ids.flatMap(({ missionId, caprice }) =>
    Array.from({ length: MISSION_SETUPS }, (_, slot) =>
      readMissionRun({
        missionId,
        balance: 2,
        paths: 4,
        ...(newcomers ? { newcomers } : {}),
        ...(missionId === 'refuge' ? { rules: 2 } : {}),
        ...(caprice ? { caprice } : {}),
        seed,
        ...missionSetup(slot),
      })!,
    ),
  );
}
const count = (kinds: readonly string[], kind: string) => kinds.filter((k) => k === kind).length;

test('un nouveau départ de mission ou de défi amène le rhinocéros et le zombie', () => {
  assert.equal(CURRENT_MISSION_NEWCOMERS, 'both');
  const before = runs();
  const after = runs('both');
  assert.equal(after.length, (MISSIONS.length + 36) * MISSION_SETUPS);
  for (const [i, run] of after.entries()) {
    const waves = MISSIONS.find((m) => m.id === run.missionId)!.waves.length;
    for (let local = 1; local <= waves; local++) {
      const old = missionWave(before[i], local).composition;
      const now = missionWave(run, local).composition;
      assert.equal(now.length, old.length);
      assert.equal(count(old, 'rhino') + count(old, 'zombie'), 0);
      // The rhinoceros in the last wave, the zombie in the one before, nowhere else.
      assert.equal(count(now, 'rhino'), local === waves ? 1 : 0);
      assert.equal(count(now, 'zombie'), local === waves - 1 ? 1 : 0);
      const changed = now.flatMap((kind, place) => (kind === old[place] ? [] : [place]));
      assert.equal(changed.length, local >= waves - 1 ? 1 : 0);
      for (const place of changed) assert.ok(['normal', 'runner', 'armored'].includes(old[place]));
    }
  }
});

test('le zombie des nouveaux départs de mission suit les règles de la révision 11', () => {
  const run = createMissionRun('sonnette', seed, undefined, 2, 4, 'both');
  assert.equal(zombieRuleOf(new Game(seed, undefined, run)), zombieRule(11));
  const old = createMissionRun('sonnette', seed, undefined, 2, 4);
  assert.equal(zombieRuleOf(new Game(seed, undefined, old)), null);
});

test('les anciens départs gardent leurs serpents et les nouveaux serpents demandent les chemins 4', () => {
  const run = createMissionRun('course', seed, undefined, 2, 4);
  assert.equal(readMissionRun({ ...run, newcomers: 'both' })?.newcomers, 'both');
  assert.equal(readMissionRun({ ...run, newcomers: 'tous' }), null);
  assert.equal(readMissionRun({ ...run, paths: 3, newcomers: 'both' }), null);
  assert.throws(() => createMissionRun('course', seed, undefined, 2, 3, 'both'));
  // One newcomer alone only exists in the expedition: no code, no saved camp.
  assert.equal(isPersistableMissionRun({ ...run, newcomers: 'rhino' }), false);
  assert.equal(isPersistableMissionRun({ ...run, newcomers: 'both' }), true);
  const alone = new Game(seed, undefined, { ...run, newcomers: 'rhino' });
  assert.equal(departureForGame(alone), null);
  const code = encodeDeparture({ kind: 'mission', run });
  assert.match(code, /^VIFS-D-/);
  assert.equal(
    (decodeDeparture(code) as { departure: { run: MissionRun } }).departure.run.newcomers,
    undefined,
  );
  const fresh = { ...run, newcomers: 'both' as const };
  const newCode = encodeDeparture({ kind: 'mission', run: fresh });
  assert.match(newCode, /^VIFS-H-/);
  assert.deepEqual(decodeDeparture(newCode), {
    ok: true,
    departure: { kind: 'mission', run: fresh },
  });
  // The great adventure never writes this rule.
  assert.equal(decodeDeparture(newCode.replace('VIFS', 'AVENTURE')).ok, false);
});

test("l'Expédition 9 amène le rhinocéros, puis le zombie, puis les deux, aux trois carrefours", () => {
  assert.equal(CURRENT_EXPEDITION_VERSION, 9);
  for (const voyage of [1, 77, 4242]) {
    const nine = planExpedition(voyage, 9)!;
    const eight = planExpedition(voyage, 8)!;
    for (const [t, tableau] of nine.tableaux.entries()) {
      let fork = 0;
      for (const [s, step] of tableau.entries()) {
        const old = eight.tableaux[t][s];
        if (step.kind === 'halt') continue;
        if (step.kind === 'battle') {
          assert.deepEqual(step, old);
          assert.equal(step.battle.run.newcomers, undefined);
          continue;
        }
        const expected = (['rhino', 'zombie', 'both'] as const)[fork++];
        assert.equal(old.kind, 'fork');
        for (const path of ['calm', 'brave'] as const) {
          assert.equal(step[path].run.newcomers, expected);
          // Only the newcomers change: the map of the voyage stays the same.
          const { newcomers: _, ...run } = step[path].run;
          assert.deepEqual(run, (old as typeof step)[path].run);
        }
      }
    }
  }
});
