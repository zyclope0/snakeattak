import type { Game } from '../game.ts';
import { battleOver } from './battleState.ts';
import { byId, dialogOpen, portraitPhone } from './dom.ts';

/** The board's pause panel preserves its focus when a native window comes over it. */
export function bindPauseOverlay() {
  const app = byId('app');
  const panel = byId('pause-overlay');
  const pause = byId('pause');
  const resume = byId('resume-game');
  const settings = byId('pause-settings');
  const home = byId('pause-home');
  const portrait = portraitPhone();
  let opener: HTMLElement | null = null;
  let last = resume;

  panel.addEventListener('focusin', (event) => {
    if (event.target instanceof HTMLElement) last = event.target;
  });
  // A touch can open the settings window without first focusing its button.
  settings.addEventListener('click', () => settings.focus({ preventScroll: true }));
  document.addEventListener('keydown', (event) => {
    if (
      event.key !== 'Tab' ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      panel.hidden ||
      dialogOpen()
    )
      return;
    const active = document.activeElement;
    const edge = event.shiftKey ? resume : home;
    if (panel.contains(active) && active !== edge) return;
    event.preventDefault();
    (event.shiftKey ? home : resume).focus({ preventScroll: true });
  });

  return (game: Game) => {
    const onBoard = !app.hidden && !battleOver(game);
    const otherWindow = dialogOpen();
    const paused = onBoard && game.paused;
    const visible = paused && !portrait.matches && !otherWindow;
    if (visible === panel.hidden) {
      panel.hidden = !visible;
      pause.setAttribute('aria-expanded', String(visible));
      if (visible) {
        const active = document.activeElement;
        opener ??= active instanceof HTMLElement && app.contains(active) ? active : pause;
        last.focus({ preventScroll: true });
      }
    }
    if (!paused && opener) {
      if (onBoard && !otherWindow) {
        const target =
          opener.getClientRects().length && !opener.matches(':disabled') ? opener : pause;
        target.focus({ preventScroll: true });
      }
      opener = null;
      last = resume;
    }
  };
}
