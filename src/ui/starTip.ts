import { STAR_MAX, THREE_STARS_CRYSTAL, TWO_STARS_CRYSTAL } from '../gameConstants.ts';
import * as TEXT from '../texts/fr/missionScreens.ts';
import { fill } from '../texts/fill.ts';

/**
 * After a mission won, how to earn the star that comes after the best ones; nothing to say once
 * all three are won. `lowest` is the least health the crystal had: mending it does not count.
 */
export function starTip(lowest: number, best: number, lastMission: boolean): string | null {
  if (best >= STAR_MAX) return null;
  const aim = best + 1;
  const needed = aim === STAR_MAX ? THREE_STARS_CRYSTAL : TWO_STARS_CRYSTAL;
  if (lastMission) return fill(TEXT.lesSixMissionsSontTermineesPourNEtoiles, aim, needed);
  // Rounded up as the counter of the battle, but 89.4 must not read « 90 » and miss the star.
  const shown = Math.min(Math.ceil(lowest), needed - 1);
  return fill(TEXT.tonCristalEstDescenduAN, shown, aim, needed);
}
