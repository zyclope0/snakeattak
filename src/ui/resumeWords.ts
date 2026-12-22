import { endlessWave } from '../endless.ts';
import type { Game } from '../game.ts';
import { missionById } from '../missions.ts';
import { fill } from '../texts/fill.ts';
import * as TEXT from '../texts/fr/home.ts';
import { reprendreNVagueN } from '../texts/fr/missionScreens.ts';
import { aventureClassique } from '../texts/fr/page.ts';
import { announcedWave } from './battleState.ts';

export type ResumableGame = Pick<
  Game,
  'mission' | 'endless' | 'kings' | 'status' | 'wave' | 'totalWaves'
>;

function placeAndWave(game: ResumableGame): [string, number] {
  const wave = announcedWave(game);
  if (game.mission) return [missionById(game.mission.missionId)!.name, wave];
  return game.endless
    ? [TEXT.aventureSansFin, endlessWave(game.kings, wave)]
    : [aventureClassique, wave];
}

/** Above the home's « Reprendre »: « Ta partie : Le refuge, vague 2 ». */
export const resumeCaption = (game: ResumableGame): string =>
  fill(
    game.mission?.caprice ? TEXT.tonCapriceNVagueN : TEXT.taPartieNVagueN,
    ...placeAndWave(game),
  );

/** On the button of the Missions page: « Reprendre : Le refuge, vague 2 ». */
export const resumeLabel = (game: ResumableGame): string =>
  fill(reprendreNVagueN, ...placeAndWave(game));
