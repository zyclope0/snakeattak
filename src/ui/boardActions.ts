import type { Game } from '../game.ts';
import type { Kind } from '../data.ts';
import type { Session } from '../session.ts';
import type { Level } from '../levels.ts';
import type { Point } from '../navigation.ts';
import { LANES } from '../ai.ts';
import { lanePoint } from '../routes.ts';
import { CAMP_LEFT } from '../boardLandmarks.ts';
import { availableGold } from './capriceBudget.ts';
import { fill } from '../texts/fill.ts';
import { ilManqueNPieces } from '../texts/fr/recruiting.ts';
import * as TEXT from '../texts/fr/battleScreens.ts';
import * as BOARD from '../texts/fr/board.ts';

/** Hit-test the visible walking paths. Ambiguous merging paths at the fort are excluded. */
export function feastLaneAtPoint(point: Point, level: Level): number | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 108 || point.x > 972)
    return null;
  const targets = LANES.map((_, lane) => ({
    lane,
    distance: Math.abs(point.y - lanePoint(point.x, lane, level).y),
  })).sort((a, b) => a.distance - b.distance);
  // The warm road is 56 world units wide. Do not extend its touch area into
  // grass, or guess a lane where two nearby roads are equally plausible.
  return targets[0].distance <= 28 && targets[1].distance - targets[0].distance >= 8
    ? targets[0].lane
    : null;
}

/** The UI submits an intent; Game retains authority over spending and active lanes. */
export function activateBoard(session: Session, point: Point): boolean {
  if (session.screen !== 'battle') return false;
  if (session.selectedFeast) {
    const lane = feastLaneAtPoint(point, session.game.level);
    if (lane !== null && session.placeFeast(lane)) return true;
    session.actionHint = feastRefusal(session.game, lane);
    return false;
  }
  if (!session.selected) return false;
  if (session.placeSelected(point.x, point.y)) return true;
  session.actionHint = placementRefusal(session.game, session.selected, point);
  return false;
}

function placementRefusal(game: Game, kind: Kind, point: Point) {
  if (game.paused) return BOARD.reprendsLaPartiePourPlacerTon;
  const cost = game.recruitCost(kind),
    missing = cost - availableGold(game);
  if (cost > 0 && missing > 0) return fill(ilManqueNPieces, missing);
  return point.x < CAMP_LEFT ? BOARD.poseTonAllieADroite : BOARD.choisisUnePlaceLibreDansTonCamp;
}

/** Why the pot stayed in hand, in the order the player can fix it. */
function feastRefusal(game: Game, lane: number | null): string {
  if (game.paused) return TEXT.reprendsLaPartie;
  if (game.status !== 'fighting') return TEXT.lanceLaVague;
  if (lane === null) return TEXT.toucheUnChemin;
  return game.enemyLanes.includes(lane) ? TEXT.potDejaUtilise : TEXT.voiePaisible;
}
