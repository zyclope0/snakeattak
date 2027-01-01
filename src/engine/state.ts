import { ensureMedical } from '../healing.ts';
import type { MedicalState } from '../healing.ts';
import type { CourtState } from '../bossCourt.ts';
import type { BossState } from '../boss.ts';
import type { EnemyKind } from '../enemies.ts';
import type { RhinoRush } from './rhino.ts';
import type { Venom } from './poison.ts';
import { kinds } from '../data.ts';
import type { Kind } from '../data.ts';
import type { Point } from '../navigation.ts';
import type { Hypot } from '../geometry.ts';
import type { Game } from '../game.ts';
import { nextSeed, seedShare } from '../seededRandom.ts';

export type Entity = Point & {
  id: number;
  kind: Kind | 'snake';
  variant: EnemyKind;
  broodCool: number;
  charge: number;
  guardCool: number;
  rattleCool: number;
  confusedFor: number;
  confusionImmunity: number;
  hp: number;
  maxHp: number;
  cool: number;
  path: Point[];
  nav: number;
  boss: boolean;
  bossState?: BossState;
  /** Identifies the second guardian of Double Couronne even after the first falls. */
  expeditionTwin?: true;
  /** Blows a ninja snake still dodges. Absent on every other fighter. */
  dodges?: number;
  /** Leaps a grasshopper snake still has. Absent on every other fighter. */
  leaps?: number;
  /** Charges a rhinoceros snake still has, and the charge it prepares or runs (`rhino.ts`). */
  horns?: number;
  rush?: RhinoRush;
  /**
   * A spinosaurus's swims (seventh revision): seconds before it may dive again, the snake it
   * swims to bite, and whether it swims back to the camp. Absent on every other fighter.
   */
  swim?: SwimState;
  /** Carapace d'un caprice : plus lente, plus solide, blindée. Absente sinon. */
  shell?: true;
  /** A ring of the hidden boss's body (`bossChain.ts`). Absent on every other fighter. */
  chainRing?: true;
  /** An ally marked by a zombie snake until it is bandaged or the wave ends. */
  bitten?: true;
  /** The poison of an ally a poison snake has bitten (`poison.ts`). Absent on the others. */
  venom?: Venom;
  /** The hypnotist snake an ally obeys (`hypnosis.ts`), and that snake's wait for another. */
  hypnotisedBy?: number;
  gazeWait?: number;
  /** A walking snake's way across the ground, and seconds to its next look (`walker.ts`). */
  crossing?: Point[];
  look?: number;
  /** A snake that was an ally (tenth revision), and its seconds to the next bandage. */
  risen?: true;
  healCool?: number;
  medical?: MedicalState;
  court?: CourtState;
  courtReleased?: boolean;
  state: 'idle' | 'move' | 'attack' | 'heal';
  facing: number;
  lane: number;
  stage: number;
  homeX: number;
  homeY: number;
  turnY: number | null;
  targetId: number | null;
};
export type SwimState = { wait: number; prey: number | null; back: boolean };
export type Egg = Point & {
  id: number;
  lane: number;
  hatchIn: number;
  duration: number;
  count: number;
};
export type Effect = Point & {
  sourceId?: number;
  targetId?: number;
  tx: number;
  ty: number;
  kind:
    | 'hit'
    | 'heal'
    | 'arrow'
    | 'gold'
    | 'fire'
    | 'poison'
    | 'shell'
    | 'honey'
    | 'block'
    | 'blink'
    | 'leap'
    | 'splash'
    | 'sail';
  life: number;
};
export const distance = (a: Point, b: Point, hypot: Hypot = Math.hypot) =>
  hypot(a.x - b.x, a.y - b.y);
/** An ally the snakes attack: standing, and not hypnotised (that one is on their side). */
export const snakesAttack = (ally: Entity) => ally.hp > 0 && ally.hypnotisedBy === undefined;
/** Sort order: the nearest to `origin` first, the oldest fighter on a tie. */
export const closerTo = (origin: Point, a: Entity, b: Entity, hypot: Hypot = Math.hypot) =>
  distance(a, origin, hypot) - distance(b, origin, hypot) || a.id - b.id;
