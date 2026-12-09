import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.ts';
import { kinds } from '../src/data.ts';
import type { Kind } from '../src/data.ts';
import { createEntity, forgetPath } from '../src/engine/state.ts';
import { moveUnit } from '../src/engine/movement.ts';
import { missionLevel } from '../src/levels.ts';
import { blocked, straightPath } from '../src/navigation.ts';
import { stableHypot } from '../src/geometry.ts';

const DT = 1 / 30;
/** A fight of the great adventure, with only the allies and the snakes the test places. */
function fight(revision: 8 | 9) {
  const game = new Game(5, undefined, undefined, revision);
  game.units = [];
  game.wave = 4;
  game.startWave();
  game.remaining = 0;
  game.eggs = [];
  game.enemies = [];
  const ally = (kind: Kind, x: number, y: number) => {
    const u = createEntity(game, kind, x, y, 5000);
    u.homeX = x;
    u.homeY = y;
    game.units.push(u);
    return u;
  };
  return { game, ally };
}

/** One ally holds a snake at the end of the middle bridge; who else strikes it in 10 s? */
function helpers(revision: 8 | 9): Kind[] {
  const { game, ally } = fight(revision);
  ally('shield', 604, 324);
  const behind = [
    ally('club', 670, 324),
    ally('knight', 650, 360),
    ally('archer', 720, 324),
    ally('dragon', 700, 350),
    ally('tank', 760, 324),
    ally('ninja', 760, 290),
    ally('hero', 780, 324),
  ];
  // Out of its sector and out of reach: this guard keeps its own bridge.
  const otherLane = ally('club', 700, 468);
  const snake = createEntity(game, 'snake', 540, 335, 1e6);
  snake.variant = 'normal';
  snake.lane = 1;
  snake.stage = 2;
  game.enemies.push(snake);
  const struck = new Set<Kind>();
  for (let i = 0; i < 300; i++) {
    game.step(DT);
    for (const u of behind) if (u.state === 'attack') struck.add(u.kind as Kind);
  }
  assert.equal(snake.state, 'attack');
  assert.ok(snake.x < 600, 'the snake is held on the bridge');
  assert.ok(Math.abs(otherLane.y - 468) < 20, 'the other bridge keeps its guard');
  return [...struck].sort();
}
test('quand un allié tient un serpent au pont, ceux de derrière viennent l’aider', () => {
  assert.deepEqual(helpers(8), [], 'an older game keeps the fight it had');
  assert.deepEqual(helpers(9), ['archer', 'club', 'dragon', 'hero', 'knight', 'ninja', 'tank']);
});

test('un tireur attend toujours un serpent qui traverse sans être arrêté', () => {
  const { game, ally } = fight(9);
  const archer = ally('archer', 720, 324);
  const snake = createEntity(game, 'snake', 530, 324, 1e6);
  snake.variant = 'normal';
  snake.lane = 1;
  snake.stage = 2;
  game.enemies.push(snake);
  game.step(DT);
  assert.equal(snake.state, 'move');
  assert.equal(archer.targetId, null);
});

test('un allié va droit au but, à toute sa vitesse', () => {
  const goal = { x: 900, y: 468 };
  const seconds = (revision: 8 | 9, kind: Kind) => {
    const { game, ally } = fight(revision);
    const u = ally(kind, 720, 420);
    const ideal = Math.hypot(goal.x - u.x, goal.y - u.y) / kinds[kind].speed;
    let steps = 0;
    while (game.distance(u, goal) > 20 && steps < 600) {
      moveUnit(game, u, goal, kinds[kind].speed, DT);
      steps++;
    }
    return (steps * DT) / ideal;
  };
  for (const kind of ['ninja', 'raptor', 'club'] as const) {
    assert.ok(seconds(9, kind) <= 1.02, `${kind}: ${seconds(9, kind)}`);
    assert.ok(seconds(8, kind) > seconds(9, kind), `${kind}: an older game keeps its walk`);
  }
});

test('un allié contourne les rochers et arrive, même poussé contre l’un d’eux', () => {
  for (const layout of [0, 1, 2] as const) {
    const level = missionLevel(layout);
    const free: { x: number; y: number }[] = [];
    // Off the grid on purpose: allies push each other anywhere in the camp.
    for (let x = 603; x <= 984; x += 31)
      for (let y = 111; y <= 540; y += 29)
        if (!blocked(x, y, level, stableHypot)) free.push({ x, y });
    const { game, ally } = fight(9);
    Object.defineProperty(game, 'level', { value: level });
    const u = ally('ninja', 780, 324);
    const goals = [
      { x: 612, y: 180 },
      { x: 960, y: 324 },
      { x: 612, y: 468 },
    ];
    for (const from of free)
      for (const goal of goals) {
        Object.assign(u, from);
        forgetPath(u);
        assert.ok(straightPath(u, goal, level, stableHypot).length, `${from.x},${from.y}`);
        let steps = 0;
        while (game.distance(u, goal) > 1 && steps++ < 400) {
          moveUnit(game, u, goal, kinds.ninja.speed, DT);
          assert.equal(blocked(u.x, u.y, level, stableHypot), false);
        }
        assert.ok(steps < 400, `layout ${layout}: ${from.x},${from.y} to ${goal.x},${goal.y}`);
      }
  }
});

test('un marcheur arrivé ne garde pas l’allure de la marche', () => {
  const { game, ally } = fight(9);
  const u = ally('club', 720, 324);
  // The king's court calls the walk without resetting the state first.
  u.state = 'move';
  moveUnit(game, u, { x: u.x, y: u.y }, 0, DT);
  assert.equal(u.state, 'idle');
});
