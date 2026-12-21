import { LANES } from './ai.ts';
import { levelForWave } from './levels.ts';
import type { Level } from './levels.ts';
import { FLOODED_BRIDGE_LANE } from './expeditionFlood.ts';
import type { Hypot } from './geometry.ts';
import * as TEXT from './texts/fr/battle.ts';
import {
  BRIDGE_END_X,
  BRIDGE_HALF_WIDTH,
  CAMP_BOTTOM,
  CAMP_LEFT,
  CAMP_RIGHT,
  CAMP_TOP,
  RIVER_LEFT_X,
} from './boardLandmarks.ts';
export type Point = { x: number; y: number };
export const CELL = 24,
  COLS = 46,
  ROWS = 26;
/**
 * One side of the gap (dx, dy) alone reaches `limit`: the distance cannot be smaller.
 * Most pairs of board points are far apart, so this skips most calls to hypot.
 */
export const notCloserThan = (dx: number, dy: number, limit: number): boolean =>
  Math.abs(dx) >= limit || Math.abs(dy) >= limit;
/** The same for `Math.hypot(dx, dy) <= limit`: one side alone is more than `limit`. */
export const fartherThan = (dx: number, dy: number, limit: number): boolean =>
  Math.abs(dx) > limit || Math.abs(dy) > limit;
/** In the river, beside the bridges: only a swimmer goes there. */
export function inRiver(x: number, y: number, level?: Level): boolean {
  if (!(x > RIVER_LEFT_X && x < BRIDGE_END_X)) return false;
  if (level?.floodedBridge && Math.abs(y - LANES[FLOODED_BRIDGE_LANE]) <= BRIDGE_HALF_WIDTH)
    return true;
  // Plain loops: this runs for every point a path is checked on.
  for (const lane of LANES) if (Math.abs(y - lane) <= BRIDGE_HALF_WIDTH) return false;
  return true;
}
/** Compatibility export: the original terrain, never a mutable active map. */
export function blocked(
  x: number,
  y: number,
  level: Level = levelForWave(1),
  hypot: Hypot = Math.hypot,
): boolean {
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    x < 24 ||
    x > 1080 ||
    y < 96 ||
    y > 552 ||
    inRiver(x, y, level)
  )
    return true;
  for (const r of level.rocks)
    if (!notCloserThan(x - r.x, y - r.y, r.r) && hypot(x - r.x, y - r.y) < r.r) return true;
  return false;
}
const center = (n: number) => n * CELL + CELL / 2;
/** Paths kept at most for one distance rule. */
export const PATH_CACHE_SIZE = 1024;
type NavigationCache = {
  hypot: Hypot;
  paths: Map<string, Point[]>;
  blockedCells: WeakMap<Level, Uint8Array>;
  edges: Map<string, Map<number, boolean>>;
  campPoints: WeakMap<Level, readonly Point[]>;
};
// The distance rule can change whether a point or edge touches a rock. Each rule gets
// its own caches even when two parties are using the same level object.
const navigationCaches = new WeakMap<Hypot, NavigationCache>();
function cacheFor(hypot: Hypot): NavigationCache {
  let cache = navigationCaches.get(hypot);
  if (!cache) {
    cache = {
      hypot,
      paths: new Map(),
      blockedCells: new WeakMap(),
      edges: new Map(),
      campPoints: new WeakMap(),
    };
    navigationCaches.set(hypot, cache);
  }
  return cache;
}
/** Measure the immutable terrain of each level once for A*'s grid neighbours. */
function cellBlocked(x: number, y: number, level: Level, cache: NavigationCache): boolean {
  if (x < 0 || x >= COLS || y < 0 || y >= ROWS)
    return blocked(center(x), center(y), level, cache.hypot);
  let cells = cache.blockedCells.get(level);
  if (!cells) {
    cells = new Uint8Array(COLS * ROWS);
    for (let cy = 0; cy < ROWS; cy++)
      for (let cx = 0; cx < COLS; cx++)
        cells[cy * COLS + cx] = blocked(center(cx), center(cy), level, cache.hypot) ? 1 : 0;
    cache.blockedCells.set(level, cells);
  }
  return cells[y * COLS + x] === 1;
}
/** The four neighbours of a cell, in the order A* has always looked at them. */
const NEIGHBOURS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
type OpenNode = { id: number; g: number; f: number };
/** The node A* looks at first: the lowest estimate, then the lowest cell (as the sort had). */
const before = (a: OpenNode, b: OpenNode) => a.f < b.f || (a.f === b.f && a.id < b.id);
/**
 * A* keeps its open list as a binary heap (26 November 2026): it sorted the whole list before
 * taking each node. Two entries never share both estimate and cell (a cell enters again only
 * with a shorter walk, so a lower estimate), so the heap gives the nodes in the very order
 * the sort gave them, and every path stays the same.
 */
