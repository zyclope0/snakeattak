import assert from 'node:assert/strict';
import test from 'node:test';
import { Game } from '../src/game.ts';

test('a new classic game uses fixed distances for a real wave', () => {
  const nativeDistance = Math.hypot;
  let nativeCalls = 0;
  Math.hypot = (...args: number[]) => {
    nativeCalls++;
    return nativeDistance(...args);
  };
  try {
    const game = new Game(777, undefined, undefined, 8);
    assert.ok(game.startWave());
    for (let tick = 0; tick < 900 && game.status === 'fighting'; tick++) game.step(1 / 30);
    assert.ok(game.enemies.length > 0 || game.kills > 0);
    assert.equal(nativeCalls, 0);
  } finally {
    Math.hypot = nativeDistance;
  }
});

test("a historical classic game keeps the engine's distance", () => {
  const nativeDistance = Math.hypot;
  let nativeCalls = 0;
  Math.hypot = (...args: number[]) => {
    nativeCalls++;
    return nativeDistance(...args);
  };
  try {
    const game = new Game(777, undefined, undefined, 7);
    assert.ok(game.startWave());
    for (let tick = 0; tick < 120; tick++) game.step(1 / 30);
    assert.ok(nativeCalls > 0);
  } finally {
    Math.hypot = nativeDistance;
  }
});
