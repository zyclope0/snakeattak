import { kinds } from '../data.ts';
import type { Kind } from '../data.ts';
import { attackDamage, incomingDamage } from '../unitRules.ts';
import type { Game } from '../game.ts';
import type { Entity } from './state.ts';
import { faceToward, forgetPath, nearestTo } from './state.ts';
import { moveUnit } from './movement.ts';

/**
 * The hypnotist snake (thirteenth revision, idea of the child, « Écoute-moi ! »): it holds the
 * nearest ally within its gaze, one at a time. The ally walks to its nearest friend and strikes
 * it, until the snake falls, reaches the crystal, or the wave ends. The dinosaurs, the tank and
 * the fence do not listen. Values agreed with the parent on 1 January 2027.
 */
export const HYPNOSIS = {
  /** How far the snake catches an ally's eye. */
  gaze: 130,
  /** Seconds before it looks for another ally, once it has lost one. */
  wait: 5,
  /** The allies aim at it first: as if it stood this much nearer. */
  urgency: 300,
} as const;
/** Those who do not listen; every other ally does, the hero included. */
export const HYPNOSIS_PROOF: ReadonlySet<Entity['kind']> = new Set<Kind>([
  'dino',
  'raptor',
  'triceratops',
  'stegosaurus',
  'trex',
  'spinosaurus',
  'diplodocus',
  'tank',
  'wall',
]);

export function wakeUp(ally: Entity) {
  if (ally.hypnotisedBy === undefined) return;
  delete ally.hypnotisedBy;
  ally.targetId = null;
  forgetPath(ally);
}
/** Frees the allies whose snake is gone, then lets each hypnotist look for one. */
export function updateHypnosis(game: Game, dt: number) {
  for (const u of game.units)
    if (
      u.hypnotisedBy !== undefined &&
      !game.enemies.some((e) => e.id === u.hypnotisedBy && e.hp > 0)
    )
      wakeUp(u);
  for (const e of game.enemies) {
    if (e.variant !== 'hypnotist' || e.hp <= 0) continue;
    if (game.units.some((u) => u.hypnotisedBy === e.id && u.hp > 0)) {
      e.gazeWait = HYPNOSIS.wait;
      continue;
    }
    e.gazeWait = Math.max(0, (e.gazeWait ?? 0) - dt);
    if (e.gazeWait > 0) continue;
    const victim = nearestTo(
      e,
      game.units,
      (u) =>
        u.hp > 0 &&
        u.hypnotisedBy === undefined &&
        !HYPNOSIS_PROOF.has(u.kind) &&
        game.distance(u, e) <= HYPNOSIS.gaze,
      undefined,
      game.hypot,
    );
    if (!victim) continue;
    victim.hypnotisedBy = e.id;
    e.gazeWait = HYPNOSIS.wait;
    victim.targetId = null;
    forgetPath(victim);
  }
}
/**
 * The turn of a hypnotised ally: it walks to its nearest friend and strikes it. The friend it
 * has just struck, or undefined. A healer only stands there: nobody is bandaged.
 */
export function strikeFriend(game: Game, u: Entity, dt: number): Entity | undefined {
  const d = kinds[u.kind as Kind];
  if (!d.damage) return undefined;
  const friend = nearestTo(
    u,
    game.units,
    (v) => v !== u && v.hp > 0 && v.hypnotisedBy === undefined && v.kind !== 'wall',
    undefined,
    game.hypot,
  );
  if (!friend) return undefined;
  faceToward(u, friend);
  if (game.distance(u, friend) > d.range) {
    moveUnit(game, u, friend, d.speed, dt);
    return undefined;
  }
  if (u.cool > 0) return undefined;
  friend.hp -= incomingDamage(friend.kind as Kind, attackDamage(u.kind as Kind, 0));
  u.cool = d.rate;
  u.state = 'attack';
  return friend;
}