function pushOpen(heap: OpenNode[], node: OpenNode) {
  let i = heap.push(node) - 1;
  while (i > 0) {
    const up = (i - 1) >> 1;
    if (!before(node, heap[up])) break;
    heap[i] = heap[up];
    i = up;
  }
  heap[i] = node;
}
function popOpen(heap: OpenNode[]): OpenNode {
  const top = heap[0],
    last = heap.pop()!;
  if (heap.length) {
    let i = 0;
    for (;;) {
      const left = 2 * i + 1,
        right = left + 1;
      let next = i,
        nextNode = last;
      if (left < heap.length && before(heap[left], nextNode)) {
        next = left;
        nextNode = heap[left];
      }
      if (right < heap.length && before(heap[right], nextNode)) {
        next = right;
        nextNode = heap[right];
      }
      if (next === i) break;
      heap[i] = nextNode;
      i = next;
    }
    heap[i] = last;
  }
  return top;
}
/**
 * The rules of a path. The first ones join two neighbouring cells as soon as both centres are
 * free; a rock between them stopped the walker, who asked for the same path again and stood
 * there. The second ones (21 November 2026) also want the segment between the two centres
 * free. The third uses the same segment rule, with the new distance metric. The fourth
 * (8 December 2026) also walks straight wherever the way is free, up to the goal itself,
 * spends the whole step, and brings the allies behind a bridge into its fight.
 * A game keeps the rules it started with: its departure code plays the same game.
 */
export type PathRules = 1 | 2 | 3 | 4;
/** The segment between two neighbouring cell centres is free: a walker can follow it. */
function clearEdge(
  x: number,
  y: number,
  dx: number,
  dy: number,
  level: Level,
  cache: NavigationCache,
): boolean {
  let known = cache.edges.get(level.id);
  if (!known) cache.edges.set(level.id, (known = new Map()));
  const key = ((y * COLS + x) * 3 + dx + 1) * 3 + dy + 1;
  let clear = known.get(key);
  if (clear === undefined) known.set(key, (clear = measureEdge(x, y, dx, dy, level, cache.hypot)));
  return clear;
}
function measureEdge(
  x: number,
  y: number,
  dx: number,
  dy: number,
  level: Level,
  hypot: Hypot,
): boolean {
  // Leaving a cell whose own centre is blocked stays allowed, as it always was.
  if (blocked(center(x), center(y), level, hypot)) return true;
  for (let i = 2; i < CELL; i += 2)
    for (const side of [-1, 0, 1])
      if (blocked(center(x) + dx * i + dy * side, center(y) + dy * i + dx * side, level, hypot))
        return false;
  return true;
}
function fromStart(from: Point, path: Point[], level: Level, hypot: Hypot): Point[] {
  const copy = path.map((p) => ({ ...p })),
    next = copy[0];
  if (!next) return copy;
  const length = hypot(next.x - from.x, next.y - from.y),
    steps = Math.ceil(length / 2);
  for (let i = 1; i <= steps; i++)
    if (
      blocked(
        from.x + ((next.x - from.x) * i) / steps,
        from.y + ((next.y - from.y) * i) / steps,
        level,
        hypot,
      )
    ) {
      const start = { x: center(Math.floor(from.x / CELL)), y: center(Math.floor(from.y / CELL)) };
      return blocked(start.x, start.y, level, hypot) ? [] : [start, ...copy];
    }
  return copy;
}
export function findPath(
  from: Point,
  to: Point,
  level: Level = levelForWave(1),
  rules: PathRules = 1,
  hypot: Hypot = Math.hypot,
): Point[] {
  if (![from.x, from.y, to.x, to.y].every(Number.isFinite)) return [];
  const cache = cacheFor(hypot);
  const sx = Math.floor(from.x / CELL),
    sy = Math.floor(from.y / CELL),
    tx = Math.floor(to.x / CELL),
    ty = Math.floor(to.y / CELL);
  // The first rules keep the key they always had.
  const key = `${rules === 1 ? '' : `r${rules}:`}${level.id}:${sx},${sy}:${tx},${ty}`;
  const cached = cache.paths.get(key);
  if (cached) {
    // Asked again: it becomes the most recent path of the cache.
    cache.paths.delete(key);
    cache.paths.set(key, cached);
    return fromStart(from, cached, level, hypot);
  }
  if (cellBlocked(tx, ty, level, cache)) return [];
  const start = sy * COLS + sx,
    end = ty * COLS + tx;
  const open: OpenNode[] = [{ id: start, g: 0, f: 0 }],
    cost = new Map([[start, 0]]),
    parent = new Map<number, number>();
  while (open.length) {
    const n = popOpen(open);
    if (n.id === end) {
      const path: Point[] = [];
      let id = end;
      while (id !== start) {
        path.push({ x: center(id % COLS), y: center(Math.floor(id / COLS)) });
        id = parent.get(id)!;
      }
      path.reverse();
      while (cache.paths.size >= PATH_CACHE_SIZE)
        cache.paths.delete(cache.paths.keys().next().value!);
      cache.paths.set(key, path);
      return fromStart(from, path, level, hypot);
    }
    const x = n.id % COLS,
      y = Math.floor(n.id / COLS);
    for (const [dx, dy] of NEIGHBOURS) {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS || cellBlocked(nx, ny, level, cache))
        continue;
      if (rules !== 1 && !clearEdge(x, y, dx, dy, level, cache)) continue;
      const id = ny * COLS + nx,
        g = n.g + 1;
      if (g >= (cost.get(id) ?? Infinity)) continue;
      cost.set(id, g);
      parent.set(id, n.id);
      pushOpen(open, { id, g, f: g + Math.abs(nx - tx) + Math.abs(ny - ty) });
    }
  }
  return [];
}

