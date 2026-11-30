import {
  createTextNode as copyTextNode,
  setText as setDisplayText,
  setAttribute as setDisplayAttribute,
  setTitle as setDisplayTitle,
} from '../i18n/dom.ts';
import type { Game } from '../game.ts';
import { LANES, LANE_NAMES } from '../ai.ts';
import { BOARD_HEIGHT, DEN_SIGN_RISE } from '../render/boardResolution.ts';
import { byId, decoration, make } from './dom.ts';
import { announcedWave, battleOver } from './battleState.ts';
import * as TEXT from '../texts/fr/advice.ts';
import { fill } from '../texts/fill.ts';
import { LANE_COUNT } from '../gameConstants.ts';
/** Presentation observes the engine's mask; it neither advances nor rerolls it. */
export function bindTutorialLanes() {
  const panel = byId('tutorial-lanes');
  const accessible = make('span', { className: 'sr-only' });
  const chips = LANE_NAMES.map((name, lane) => {
    const chip = decoration('span', 'tutorial-lane'),
      icon = make('b');
    chip.append(icon, copyTextNode(name));
    chip.style.setProperty(
      '--den-sign-y',
      `${((LANES[lane] - DEN_SIGN_RISE) / BOARD_HEIGHT) * 100}%`,
    );
    return { chip, icon };
  });
  panel.append(accessible, ...chips.map((c) => c.chip));
  let previous = '';
  return (game: Game) => {
    panel.hidden = game.mission?.rules !== 2 || battleOver(game);
    if (panel.hidden) return;
    panel.toggleAttribute('data-preparing', game.status === 'preparing');
    const wave = announcedWave(game);
    const lanes = game.enemyLanes,
      key = `${wave}:${lanes.join(',')}`;
    if (key === previous) return;
    previous = key;
    const label = fill(
      TEXT.vagueNNN,
      wave,
      lanes.map((l) => LANE_NAMES[l]).join(' · '),
      lanes.length < LANE_COUNT
        ? TEXT.lesAutresVoiesRestentPaisibles
        : TEXT.lesTroisVoiesSontAttaquees,
    );
    setDisplayText(accessible, label);
    setDisplayAttribute(panel, 'aria-label', label);
    for (const [lane, { chip, icon }] of chips.entries()) {
      const active = lanes.includes(lane);
      chip.dataset.active = String(active);
      setDisplayTitle(
        chip,
        `${LANE_NAMES[lane]} : ${active ? TEXT.attaquee : TEXT.paisiblePourCetteVague}`,
      );
      setDisplayText(icon, active ? '▲' : '—');
    }
  };
}
