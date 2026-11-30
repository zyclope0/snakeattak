import { blocked, CELL } from './navigation.ts';
import type { Point } from './navigation.ts';
import type { Game } from './game.ts';
import type { Kind } from './data.ts';
import { LANES } from './ai.ts';
import { levelForWave } from './levels.ts';
import type { Level } from './levels.ts';
import type { Hypot } from './geometry.ts';
import { CAMP_BOTTOM, CAMP_LEFT, CAMP_RIGHT, CAMP_TOP } from './boardLandmarks.ts';
export function isPlacementFree(
  units: (Point & { homeX?: number; homeY?: number })[],
  x: number,
  y: number,
  level: Level = levelForWave(1),
  hypot: Hypot = Math.hypot,
) {
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    x >= CAMP_LEFT &&
    x <= CAMP_RIGHT &&
    y >= CAMP_TOP &&
    y <= CAMP_BOTTOM &&
    !blocked(x, y, level, hypot) &&
    !blocked(
      Math.floor(x / CELL) * CELL + CELL / 2,
      Math.floor(y / CELL) * CELL + CELL / 2,
      level,
      hypot,
    ) &&
    !units.some(
      (u) =>
        hypot(u.x - x, u.y - y) < 28 ||
        (u.homeX !== undefined && u.homeY !== undefined && hypot(u.homeX - x, u.homeY - y) < 28),
    )
  );
}
/** Only hints: the player can still place on any legal open spot in the camp. */
export function placementSuggestions(game: Game, kind: Kind): Point[] {
  const points: Point[] = [];
  for (const y of LANES) {
    let count = 0;
    for (const x of [900, 780, 660, 972, 852, 732, 612])
      if (
        game.canRecruit(kind, x, y) &&
        !game.units.some((u) => game.hypot(u.x - x, u.y - y) < 52)
      ) {
        points.push({ x, y });
        if (++count === 2) break;
      }
  }
  return points;
}
