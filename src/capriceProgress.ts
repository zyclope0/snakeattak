import { CAPRICE_UNLOCK_STARS, capricesForMission, capriceUnlocked } from './caprices.ts';
import type { CapriceDefinition } from './caprices.ts';
import { MISSIONS } from './missions.ts';
import type { MissionId } from './missions.ts';

/** Tells whether the sticker of a caprice is already in the book that is looked at. */
export type StickerEarned = (capriceId: string) => boolean;

/**
 * What a mission still has to offer, from the stars and the sticker book.
 */
export type StickerTally = {
  /** The six caprices of the mission, in the order of the book's page. */
  slots: readonly { caprice: CapriceDefinition; earned: boolean }[];
  earned: number;
  left: number;
  /** Stickers still to earn whose caprice is open with the stars won. */
  playable: number;
  /** Stars that open the first caprice still closed among those to earn; 0 when none is. */
  starsToOpen: number;
};

export function missionStickers(
  missionId: MissionId,
  stars: number,
  earned: StickerEarned,
): StickerTally {
  const slots = capricesForMission(missionId).map((caprice) => ({
    caprice,
    earned: earned(caprice.id),
  }));
  const waiting = slots.filter((slot) => !slot.earned).map((slot) => slot.caprice.tier);
  const closed = waiting.filter((tier) => !capriceUnlocked(tier, stars));
  return {
    slots,
    earned: slots.length - waiting.length,
    left: waiting.length,
    playable: waiting.length - closed.length,
    starsToOpen: closed.length ? Math.min(...closed.map((tier) => CAPRICE_UNLOCK_STARS[tier])) : 0,
  };
}

/** After the campaign, prefer an open caprice, then the first mission needing more stars. */
export function capriceProgressGoal(
  bestStars: Readonly<Record<MissionId, number>>,
  earned: StickerEarned,
) {
  if (MISSIONS.some(({ id }) => !bestStars[id])) return null;
  const missions = MISSIONS.map((mission) => ({
    mission,
    tally: missionStickers(mission.id, bestStars[mission.id], earned),
  }));
  const open = missions.find(({ tally }) => tally.playable > 0);
  const target = open ?? missions.find(({ tally }) => tally.starsToOpen > 0);
  return target
    ? {
        mission: target.mission,
        starsToOpen: open ? 0 : target.tally.starsToOpen,
        left: missions.reduce((total, { tally }) => total + tally.left, 0),
      }
    : null;
}
