import { bindMissionPreparation } from './missionPreparation.ts';
import { helpPoint } from './helpBubble.ts';
import { bindCapricePreparation, canLaunchCaprice, friendsViewHasContent } from './capriceView.ts';
import { capriceBudget, capriceRules } from '../caprices.ts';
import type { Kind } from '../data.ts';
import type { AlbumsController } from './capriceAlbums.ts';
import { setText as setDisplayText, setTitle as setDisplayTitle } from '../i18n/dom.ts';
import { drawMissionPreview, showMissionScouting } from './missionPreview.ts';
import {
  CURRENT_MISSION_NEWCOMERS,
  CURRENT_MISSION_PATHS,
  createMissionRun,
  missionById,
} from '../missions.ts';
import type { MissionRun } from '../missions.ts';
import type { createMissionProgressController } from '../missionProgress.ts';
import { kinds } from '../data.ts';
import { portraitStyle } from '../art.ts';
import { byId } from './dom.ts';
import { originalRulesLabel, portrait } from './gameParts.ts';
import * as TEXT from '../texts/fr/missionScreens.ts';
import { cEstParti2, choisisUnCaprice, jouerCeCaprice } from '../texts/fr/missionLaunch.ts';
import { fill } from '../texts/fill.ts';
import { assaults, freshSeed, lands, nests } from './missionWords.ts';

type Progress = ReturnType<typeof createMissionProgressController>;
type Actions = {
  launch: (run: MissionRun, kinds?: readonly Kind[], retry?: boolean) => void | boolean;
  toResume: () => unknown;
  profileChanged?: () => void;
};

/**
 * Another draw of the same mission: its rules and its caprice stay. A new departure of the
 * second balance revision walks with the path rules of today and meets today's serpents.
 */
function drawAgain(run: MissionRun): MissionRun {
  const { rules: _, ...draw } = createMissionRun(
    run.missionId,
    freshSeed(),
    run,
    run.balance,
    run.balance === 2 ? CURRENT_MISSION_PATHS : undefined,
    run.balance === 2 ? CURRENT_MISSION_NEWCOMERS : undefined,
  );
  const next = run.rules === 2 ? { ...draw, rules: 2 as const } : draw;
  return run.caprice ? { ...next, caprice: run.caprice } : next;
}

/** What the preparation says of a departure: its mission, its budget and its three draws. */
function describeRun(run: MissionRun, resumable: boolean, replayable: boolean) {
  const mission = missionById(run.missionId)!;
  setDisplayText(byId('mission-title'), mission.name);
  setDisplayText(byId('mission-objective'), mission.objective);
  byId('mission-replacement-note').hidden = !resumable;
  setDisplayText(
    byId('mission-budget'),
    fill(
      TEXT.nPiecesNVaguesNouveauxAllies,
      capriceBudget(mission.budget, capriceRules(run)),
      mission.waves.length,
    ),
  );
  setDisplayText(byId('mission-land'), lands[run.layout]);
  setDisplayText(byId('mission-assault'), assaults[run.assault]);
  setDisplayText(byId('mission-nest'), nests[run.nest]);
  byId('mission-retry').hidden = !replayable;
}

/** Every mission begins with the hero and two club fighters. */
function drawStartingParty() {
  const party = byId('mission-party');
  party.replaceChildren();
  for (const kind of ['hero', 'club', 'club'] as const) {
    const face = portrait(kind);
    setDisplayTitle(face, kinds[kind].name);
    party.append(face);
  }
}

/**
 * The preparation of a mission: the departure being looked at, what its window says of it,
 * and the buttons that draw another one or start it. It never writes simulation rules.
 */
