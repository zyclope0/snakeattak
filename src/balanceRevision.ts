import { kinds } from './data.ts';
import type { Kind } from './data.ts';
import * as TEXT from './texts/fr/battle.ts';

/**
 * The revisions of the balance. A game keeps the one it started with: an old starting code
 * and an old save replay exactly as they did.
 *   1  the first balance              2  three prices lowered (10 November 2026)
 *   3  an egg when a wave drags on, in the great adventure (15 November 2026)
 *   4  three new snakes in the great adventure (16 November 2026)
 *   5  the ninja snake teleports behind the ally that strikes it first (18 November 2026)
 *   6  the grasshopper snake leaps over the line of allies once (18 November 2026)
 *   7  the spinosaurus, a new ally of the great adventure (19 November 2026)
 *   8  the seventh revision with fixed distance arithmetic for new departures
 *   9  the allies walk straight and help at the bridges (fourth path rules, 8 December 2026)
 *  10  the zombie snake: an ally it has bitten may get up as a snake (17 December 2026)
 *  11  the zombie snake turns every bitten ally that falls and has more life (18 December 2026)
 *  12  the rhinoceros snake, one per wave from the eighth, two in the last two (22 December 2026)
 *  13  the Diplodocus, and the poison, hypnotist and walking snakes (1 January 2027)
 */
export const BALANCE_REVISIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
export type BalanceRevision = (typeof BALANCE_REVISIONS)[number];
export const CURRENT_BALANCE_REVISION: BalanceRevision = 13;
export const isBalanceRevision = (value: unknown): value is BalanceRevision =>
  (BALANCE_REVISIONS as readonly unknown[]).includes(value);
/** From the third on, a revision exists in the great adventure only: no expedition has it. */
export type ClassicRevision = Exclude<BalanceRevision, 1 | 2>;
export const isClassicRevision = (value: unknown): value is ClassicRevision =>
  isBalanceRevision(value) && value >= 3;
/**
 * The life of the snakes against allies that walk straight and help at the bridges (fourth
 * path rules), measured so that each mode stays about as hard as it was
 * (docs/equilibrage/BILAN-DEPLACEMENTS.md). The endless adventure takes the one of the great adventure.
 */
export const WALK_HP = Object.freeze({ mission: 1.1, expedition: 1.2, adventure: 1.2 });
/** Historical prices remain the default for callers replaying an old departure. */
export function balanceRecruitPrice(kind: Kind, revision: BalanceRevision = 1): number {
  if (!isBalanceRevision(revision)) throw new RangeError(TEXT.revisionInvalide);
  if (revision >= 2) {
    if (kind === 'trex') return 340;
    if (kind === 'dragon') return 210;
    if (kind === 'tank') return 440;
  }
  return kinds[kind].cost;
}

/**
 * An egg that arrives when a wave of the great adventure drags on (idea of the child, values
 * chosen by the parent on 15 November 2026 after 240 simulated games): the first after
 * `after` seconds of a wave, the next every `every` seconds, `most` at most in one wave. Each
 * hatches `count` ordinary snakes `hatchIn` seconds later.
 */
export type LateEggRule = Readonly<{
  after: number;
  every: number;
  most: number;
  hatchIn: number;
  count: number;
}>;
const LATE_EGGS: LateEggRule = Object.freeze({
  after: 45,
  every: 15,
  most: 2,
  hatchIn: 8,
  count: 2,
});
/** Null before the third revision: older games never see such an egg. */
export const lateEggRule = (revision: BalanceRevision): LateEggRule | null =>
  revision >= 3 ? LATE_EGGS : null;

/**
 * The ninja snake of the fifth revision (idea of the child, rule chosen by the parent on
 * 18 November 2026): the first blow still misses it, and it comes back behind the ally that
 * struck, `behind` board units on that ally's back. Before, it only dodged.
 */
export type NinjaTeleport = Readonly<{ behind: number }>;
const NINJA_TELEPORT: NinjaTeleport = Object.freeze({ behind: 34 });
export const ninjaTeleport = (revision: BalanceRevision): NinjaTeleport | null =>
  revision >= 5 ? NINJA_TELEPORT : null;

