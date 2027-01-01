import { LANES } from '../ai.ts';
import { CRYSTAL_X } from '../boardLandmarks.ts';
import { blocked, clearLine, straightPath } from '../navigation.ts';
import type { Point } from '../navigation.ts';
import type { Game } from '../game.ts';
import type { Entity } from './state.ts';
import { snakesAttack } from './state.ts';
import { damageAlly } from './damage.ts';
import { landAt } from './landing.ts';
import { diving } from './swim.ts';

/**
 * The rhinoceros snake of the child (21 December 2026, « On peut pas l’arrêter. »). It walks
 * at half the pace of its wave. Once, when an ally stands within reach, it coils up for one
 * second, still vulnerable, then charges where that ally stood: five times the pace of its
 * wave, untouchable, deaf to honey and through palisades, which it leaves whole. An oval
 * that follows it strikes each ally once. It stops a little past the spot, never near the
 * crystal, and walks on slowly, bites as any snake and is stopped by palisades again.
 * Lengths are units of the 1 100 × 620 board.
 */
export const RHINO_CHARGE = {
  /** Walkable length, at most, from the snake to the ally it aims at. */
  reach: 180,
  /** Radius around an ally in which the other allies, palisades aside, make a group. */
  group: 70,
  /** The charge runs this far past the spot, as the grasshopper snake's leap. */
  beyond: 40,
  /** Seconds coiled up before the charge. */
  coil: 1,
  /** The charge goes this many times the pace of an ordinary snake of the wave. */
  pace: 5,
  /** The oval: two figure lengths along the charge, one road wide across it. */
  halfLength: 70,
  halfWidth: 28,
  /** Three quarters of a club fighter, before each ally's own protections (the family). */
  damage: 105,
} as const;
/**
 * A charge never ends nearer the crystal than this: as close as a ninja snake comes back
 * (`TELEPORT_CRYSTAL_GAP`, retyped here: `damage.ts` loads after this module).
 */
export const CHARGE_LIMIT_X = CRYSTAL_X - 60;
/** Charges a newly arrived snake has: one for the rhinoceros snake. */
export const hornsOf = (variant: Entity['variant'], boss: boolean): number =>
  variant === 'rhino' && !boss ? 1 : 0;
/** Seconds still coiled, the road fixed when it coiled up and the ids of the allies struck. */
export type RhinoRush = { coil: number; path: Point[]; struck: number[] };

/** A charging rhinoceros snake takes no blow; coiled up, it does. */
export const charging = (snake: Entity): boolean => !!snake.rush && snake.rush.coil <= 0;

const laneOf = (p: Point) =>
  LANES.reduce((best, y, i) => (Math.abs(y - p.y) < Math.abs(LANES[best] - p.y) ? i : best), 0);
const standing = (u: Entity) => snakesAttack(u) && u.kind !== 'wall' && !diving(u);
function length(game: Game, from: Point, path: readonly Point[]): number {
  let total = 0;
  for (const p of path) {
    total += game.distance(from, p);
    from = p;
  }
  return total;
}
/**
 * The ally the snake charges at: ahead of it, on its lane or the next one, within reach by a
 * walkable road (bridges, rocks and closed passages respected, palisades ignored). The most
 * surrounded wins, then the shortest road, then the oldest ally. No random draw.
 */
