import { capriceProgressGoal } from '../capriceProgress.ts';
import type { StickerEarned, StickerTally } from '../capriceProgress.ts';
import type { MissionId } from '../missions.ts';
import * as TEXT from '../texts/fr/capriceScreens.ts';
import { fill } from '../texts/fill.ts';

export { missionStickers } from '../capriceProgress.ts';
export type { StickerEarned, StickerTally } from '../capriceProgress.ts';

/** What a mission card says of its stickers to someone who cannot see the six slots. */
export const stickerCountLabel = (tally: StickerTally): string =>
  fill(TEXT.autocollantsNSur6, tally.earned);

/**
 * After a mission is won, with or without a caprice: what is left to earn in it, and the
 * button that replays it with a caprice. No button when no caprice with a sticker to earn
 * is open: the sentence then says what opens the next ones, or that the page is full.
 */
export function replayOffer(
  tally: StickerTally,
  afterCaprice: boolean,
): { sentence: string; button: string | null } {
  if (!tally.left) return { sentence: TEXT.tuAsGagneLes6AutocollantsDeCette, button: null };
  if (!tally.playable)
    return {
      sentence: fill(TEXT.gagneNEtoilesIciPourOuvrirDAutres, tally.starsToOpen),
      button: null,
    };
  return {
    sentence:
      tally.left > 1
        ? fill(TEXT.ilTeResteNAutocollantsAGagnerIci, tally.left)
        : TEXT.ilTeReste1AutocollantAGagnerIci,
    button: afterCaprice ? TEXT.unAutreCaprice : TEXT.rejouerAvecUnCaprice,
  };
}

/** The next sticker goal, worded for the home screen. */
export function stickerGoal(bestStars: Readonly<Record<MissionId, number>>, earned: StickerEarned) {
  const goal = capriceProgressGoal(bestStars, earned);
  if (!goal) return null;
  const { mission, starsToOpen, left } = goal;
  const sentence = starsToOpen
    ? fill(TEXT.viseNEtoilesN, starsToOpen, mission.name)
    : left > 1
      ? fill(TEXT.ilTeResteNAutocollantsAGagner, left)
      : TEXT.ilTeReste1AutocollantAGagner;
  return { missionId: mission.id, starsToOpen, sentence };
}
