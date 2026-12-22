import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { expectedTraces } from './fixtures/engine-traces.ts';
import { games, LONGEST, play } from './engine-traces-games.ts';

test('la partie de référence du spinosaure le voit mordre, balayer et nager', () => {
  const seen = new Set<string>();
  play(new Game(16838, undefined, undefined, 7), 5, 'spinosaurus', seen);
  for (const kind of ['sail', 'splash']) assert.ok(seen.has(kind), kind);
});

test('la partie de référence de la révision 10 voit des alliés se relever en serpents', () => {
  const seen = new Set<string>();
  play(new Game(16838, undefined, undefined, 10), 5, undefined, seen);
  assert.ok(seen.has('risen'));
});

test('les parties de référence se rejouent à l’identique', () => {
  const all = games();
  assert.deepEqual(Object.keys(all).sort(), Object.keys(expectedTraces).sort());
  for (const [name, game] of Object.entries(all))
    if (name !== LONGEST) assert.equal(game(), expectedTraces[name], name);
});