function aim(game: Game, snake: Entity): Point[] | undefined {
  if (snake.x >= CHARGE_LIMIT_X) return undefined;
  const { reach, group } = RHINO_CHARGE;
  const lane = laneOf(snake);
  let best: { crowd: number; road: number; id: number; path: Point[] } | undefined;
  for (const u of game.units) {
    if (
      !standing(u) ||
      u.x < snake.x ||
      game.distance(snake, u) > reach ||
      Math.abs(laneOf(u) - lane) > 1
    )
      continue;
    const path = straightPath(snake, u, game.level, game.hypot).map(({ x, y }) => ({ x, y }));
    const end = path.at(-1);
    if (!end || game.distance(end, u) > 0.01) continue;
    const road = length(game, snake, path);
    if (road > reach || road < 0.01) continue;
    const crowd = game.units.filter(
      (v) => v !== u && standing(v) && game.distance(u, v) <= group,
    ).length;
    if (
      best &&
      (crowd < best.crowd ||
        (crowd === best.crowd && (road > best.road || (road === best.road && u.id > best.id))))
    )
      continue;
    best = { crowd, road, id: u.id, path };
  }
  return best && overshoot(game, snake, best.path);
}
/** Runs past the spot in the direction it arrives from, shorter when the ground refuses. */
function overshoot(game: Game, snake: Entity, path: Point[]): Point[] {
  const end = path.at(-1)!;
  const from = [snake, ...path].reverse().find((p) => game.distance(p, end) > 0.001)!;
  const size = game.distance(end, from);
  for (let extra: number = RHINO_CHARGE.beyond; extra > 0; extra -= 2) {
    const p = {
      x: end.x + (extra * (end.x - from.x)) / size,
      y: end.y + (extra * (end.y - from.y)) / size,
    };
    if (
      !blocked(p.x, p.y, game.level, game.hypot) &&
      clearLine(end, p, game.level, game.hypot, 0)
    ) {
      path.push(p);
      break;
    }
  }
  // The crystal comes first: the road is cut where it crosses the limit.
  let previous: Point = snake;
  for (let i = 0; i < path.length; i++) {
    const p = path[i];
    if (p.x >= CHARGE_LIMIT_X) {
      const share = (CHARGE_LIMIT_X - previous.x) / (p.x - previous.x);
      path.splice(i, Infinity, {
        x: CHARGE_LIMIT_X,
        y: previous.y + (p.y - previous.y) * share,
      });
      break;
    }
    previous = p;
  }
  return path;
}
/**
 * Strikes the allies the oval meets while its centre goes `step` along (`dx`, `dy`) from the
 * snake: every point of that stretch counts, so a quick charge misses nobody between steps.
 */
function sweep(game: Game, snake: Entity, rush: RhinoRush, dx: number, dy: number, step: number) {
  const { halfLength, halfWidth, damage } = RHINO_CHARGE;
  for (const u of game.units) {
    if (!standing(u) || rush.struck.includes(u.id)) continue;
    const x = u.x - snake.x,
      y = u.y - snake.y;
    const along = x * dx + y * dy,
      across = x * dy - y * dx;
    const outside = Math.max(0, -along, along - step);
    if ((outside / halfLength) ** 2 + (across / halfWidth) ** 2 > 1) continue;
    rush.struck.push(u.id);
    damageAlly(game, snake, u, damage, false, false);
  }
}
/**
 * The rhinoceros snake's turn while it has a charge or is charging; false when it walks and
 * bites as any snake. `pace` is the walking speed of an ordinary snake of the wave.
 */
export function rhinoTurn(game: Game, snake: Entity, pace: number, dt: number): boolean {
  if (!snake.rush) {
    if (!snake.horns) return false;
    const path = aim(game, snake);
    // No walkable road to anyone: it walks on and keeps its charge.
    if (!path) return false;
    snake.horns--;
    snake.rush = { coil: RHINO_CHARGE.coil, path, struck: [] };
    snake.facing = path[0].x >= snake.x ? 1 : -1;
  }
  const rush = snake.rush;
  if (rush.coil > 0) {
    rush.coil = Math.max(0, rush.coil - dt);
    snake.state = 'idle';
    return true;
  }
  snake.state = 'move';
  let left = pace * RHINO_CHARGE.pace * dt;
  while (left > 0 && rush.path.length) {
    const p = rush.path[0],
      d = game.distance(snake, p);
    if (d < 1e-7) {
      rush.path.shift();
      continue;
    }
    const step = Math.min(d, left),
      dx = (p.x - snake.x) / d,
      dy = (p.y - snake.y) / d;
    sweep(game, snake, rush, dx, dy, step);
    if (Math.abs(dx) > 0.2) snake.facing = dx > 0 ? 1 : -1;
    snake.x += dx * step;
    snake.y += dy * step;
    left -= step;
    if (step === d) rush.path.shift();
  }
  if (!rush.path.length) {
    delete snake.rush;
    snake.lane = laneOf(snake);
    landAt(game, snake, snake.x, snake.y);
  }
  return true;
}