export function bindMissionDraft(
  progress: Progress,
  actions: Actions,
  /** Writes the code of the departure being looked at; the code form lives outside. */
  showCode: (run: MissionRun) => void,
  albums?: AlbumsController,
) {
  const dialog = byId<HTMLDialogElement>('mission-dialog');
  const body = dialog.querySelector<HTMLElement>('.mission-dialog-body')!;
  const launch = byId<HTMLButtonElement>('mission-launch');
  let draft: MissionRun | null = null;
  let awaitingCaprice = false;
  const legacyLabel = originalRulesLabel('mission-original-rules', byId('mission-title'));
  const stars = (run: MissionRun) => progress.state.bestStars[run.missionId] ?? 0;
  const allowed = (run: MissionRun) =>
    canLaunchCaprice(run, progress.unlocked(run.missionId), stars(run));
  const changed = () => dialog.dispatchEvent(new Event('mission-preparation-change'));

  /** A caprice is picked or dropped: the same departure, without leaving the view. */
  function chooseCaprice(id?: string) {
    if (!draft) return;
    const { caprice: _, ...normal } = draft;
    show(id ? { ...normal, caprice: id } : normal, 'keep');
    // On a short screen, reveal the choice without scrolling a keyboard focus out of view.
    if (id) {
      const detail = byId('caprice-detail').getBoundingClientRect();
      const frame = body.getBoundingClientRect();
      const focused = body.querySelector(':focus-visible');
      const room = focused ? focused.getBoundingClientRect().top - frame.top : Infinity;
      body.scrollTop += Math.max(0, Math.floor(Math.min(detail.bottom - frame.bottom, room)));
    }
  }
  function chooseFriends(chosen: readonly Kind[]) {
    if (draft) showMissionScouting(draft, chosen);
    changed();
  }
  const preparation = bindCapricePreparation(
    dialog,
    chooseCaprice,
    albums,
    actions.profileChanged,
    portraitStyle,
    chooseFriends,
  );
  const views = bindMissionPreparation(dialog, helpPoint);

  /** Opens the preparation on this departure, or refreshes it in place. */
  function show(run: MissionRun, entry: 'summary' | 'caprices' | 'keep' = 'summary') {
    if (!allowed(run)) return;
    draft = run;
    awaitingCaprice = entry === 'caprices' && !run.caprice;
    launch.disabled = awaitingCaprice;
    setDisplayText(
      launch,
      awaitingCaprice ? choisisUnCaprice : run.caprice ? jouerCeCaprice : cEstParti2,
    );
    legacyLabel.hidden = run.balance === 2;
    preparation.update(run, stars(run), awaitingCaprice);
    views.offerFriends(friendsViewHasContent(run, albums?.state.children.length ?? 0));
    showCode(run);
    describeRun(run, !!actions.toResume(), !!progress.lastRun(run.missionId));
    drawMissionPreview(byId('mission-map') as unknown as SVGElement, run);
    showMissionScouting(run, preparation.chosen());
    drawStartingParty();
    dialog.dataset.run = JSON.stringify(run);
    if (!dialog.open) dialog.showModal();
    changed();
    if (entry !== 'keep') rewind(entry);
  }
  /** A new departure starts at the top of the requested view, with its title in focus. */
  function rewind(entry: 'summary' | 'caprices') {
    views.reset();
    if (entry === 'caprices') views.show(entry);
    dialog.scrollTop = 0;
    body.scrollTop = 0;
    byId(entry === 'caprices' ? 'mission-caprices-title' : 'mission-title').focus({
      preventScroll: true,
    });
  }
  /** Opens the preparation straight on the caprices of this departure, for who comes for one. */
  function showCaprices(run: MissionRun) {
    show(run, 'caprices');
  }

  byId('mission-close').onclick = () => dialog.close();
  byId('mission-reroll').onclick = () => {
    if (draft) show(drawAgain(draft), awaitingCaprice ? 'caprices' : 'summary');
  };
  byId('mission-retry').onclick = () => {
    const previous = draft && progress.lastRun(draft.missionId);
    if (previous) show(previous);
  };
  launch.onclick = () => {
    if (!draft || awaitingCaprice || !allowed(draft)) return;
    if (actions.launch(draft, preparation.chosen()) !== false) dialog.close();
  };
  return { show, showCaprices, allowed };
}