/**
 * The first of the `fighters` that `keep` accepts in `closerTo` order, behind `rank` when
 * given (the lower rank first): what sorting the accepted ones and taking the first gave,
 * found in one pass. Rank, distance and id never tie all three, so the order of the list
 * does not matter.
 */
export function nearestTo(
  origin: Point,
  fighters: readonly Entity[],
  keep: (fighter: Entity) => boolean,
  rank?: (fighter: Entity) => number,
  hypot: Hypot = Math.hypot,
): Entity | undefined {
  let best: Entity | undefined;
  let bestRank = 0;
  let bestDistance = 0;
  for (const fighter of fighters) {
    if (!keep(fighter)) continue;
    const r = rank ? rank(fighter) : 0;
    const d = distance(fighter, origin, hypot);
    if (
      !best ||
      r < bestRank ||
      (r === bestRank && (d < bestDistance || (d === bestDistance && fighter.id < best.id)))
    ) {
      best = fighter;
      bestRank = r;
      bestDistance = d;
    }
  }
  return best;
}
/** Turns a fighter towards what it fights. */
export function faceToward(entity: Entity, target: Point) {
  entity.facing = target.x >= entity.x ? 1 : -1;
}
/** Drops the current path, so the next move plans a new one at once. */
export function forgetPath(entity: Entity) {
  entity.path = [];
  entity.nav = 0;
}
/** Seul tirage aléatoire du combat : chaque appel avance la graine de la partie. */
export function nextRandom(game: Game) {
  game.rng = nextSeed(game.rng);
  return seedShare(game.rng);
}
/** How long the rings of a ninja snake that vanishes and comes back stay on the board. */
export const BLINK_SECONDS = 0.8;
/** How long the arc of a grasshopper snake's leap stays on the board. */
export const LEAP_SECONDS = 0.7;
/** How long the rings of a spinosaurus diving into the river, or out of it, stay. */
export const SPLASH_SECONDS = 0.8;
/** How long the sweep of a spinosaurus's sail stays on the board. */
export const SAIL_SECONDS = 0.45;
const EFFECT_LIFE: Partial<Record<Effect['kind'], number>> = {
  honey: 0.9,
  blink: BLINK_SECONDS,
  leap: LEAP_SECONDS,
  splash: SPLASH_SECONDS,
  sail: SAIL_SECONDS,
};
export function addEffect(game: Game, a: Point, b: Point, kind: Effect['kind']) {
  game.effects.push({
    sourceId: 'id' in a && typeof a.id === 'number' ? a.id : undefined,
    targetId: 'id' in b && typeof b.id === 'number' ? b.id : undefined,
    x: a.x,
    y: a.y,
    tx: b.x,
    ty: b.y,
    kind,
    life: EFFECT_LIFE[kind] ?? 0.3,
  });
}
export function createEntity(
  game: Game,
  kind: Entity['kind'],
  x: number,
  y: number,
  hp: number,
): Entity {
  const entity: Entity = {
    id: ++game.nextId,
    kind,
    variant: 'normal',
    broodCool: 10,
    charge: 0,
    guardCool: 0,
    rattleCool: 0,
    confusedFor: 0,
    confusionImmunity: 0,
    x,
    y,
    hp,
    maxHp: hp,
    cool: 0,
    path: [],
    nav: 0,
    boss: false,
    state: 'idle',
    facing: kind === 'snake' ? 1 : -1,
    lane: 0,
    stage: 0,
    homeX: x,
    homeY: y,
    turnY: null,
    targetId: null,
  };
  if (game.tuning.tacticalRulesEnabled) ensureMedical(entity);
  return entity;
}
export function addAlly(game: Game, kind: Kind, x: number, y: number) {
  // « L'armure » of the endless adventure: every ally comes with more life.
  const armour = 1 + game.boonGain('armure');
  const e = createEntity(game, kind, x, y, kinds[kind].hp * armour);
  game.units.push(e);
  return e;
}
