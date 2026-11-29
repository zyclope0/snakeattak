import assert from 'node:assert/strict';
import test from 'node:test';
import { levelForWave, type Level } from '../src/levels.ts';
import { findPath, nearestCampPoint } from '../src/navigation.ts';

const start = { x: 756, y: 324 };
const end = { x: 780, y: 324 };
const boundaryRock = { x: 783, y: 328, r: 5 + 1e-11 };
// Make the two strategies disagree at one rock boundary without relying on a JS engine.
const alternateHypot = (dx: number, dy: number) => Math.hypot(dx, dy) + 1e-10;

test('each distance strategy keeps its own cached paths on the same map', () => {
  const level: Level = {
    ...levelForWave(1),
    id: 'distance-paths',
    rocks: [boundaryRock],
  };
  assert.deepEqual(findPath(start, end, level, 2, alternateHypot), [end]);
  assert.deepEqual(findPath(start, end, level, 2), []);
  assert.deepEqual(findPath(start, end, level, 2, alternateHypot), [end]);
});

test('camp candidates are available under the distance rule that made them', () => {
  const goal = { x: 781, y: 324 };
  const level: Level = {
    ...levelForWave(1),
    id: 'distance-camp',
    rocks: [boundaryRock, { ...goal, r: 0.25 }],
  };
  assert.deepEqual(nearestCampPoint(goal, level), { x: 792, y: 324 });
  assert.deepEqual(nearestCampPoint(goal, level, [], alternateHypot), end);
});

test('a cached segment obstruction does not carry over to another distance rule', () => {
  const level: Level = {
    ...levelForWave(1),
    id: 'distance-edge-cache',
    rocks: [{ x: 768, y: 327, r: 2 + 1e-11 }],
  };
  assert.deepEqual(findPath(start, end, level, 2), [{ x: 756, y: 300 }, { x: 780, y: 300 }, end]);
  assert.deepEqual(findPath(start, end, level, 2, alternateHypot), [end]);
});

test('the third path revision still walks around an obstacle between open cells', () => {
  const level: Level = {
    ...levelForWave(1),
    id: 'distance-edge-between-cells',
    rocks: [{ x: 768, y: 324, r: 1.5 }],
  };
  assert.deepEqual(findPath(start, end, level, 3), [{ x: 756, y: 300 }, { x: 780, y: 300 }, end]);
});