/**
 * The grasshopper snake of the sixth revision (idea of the child, 18 November 2026): it walks
 * like the others until an ally stands within `reach` ahead of it on its road (`band` up or
 * down), then leaps once over the line: the allies of its road within `depth` ahead of it. It
 * lands `behind` board units past the one of them nearest the crystal, always past it. Then it
 * walks on like any snake: to the crystal, biting the allies between them.
 */
export type GrasshopperLeap = Readonly<{
  reach: number;
  band: number;
  depth: number;
  behind: number;
}>;
const GRASSHOPPER_LEAP: GrasshopperLeap = Object.freeze({
  reach: 110,
  band: 60,
  depth: 260,
  behind: 40,
});
export const grasshopperLeap = (revision: BalanceRevision): GrasshopperLeap | null =>
  revision >= 6 ? GRASSHOPPER_LEAP : null;

/**
 * Allies that exist from a revision on. Before it, and in every expedition, the game has never
 * heard of them: no shop, no save and no starting code offers them.
 */
const ALLY_FROM: Partial<Record<Kind, ClassicRevision>> = {
  spinosaurus: 7,
  diplodocus: 13,
};
export const allyExists = (kind: Kind, revision: BalanceRevision): boolean =>
  revision >= (ALLY_FROM[kind] ?? 1);

/**
 * The spinosaurus of the seventh revision (idea of the child, 19 November 2026: « Sa morsure
 * et sa voile sont très dangereux et il nage mais pas tous le temps »). Each blow is a bite on
 * its snake and a sweep of its sail: every other snake on the ground within `sailRadius` of it
 * takes `sailShare` of the bite. It swims now and then: at most every `swimEvery` seconds, when
 * a snake walks on a bridge within `swimReach` of it, it dives into the river at `swimSpeed`,
 * bites that snake once from the water beside the bridge, then swims back to the camp.
 */
export type SpinosaurusRule = Readonly<{
  sailRadius: number;
  sailShare: number;
  swimEvery: number;
  swimReach: number;
  swimSpeed: number;
}>;
export const SPINOSAURUS: SpinosaurusRule = Object.freeze({
  sailRadius: 72,
  sailShare: 0.25,
  swimEvery: 20,
  swimReach: 240,
  swimSpeed: 120,
});
export const spinosaurusRule = (revision: BalanceRevision): SpinosaurusRule | null =>
  revision >= 7 ? SPINOSAURUS : null;

/**
 * The zombie snake of the tenth revision (idea of the child, rule and values agreed with the
 * parent on 17 December 2026 after 1 800 simulated games): an ally it has bitten and that falls
 * in the same wave gets up as a snake with this `chance`, `riseIn` seconds later, never within
 * `crystalGap` of the crystal. A healer that has turned gives `heal` life to a snake within
 * `healRange` every `healEvery` seconds. The zombie snake has `hp` times the life of a plain one.
 * In the eleventh revision (wish of the child, value chosen by the parent on 18 December 2026
 * after 6 750 simulated games), every bitten ally that falls gets up and the zombie is sturdier.
 */
export type ZombieRule = Readonly<{
  chance: number;
  hp: number;
  riseIn: number;
  crystalGap: number;
  heal: number;
  healEvery: number;
  healRange: number;
}>;
const ZOMBIE: ZombieRule = Object.freeze({
  chance: 0.5,
  hp: 1.5,
  riseIn: 2.5,
  crystalGap: 60,
  heal: 20,
  healEvery: 3,
  healRange: 110,
});
const ZOMBIE_11: ZombieRule = Object.freeze({ ...ZOMBIE, chance: 1, hp: 2.5 });
export const zombieRule = (revision: BalanceRevision): ZombieRule | null =>
  revision >= 11 ? ZOMBIE_11 : revision === 10 ? ZOMBIE : null;
/** A mission or challenge that brings the newcomers plays the zombie of the eleventh revision. */
export const zombieRuleOf = (game: {
  balanceRevision: BalanceRevision;
  mission: { newcomers?: unknown } | null;
}): ZombieRule | null => (game.mission?.newcomers ? ZOMBIE_11 : zombieRule(game.balanceRevision));
