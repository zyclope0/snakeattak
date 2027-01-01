import type { Entity } from './state.ts';
import type { Game } from '../game.ts';

/**
 * The poison snake (thirteenth revision, idea of the child, values agreed with the parent on
 * 1 January 2027 after 8 400 simulated games): its bite poisons any ally but the fence. The
 * poison hurts again and again, until two bandages have cured it or the wave ends. Another
 * bite asks for two bandages again and never hurts faster.
 */
export const POISON = { damage: 4, every: 2, heals: 2 } as const;
/** Bandages still needed, and seconds before the poison hurts again. */
export type Venom = { heals: number; cool: number };

export function poisonBite(source: Entity, target: Entity) {
  if (source.variant !== 'poison' || target.kind === 'wall') return;
  target.venom = { heals: POISON.heals, cool: target.venom?.cool ?? POISON.every };
}
/** One bandage: the second one ends the poison. */
export function easeVenom(ally: Entity) {
  if (ally.venom && --ally.venom.heals <= 0) delete ally.venom;
}
export function clearVenom(ally: Entity) {
  delete ally.venom;
}
/** The poison passes through armour and training: it is already inside. */
export function sufferVenom(game: Game, dt: number) {
  for (const u of game.units) {
    if (!u.venom || u.hp <= 0) continue;
    u.venom.cool -= dt;
    if (u.venom.cool > 0) continue;
    u.venom.cool = POISON.every;
    u.hp -= POISON.damage;
  }
}