/** A walker can go straight from `a` to `b`, with `margin` free on both sides. */
export function clearLine(a: Point, b: Point, level: Level, hypot: Hypot, margin: number): boolean {
  const length = hypot(b.x - a.x, b.y - a.y);
  if (length === 0) return true;
  const steps = Math.ceil(length / 2),
    sideX = (-(b.y - a.y) / length) * margin,
    sideY = ((b.x - a.x) / length) * margin;
  for (let i = 1; i <= steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps,
      y = a.y + ((b.y - a.y) * i) / steps;
    if (
      blocked(x, y, level, hypot) ||
      (margin > 0 &&
        (blocked(x + sideX, y + sideY, level, hypot) ||
          blocked(x - sideX, y - sideY, level, hypot)))
    )
      return false;
  }
  return true;
}
/** The fourth path rules: straight to the goal, or to the last point of the grid path in sight. */
export function straightPath(from: Point, to: Point, level: Level, hypot: Hypot): Point[] {
  const sees = (a: Point, b: Point) => clearLine(a, b, level, hypot, 1);
  if (sees(from, to)) return [{ ...to }];
  let path = findPath(from, to, level, 4, hypot);
  if (!path.length) {
    // Pushed into a cell whose centre is in a rock: leave by the nearest free cell in reach.
    const cx = Math.floor(from.x / CELL),
      cy = Math.floor(from.y / CELL);
    const exits: Point[] = [];
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        const p = { x: center(cx + dx), y: center(cy + dy) };
        if (clearLine(from, p, level, hypot, 0)) exits.push(p);
      }
    const away = (p: Point) => hypot(p.x - from.x, p.y - from.y);
    exits.sort((a, b) => away(a) - away(b) || a.y - b.y || a.x - b.x);
    for (const exit of exits) {
      path = [exit, ...findPath(exit, to, level, 4, hypot)];
      if (clearLine(path.at(-1)!, to, level, hypot, 0)) break;
      path = [];
    }
  }
  if (path.length && clearLine(path.at(-1)!, to, level, hypot, 0)) path.push({ ...to });
  for (let i = path.length - 1; i > 0; i--) if (sees(from, path[i])) return path.slice(i);
  return path;
}

const campLegal = (p: Point, level: Level, cache: NavigationCache) =>
  !blocked(p.x, p.y, level, cache.hypot) &&
  !cellBlocked(Math.floor(p.x / CELL), Math.floor(p.y / CELL), level, cache);
/** The camp points an ally may stand on, for each map: the terrain of a level never changes. */
function campCandidates(level: Level, cache: NavigationCache): readonly Point[] {
  let points = cache.campPoints.get(level);
  if (!points) {
    const found: Point[] = [];
    for (let x = CAMP_LEFT; x <= CAMP_RIGHT; x += CELL / 2)
      for (let y = CAMP_TOP; y <= CAMP_BOTTOM; y += CELL / 2) {
        const p = { x, y };
        if (campLegal(p, level, cache)) found.push(p);
      }
    cache.campPoints.set(level, (points = found));
  }
  return points;
}
/** A legal camp point, with reservations used when moving a whole surviving army. */
export function nearestCampPoint(
  goal: Point,
  level: Level = levelForWave(1),
  reserved: readonly Point[] = [],
  hypot: Hypot = Math.hypot,
): Point {
  if (!Number.isFinite(goal.x) || !Number.isFinite(goal.y))
    throw new RangeError(TEXT.coordonneesDeCampInvalides);
  goal = {
    x: Math.max(CAMP_LEFT, Math.min(CAMP_RIGHT, goal.x)),
    y: Math.max(CAMP_TOP, Math.min(CAMP_BOTTOM, goal.y)),
  };
  const cache = cacheFor(hypot);
  const free = (p: Point) => !reserved.some((r) => hypot(r.x - p.x, r.y - p.y) < 28);
  if (campLegal(goal, level, cache) && free(goal)) return goal;
  // The nearest legal candidate: by distance, then by y, then by x (the order the sort had).
  let closest: Point | undefined,
    best = Infinity;
  for (const c of campCandidates(level, cache)) {
    if (!free(c)) continue;
    const d = hypot(c.x - goal.x, c.y - goal.y);
    if (
      !closest ||
      d < best ||
      (d === best && (c.y < closest.y || (c.y === closest.y && c.x < closest.x)))
    ) {
      closest = c;
      best = d;
    }
  }
  if (closest) closest = { x: closest.x, y: closest.y };
  // A full camp must not silently receive an occupied or blocked point.
  if (!closest) throw new Error(TEXT.aucunePlaceLibreDansLeCamp);
  return closest;
}
