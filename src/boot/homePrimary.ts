import { setText as setDisplayText } from '../i18n/dom.ts';
import type { createMissionProgressController } from '../missionProgress.ts';
import { byId } from '../ui/dom.ts';
import type { bindExpeditions } from '../ui/expeditions.ts';
import type { bindMenu } from '../ui/menu.ts';
import { resumeCaption } from '../ui/resumeWords.ts';
import type { createGames } from './games.ts';
import * as TEXT from '../texts/fr/home.ts';

type Games = ReturnType<typeof createGames>;

/** The most letters the big button writes in its large size: « Reprendre ». */
const SHORT_WORDS = 9;

/**
 * The big button of the home: « Reprendre » what waits to be continued, else « Jouer » the
 * next mission or, once the six are won, « Jouer un caprice ». A mission just won is
 * finished: it leaves the button to what comes next and stays on the Missions page.
 * Answers what redraws it.
 */
export function bindHomePrimary(
  missions: ReturnType<typeof createMissionProgressController>,
  /** Whether a mission waits to be continued, and the game that « Reprendre » gives back. */
  games: Pick<Games, 'missionWaits' | 'missionToResume' | 'classicToResume'>,
  expeditions: ReturnType<typeof bindExpeditions>,
  menu: ReturnType<typeof bindMenu>,
) {
  return function refreshHomePrimary() {
    const primary = byId('home-primary');
    const inMissions = missions.state.activeMode === 'missions';
    const resume = inMissions ? games.missionWaits() : !byId('home-continue').hidden;
    const words = resume ? TEXT.reprendre : expeditions.playLabel();
    setDisplayText(primary, words);
    // Longer words (« Jouer un caprice ») are written smaller on the button (homeClearing.css).
    primary.dataset.words = words.length > SHORT_WORDS ? 'long' : 'short';
    const waiting = resume && (inMissions ? games.missionToResume() : games.classicToResume());
    if (waiting) setDisplayText(byId('home-next-mission'), resumeCaption(waiting));
    primary.onclick = () => {
      if (!resume) expeditions.playNow();
      else if (missions.state.activeMode === 'missions') expeditions.resume();
      else menu.resumeClassic();
    };
  };
}
