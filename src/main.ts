import { initializeLanguageControls } from './i18n/controls.ts';
import { loadGameFonts } from './render/fonts.ts';
// With the page itself, never fetched later: what is shown when the game cannot start must
// not depend on a file that may not come either.
import { showStartFailure } from './ui/failure/rescue.ts';
import './style.css';
import * as TEXT from './texts/fr/boot.ts';

// Christmas 2026 on the website: snow on the home screen (styles/21-noel.css). Remove after the holidays.
if (!__APP_BUILD__) document.body.classList.add('noel');
const loading = document.createElement('div');
loading.className = 'boot-loading';
loading.setAttribute('role', 'status');
loading.textContent = TEXT.chargementLoading;
document.body.append(loading);
void Promise.all([initializeLanguageControls(), loadGameFonts()])
  .then(() => Promise.all([import('./bootstrap.ts'), import('./boot/profileAccess.ts')]))
  .then(async ([{ startGame }, { openProfile }]) => startGame(await openProfile()))
  .then(() => {
    loading.remove();
    // Android's « retour » button is the game's from here, in the application: before, and
    // when the game did not start, it stays Android's own and leaves the application.
    if (__APP_BUILD__)
      void import('./ui/backButton.ts')
        .then(({ bindBackButton }) => bindBackButton())
        .catch((error: unknown) => console.error(error));
  })
  .catch((error: unknown) => {
    // Said where a developer looks; the child and the parent get the window below.
    console.error(error);
    try {
      showStartFailure();
      loading.remove();
    } catch {
      // Even the window failed: these few words are what is left to say.
      loading.textContent = TEXT.oupsLeJeuNArrivePasADemarrer;
    }
  });
// The Android application keeps the screen on while a battle plays by itself. The build decides
// `__APP_BUILD__`: the website holds none of this, and its screen sleeps as usual.
if (__APP_BUILD__)
  void import('./ui/screenAwake.ts')
    .then(({ keepScreenAwake }) => keepScreenAwake())
    .catch((error: unknown) => console.error(error));
