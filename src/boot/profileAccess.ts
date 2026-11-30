import { PLAYER_IDS, loadPlayers, playerKey, playerStorage, storedPlayersFor } from '../players.ts';
import type { PlayerId, Players } from '../players.ts';
import { FAMILY_STORAGE_KEY, PLAYER_CHOSEN_KEY, PLAYER_REOPEN_KEY } from '../storageKeys.ts';
import { make } from '../ui/dom.ts';
import type { PlayerListOptions } from '../ui/playerList.ts';
import { reloadPage } from '../ui/reload.ts';
import * as TEXT from '../texts/fr/players.ts';

type OpenPicker = (opener: HTMLElement) => void;
export type ProfileAccess = {
  device?: Storage;
  players: Players;
  storage?: ReturnType<typeof playerStorage>;
  runRemoval?: PlayerListOptions['runRemoval'];
  rememberPlayer?: PlayerListOptions['rememberPlayer'];
  watchConflict?: (onConflict: () => void) => void;
};

const lockName = (id: PlayerId) => playerKey(FAMILY_STORAGE_KEY, id);

/** Acquire before reading the adventure. Null is busy, undefined is an unavailable API. */
function holdProfile(locks: LockManager | undefined, id: PlayerId) {
  return new Promise<(() => void) | null | undefined>((ready) => {
    if (!locks) return ready(undefined);
    void locks
      .request(lockName(id), { ifAvailable: true }, (lock) => {
        if (!lock) return ready(null);
        return new Promise<void>((release) => ready(release));
      })
      .catch(() => ready(undefined));
  });
}

function deviceStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

function tabPlayer(): PlayerId | undefined {
  try {
    const id = sessionStorage.getItem(PLAYER_REOPEN_KEY);
    return PLAYER_IDS.find((one) => one === id);
  } catch {
    return undefined;
  }
}

function rememberPlayer(id: PlayerId): void {
  try {
    sessionStorage.setItem(PLAYER_REOPEN_KEY, id);
  } catch {
    // The normal start can still read the device's last choice.
  }
}

function reopenProfile(id: PlayerId): void {
  rememberPlayer(id);
  try {
    sessionStorage.setItem(PLAYER_CHOSEN_KEY, '1');
  } catch {
    // If this storage is blocked, the normal start still reads the device's last choice.
  }
  reloadPage();
}

export function showProfileConflict(id: PlayerId, openPlayers: OpenPicker, changed = false): void {
  const title = make('h2', {
    id: 'conflict-title',
    text: changed ? TEXT.taSauvegardeAChange : TEXT.ceJoueurEstDejaDansUnAutreOnglet,
  });
  const note = make('p', {
    id: 'conflict-note',
    text: changed ? TEXT.reprendsLeCampEnregistre : TEXT.tonCampEstGardeFermeLAutreOnglet,
  });
  const retry = make('button', {
    id: 'profile-conflict-retry',
    className: 'primary',
    text: TEXT.reprendreMonCamp,
  });
  const choose = make('button', {
    id: 'profile-conflict-players',
    className: 'secondary',
    text: TEXT.choisirUnAutreJoueur,
  });
  const actions = make('div', { className: 'dialog-actions' }, retry, choose);
  const dialog = make('dialog', { id: 'profile-conflict' }, title, note, actions);
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.setAttribute('aria-describedby', note.id);
  retry.onclick = () => reopenProfile(id);
  choose.onclick = () => openPlayers(choose);
  dialog.addEventListener('cancel', (event) => event.preventDefault());
  document.body.append(dialog);
  dialog.showModal();
}

/** No camp, records or import code starts in a tab denied the profile's lock. */
export async function openProfile(): Promise<ProfileAccess> {
  const device = deviceStorage();
  const reopened = __APP_BUILD__ ? undefined : tabPlayer();
  const players = (reopened && storedPlayersFor(device, reopened)) || loadPlayers(device);
  const id = players.activeId;
  if (!device || __APP_BUILD__)
    return { device, players, storage: device && playerStorage(device, id) };

  const locks = navigator.locks;
  const release = await holdProfile(locks, id);
  if (release === null) {
    const { bindPlayers } = await import('../ui/players.ts');
    showProfileConflict(
      id,
      bindPlayers({ device, players, rememberPlayer, save() {}, silence() {} }, false),
    );
    // The window offers a fresh page, or the normal picker to switch profiles.
    return new Promise<never>(() => {});
  }
  const currentPlayers = storedPlayersFor(device, id);
  if (!currentPlayers) {
    release?.();
    return openProfile();
  }
  rememberPlayer(id);

  let notify: (() => void) | undefined;
  let conflict = false;
  const storage = playerStorage(device, id, () => {
    conflict = true;
    // A write can be in the middle of the frame or of an import. Surface the modal after it.
    if (notify) queueMicrotask(notify);
  });
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== device) return;
    try {
      storage.checkForConflict(event.key);
    } catch {
      // The next write reports refused storage through the existing save status.
    }
  });

  return {
    device,
    players: currentPlayers,
    storage,
    rememberPlayer,
    watchConflict: (listener) => {
      notify = listener;
      if (conflict) queueMicrotask(listener);
      // Registered after the battle lifecycle, so its last save runs with the lock held.
      // A page in the back/forward cache releases its lock and reads anew on return.
      window.addEventListener('pagehide', (event) => {
        if (!event.isTrusted) return;
        storage.close();
        release?.();
      });
      window.addEventListener('pageshow', (event) => {
        if (event.persisted) reopenProfile(id);
      });
    },
    runRemoval: release
      ? async (other, remove) => {
          if (other === id) return remove();
          try {
            return await locks.request(lockName(other), { ifAvailable: true }, (lock) =>
              lock ? remove() : 'busy',
            );
          } catch {
            return 'failed';
          }
        }
      : undefined,
  };
}
