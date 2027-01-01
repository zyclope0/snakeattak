import { LANES, laneDefense } from '../ai.ts';
import { straightPath } from '../navigation.ts';
import type { Game } from '../game.ts';
import type { Entity } from './state.ts';
import { standable } from './field.ts';
import { landAt } from './landing.ts';

/**
 * The walking snake (thirteenth revision, idea of the child): on its legs it goes twice as
 * fast as the others and is not held to the roads. When another lane is less guarded, it cuts
 * across the ground to it. It bites, is blocked and is slowed by honey as any snake. Values
 * agreed with the parent on 1 January 2027. No random draw.
 */
const WALKER = {
  /** Seconds before its first look at the lanes, then between two looks. */
  firstLook: 0.5,
  look: 1.5,
  /** A lane must be this much less guarded (`laneDefense`) to be worth the walk. */
  worth: 0.5,
  /** Near the crystal it goes straight on. */
  lastX: 900,
  /** Where it joins the other lane, this far ahead: the first place that will do. */
  ahead: [60, 110, 160, 20],
  /** The longest walk across. */
  longest: 420,
} as const;

/** The walk across to the least guarded lane, or false when it stays on its road. */
function chooseCrossing(game: Game, snake: Entity): boolean {
  const guard = laneDefense(game.units);
  const best = [0, 1, 2]
    .filter((lane) => game.enemyLanes.includes(lane))
    .reduce((a, b) => (guard[b] < guard[a] ? b : a));
  if (best === snake.lane || guard[snake.lane] - guard[best] < WALKER.worth) return false;
  for (const ahead of WALKER.ahead) {
    const goal = { x: snake.x + ahead, y: LANES[best] };
    if (!standable(goal.x, goal.y, game.level, game.hypot)) continue;
    const path = straightPath(snake, goal, game.level, game.hypot).map(({ x, y }) => ({ x, y }));
    const end = path.at(-1);
    if (!end || game.distance(end, goal) > 1) continue;
    let length = 0;
    path.reduce((from, p) => {
      length += game.distance(from, p);
      return p;
    }, snake);
    if (length > WALKER.longest) continue;
    snake.crossing = path;
    snake.lane = best;
    snake.turnY = null;
    return true;
  }
  return false;
}
/** The walking snake's step across the ground; false when it follows its road like the others. */
export function crossGround(game: Game, snake: Entity, speed: number, dt: number): boolean {
  if (snake.variant !== 'walker') return false;
  if (!snake.crossing) {
    snake.look = (snake.look ?? WALKER.firstLook) - dt;
    if (snake.look > 0) return false;
    snake.look = WALKER.look;
    if (snake.x > WALKER.lastX || !chooseCrossing(game, snake)) return false;
  }
  const path = snake.crossing!;
  let left = speed * dt;
  snake.state = 'move';
  while (left > 0 && path.length) {
    const p = path[0],
      d = game.distance(snake, p);
    if (d < 0.01) {
      path.shift();
      continue;
    }
    const step = Math.min(d, left),
      dx = (p.x - snake.x) / d;
    if (Math.abs(dx) > 0.2) snake.facing = dx > 0 ? 1 : -1;
    snake.x += dx * step;
    snake.y += ((p.y - snake.y) / d) * step;
    left -= step;
  }
  if (!path.length) {
    delete snake.crossing;
    landAt(game, snake, snake.x, snake.y);
  }
  return true;
}
