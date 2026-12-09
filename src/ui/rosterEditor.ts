import { setText as setDisplayText } from '../i18n/dom.ts';
import type { Session } from '../session.ts';
import type { createCareer } from '../progression.ts';
import { ROSTER_NAMES } from '../roster.ts';
import { ROSTER_SIZE } from '../gameConstants.ts';
import { kinds, unlockWave } from '../data.ts';
import type { Kind } from '../data.ts';
import { byId, make } from './dom.ts';
import { portrait } from './gameParts.ts';
import { snakeIndexDoor } from './snakeIndexDoor.ts';
import * as TEXT from '../texts/fr/guide.ts';
import { fill } from '../texts/fill.ts';

type Career = ReturnType<typeof createCareer>;
/** On a phone one row of six fits; a larger screen shows as many rows as its sheet holds. */
const ROW_SIZE = 6;

/** How many allies the sheet shows at once: its full rows, never fewer than six, measured on screen. */
function fittingCards(grid: HTMLElement) {
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length || ROW_SIZE;
  const card = grid.querySelector<HTMLElement>('.roster-card:not([hidden])');
  const sheet = grid.closest<HTMLElement>('.army-editor');
  if (!card || !sheet) return columns;
  const gap = parseFloat(getComputedStyle(grid).rowGap) || 0;
  const bottom =
    sheet.getBoundingClientRect().bottom - parseFloat(getComputedStyle(sheet).paddingBottom);
  const room = bottom - grid.getBoundingClientRect().top;
  const rows = Math.floor((room + gap) / (card.getBoundingClientRect().height + gap));
  return Math.max(ROW_SIZE, columns * rows);
}

/** One ally of the « Favoris » page: portrait, name, and the wave that brings it. */
function rosterCard(kind: Kind) {
  const card = make('button');
  card.dataset.rosterKind = kind;
  card.className = 'roster-card';
  const face = portrait(kind);
  face.setAttribute('aria-hidden', 'true');
  card.append(
    face,
    make('strong', { text: kinds[kind].name }),
    make('small', { text: fill(TEXT.vagueN, unlockWave[kind] ?? 1) }),
  );
  return card;
}

/**
 * The « Favoris » page: three groups of eight allies, shown as many per page as fit. The draft lives
 * here until « Utiliser ces favoris »; nothing changes during a battle.
 */
export function bindRosterEditor(
  session: Session,
  career: Career,
  actions: { open: () => void; saved: () => void; back: () => void },
) {
  const select = byId<HTMLSelectElement>('roster-slot');
  const cards = new Map<Kind, HTMLButtonElement>();
  let draft: Kind[] = [],
    slot = 0,
    page = 0,
    pageSize = ROW_SIZE;
  const fighting = () => session.game.status === 'fighting';

  const update = () => {
    for (const [index, [kind, card]] of [...cards].entries()) {
      card.hidden = Math.floor(index / pageSize) !== page;
      card.setAttribute('aria-pressed', String(draft.includes(kind)));
      card.disabled = fighting();
    }
    const pages = Math.ceil(cards.size / pageSize);
    byId<HTMLButtonElement>('roster-page-previous').disabled = page === 0;
    byId<HTMLButtonElement>('roster-page-next').disabled = page >= pages - 1;
    setDisplayText(byId('roster-page-status'), `${page + 1} / ${pages}`);
    setDisplayText(byId('roster-count'), fill(TEXT.n8AlliesFavoris, draft.length));
    byId<HTMLButtonElement>('roster-save').disabled = draft.length !== ROSTER_SIZE || fighting();
  };
  const toggle = (kind: Kind) => {
    if (fighting()) return;
    if (draft.includes(kind)) draft = draft.filter((entry) => entry !== kind);
    else if (draft.length < ROSTER_SIZE) draft = [...draft, kind];
    update();
  };
  const loadSlot = () => {
    slot = Number(select.value);
    draft = [...career.state.rosters[slot]];
    update();
  };
  const turnPage = (step: number) => {
    const next = page + step;
    if (next >= 0 && next * pageSize < cards.size) page = next;
    update();
  };

  ROSTER_NAMES.forEach((name, index) => {
    const option = make('option');
    // The value first: a text written on an option without one would become its value.
    option.value = String(index);
    setDisplayText(option, name);
    select.append(option);
  });
  for (const kind of Object.keys(kinds) as Kind[]) {
    if (kind === 'hero') continue;
    const card = rosterCard(kind);
    card.onclick = () => toggle(kind);
    byId('roster-grid').append(card);
    cards.set(kind, card);
  }
  select.onchange = loadSlot;
  byId('roster-page-previous').onclick = () => turnPage(-1);
  byId('roster-page-next').onclick = () => turnPage(1);
  byId('home-army').onclick = () => {
    if (fighting()) return;
    actions.open();
    page = 0;
    pageSize = ROW_SIZE;
    select.value = String(career.state.activeRoster);
    loadSlot();
    // The page is laid out once open: one row of cards is measured, then the sheet is filled.
    pageSize = fittingCards(byId('roster-grid'));
    update();
    select.focus();
  };
  // The allies on this page, their opponents one touch away.
  byId('roster-page-status').after(
    snakeIndexDoor(
      'roster-all-snakes',
      TEXT.tousLesSerpents,
      TEXT.lesSerpentsNeSontPasArrivesRecharge,
    ),
  );
  // A turned phone or a resized window: the same first ally stays on the page shown.
  addEventListener('resize', () => {
    if (!cards.size || byId('roster-grid').offsetParent === null) return;
    const first = page * pageSize;
    pageSize = ROW_SIZE;
    page = 0;
    update();
    pageSize = fittingCards(byId('roster-grid'));
    page = Math.floor(first / pageSize);
    update();
  });
  byId('roster-back').onclick = actions.back;
  byId('roster-save').onclick = () => {
    if (fighting() || !career.setRoster(slot, draft)) return;
    career.activateRoster(slot);
    session.selectUnit(null);
    actions.saved();
  };
}
