import { setText } from '../i18n/dom.ts';
import { byId, dialogOpen } from './dom.ts';
import { canHandOver } from './download.ts';
import { helpPoint } from './helpBubble.ts';
import type { FamilyActions } from './familyControls.ts';
import * as TEXT from '../texts/fr/family.ts';
import * as PAGE from '../texts/fr/page.ts';

/**
 * « Sauvegarde familiale », among the parents' buttons. Only the button and its « ? » are loaded
 * with the game: the window, its preview and its copies come in a package of their own the
 * first time it is touched, to leave room in the main package (decision of the parent,
 * 26 November 2026). The packages ship inside the application. On the site the browser can
 * cache them once the family window has been opened with a connection.
 */
export function bindFamilyDoor(loadActions: () => Promise<FamilyActions>) {
  const door = byId('home-family');
  // Page des parents : un « ? » à côté du bouton dit à quoi sert ce fichier.
  // The help beside the window says to keep the file: not where no file can be handed over.
  // Le « ? » se pose dans la plaque : il ne prend plus une case de la grille (10 décembre 2026).
  if (canHandOver()) {
    const spot = document.createElement('span');
    spot.className = 'family-door';
    door.replaceWith(spot);
    spot.append(door, helpPoint('family'));
  }
  let opening: Promise<() => void> | undefined;
  door.onclick = () => {
    opening ??= Promise.all([import('./familyControls.ts'), loadActions()]).then(
      ([module, actions]) => module.bindFamilyControls(actions),
    );
    opening.then(
      (open) => {
        // After a touch that failed, the button says its own name again.
        setText(door, PAGE.sauvegardeFamiliale);
        if (door.getClientRects().length && !dialogOpen()) open();
      },
      () => {
        // The package did not arrive (a web page without network nor cache). A browser keeps
        // a module that failed once: the next touch asks again, and reloading the page helps.
        opening = undefined;
        setText(door, TEXT.sauvegardeFamilialeIndisponible2);
      },
    );
  };
}
