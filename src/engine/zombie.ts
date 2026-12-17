import type { Kind } from '../data.ts';
import { waveStats } from '../data.ts';
import { LANES } from '../ai.ts';
import type { EnemyKind } from '../enemies.ts';
import { zombieRule } from '../balanceRevision.ts';
import { CRYSTAL_X } from '../boardLandmarks.ts';
import type { Point } from '../navigation.ts';
import type { Game } from '../game.ts';
import type { Entity } from './state.ts';
import { addEffect, nearestTo, nextRandom } from './state.ts';
import { standable } from './field.ts';
import { landAt } from './landing.ts';
import { spawnSnake } from './spawning.ts';

/**
 * The zombie snake (tenth revision, idea of the child: « Il y a un nouveau serpent zombie qui
 * transforme nos alliés »). An ally it has bitten and that falls in the same wave, whoever
 * strikes the last blow, may get up as a snake of its own trade. A bandage cures the bite.
 */

/** An ally on the ground that is about to get up as a snake. */
export type Rising = Point & { id: number; kind: Kind; riseIn: number };

/** The trade an ally keeps as a zombie snake. The hero and the fence never turn. */
export const ZOMBIE_OF: Readonly<Partial<Record<Kind, EnemyKind>>> = Object.freeze({
  club: 'normal',
  archer: 'spitter',
  dragon: 'spitter',
  ninja: 'shadow',
  raptor: 'runner',
  cavalry: 'runner',
  shield: 'armored',
  knight: 'armored',
  mutantRock: 'armored',
  triceratops: 'armored',
  stegosaurus: 'armored',
  bat: 'fang',
  twohead: 'fang',
  dino: 'fang',
  trex: 'fang',
  spinosaurus: 'fang',
  tank: 'clockwork',
  mutantStretch: 'spring',
  medic: 'courtHealer',
  nurse: 'courtHealer',
});

/** Only the zombie snake itself marks an ally: one that has turned never does. */
export function markBite(source: Entity, target: Entity) {
  if (source.variant === 'zombie' && ZOMBIE_OF[target.kind as Kind]) target.bitten = true;
}
export function cureBite(ally: Entity) {
  delete ally.bitten;
}
/** A bitten ally has just fallen: one random draw says whether it will get up. */
export function fallBitten(game: Game, ally: Entity) {
  const rule = zombieRule(game.balanceRevision);
  if (!rule || !ally.bitten || nextRandom(game) >= rule.chance) return;
  game.rising.push({
    id: ally.id,
    kind: ally.kind as Kind,
    x: ally.x,
    y: ally.y,
    riseIn: rule.riseIn,
  });
}
/** Those whose time has come get up where they fell and walk to the crystal. */
export function raiseZombies(game: Game, dt: number) {
  for (const body of game.rising) {
    body.riseIn -= dt;
    if (body.riseIn > 0) continue;
    const lane = nearestLane(body.y);
    const place = risingPlace(game, body, lane, zombieRule(game.balanceRevision)!.crystalGap);
    const { hp } = game.strengthen(waveStats(game.difficultyWave));
    const snake = spawnSnake(game, place.x, place.y, lane, hp, false, ZOMBIE_OF[body.kind]);
    snake.risen = true;
    landAt(game, snake, place.x, place.y);
    addEffect(game, snake, snake, 'hit');
  }
  if (game.rising.length) game.rising = game.rising.filter((body) => body.riseIn > 0);
}
const nearestLane = (y: number) =>
  LANES.reduce((best, lane, i) => (Math.abs(lane - y) < Math.abs(LANES[best] - y) ? i : best), 0);
/** Where it fell, but short of the crystal; else the first free place back along its lane. */
function risingPlace(game: Game, body: Point, lane: number, gap: number): Point {
  const x = Math.min(body.x, CRYSTAL_X - gap);
  const places = [
    { x, y: body.y },
    ...[0, 30, 60, 90].map((back) => ({ x: x - back, y: LANES[lane] })),
  ];
  return places.find((p) => standable(p.x, p.y, game.level, game.hypot)) ?? places[1];
}
/** A healer that has turned bandages the nearest wounded snake, never the king nor his court. */
export function tendZombies(game: Game, dt: number) {
  const rule = zombieRule(game.balanceRevision);
  if (!rule) return;
  for (const healer of game.enemies) {
    if (!healer.risen || healer.variant !== 'courtHealer' || healer.hp <= 0) continue;
    healer.healCool = Math.max(0, (healer.healCool ?? 0) - dt);
    if (healer.healCool > 0) continue;
    const patient = nearestTo(
      healer,
      game.enemies,
      (e) =>
        e !== healer &&
        e.hp > 0 &&
        e.hp < e.maxHp &&
        !e.boss &&
        !e.court &&
        // Its plate, once broken, stays broken: a clockwork snake is never mended.
        e.variant !== 'clockwork' &&
        game.distance(e, healer) <= rule.healRange,
      undefined,
      game.hypot,
    );
    if (!patient) continue;
    patient.hp = Math.min(patient.maxHp, patient.hp + rule.heal);
    healer.healCool = rule.healEvery;
    healer.state = 'heal';
    addEffect(game, healer, patient, 'heal');
  }
}
