import test from 'node:test';
import assert from 'node:assert/strict';
import { expectedTraces } from './fixtures/engine-traces.ts';
import { games, LONGEST } from './engine-traces-games.ts';

// Apart from `engine-traces.test.ts` so that both are played at the same time.
test('la plus longue partie de référence se rejoue à l’identique', () => {
  assert.equal(games()[LONGEST](), expectedTraces[LONGEST]);
});
