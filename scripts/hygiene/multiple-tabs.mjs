// Deux onglets du même joueur ne doivent pas écrire l'un par-dessus l'autre.
//   npm run build
//   node --experimental-strip-types scripts/hygiene/multiple-tabs.mjs [dossier]
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { ORIGIN, open, start, boardReady, numbers, snapshot, tapBoard, text } from './harness.mjs';
import { showHomePage } from '../../tests/browser-entry.mjs';
import { revealControl } from '../../tests/reveal-controls.mjs';

const { decodeCheckpoint } = await import('../../src/checkpoints.ts');
const { PLAYER_KEYS, playerKey } = await import('../../src/players.ts');
const { CAMP_STORAGE_KEY, FAMILY_STORAGE_KEY, PLAYERS_KEY, PLAYER_CHOSEN_KEY } =
  await import('../../src/storageKeys.ts');
const [dir = 'dist'] = process.argv.slice(2);
const conflict = '#profile-conflict';
const checks = [];
const players = {
  version: 1,
  activeId: 'p1',
  players: [
    { id: 'p1', character: 'hero', name: null },
    { id: 'p2', character: 'dragon', name: 'Zoé' },
  ],
};
const positions = [
  [930, 520],
  [930, 110],
  [700, 520],
  [1000, 300],
];

const {
  browser,
  context,
  page: owner,
  report,
} = await open({
  dir,
  storage: { [PLAYERS_KEY]: JSON.stringify(players) },
});

async function rememberPlayer(page) {
  await page.evaluate((key) => sessionStorage.setItem(key, '1'), PLAYER_CHOSEN_KEY);
}

async function tab(withoutLocks = false) {
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on('pageerror', (error) => report.errors.push(error.message));
  if (withoutLocks)
    await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }));
  await page.goto(`${ORIGIN}/__blank`);
  await rememberPlayer(page);
  return page;
}

async function duplicate() {
  const page = await tab();
  await page.goto(ORIGIN);
  await page.locator(conflict).waitFor({ state: 'visible' });
  return page;
}

async function classic(page, action) {
  await showHomePage(page, 'classic');
  await page.locator(action).click();
  await boardReady(page);
}

async function recruit(page, spots) {
  const before = Number(await text(page, '#gold'));
  const allies = Number(await text(page, '#army-count'));
  await revealControl(page, '[data-kind="club"]');
  await page.locator('[data-kind="club"]').click();
  for (const [x, y] of spots) {
    await tapBoard(page, x, y);
    if (Number(await text(page, '#gold')) === before) continue;
    assert.equal(
      Number(await text(page, '#army-count')),
      allies + 1,
      'one recruit enters the camp',
    );
    return [x, y];
  }
  assert.fail('the real battlefield had no spot for the recruit');
}

async function kept(page, id) {
  const store = await snapshot(page);
  return Object.fromEntries(PLAYER_KEYS.map((key) => [key, store[playerKey(key, id)] ?? null]));
}

function unchanged(before, after, message) {
  assert.deepEqual(
    PLAYER_KEYS.filter((key) => before[key] !== after[key]),
    [],
    message,
  );
}

function hasRecruit(store, spot) {
  const camp = decodeCheckpoint(JSON.parse(store[FAMILY_STORAGE_KEY]).camp);
  assert.ok(
    camp?.units.some(
      ({ kind, x, y }) => kind === 'club' && Math.hypot(x - spot[0], y - spot[1]) < 2,
    ),
    `the saved camp contains the recruit at ${spot.join(', ')}`,
  );
}

/** A tab from an older build can still write a valid camp without taking a lock. */
async function writeFromOlderTab(writer, playing, id, raw) {
  const before = await kept(playing, id);
  assert.ok(raw && raw !== before[CAMP_STORAGE_KEY], 'the old tab writes a different valid camp');
  await writer.evaluate(({ key, raw }) => localStorage.setItem(key, raw), {
    key: playerKey(CAMP_STORAGE_KEY, id),
    raw,
  });
  await playing.locator(`${conflict}:modal`).waitFor({ state: 'visible' });
  unchanged(
    { ...before, [CAMP_STORAGE_KEY]: raw },
    await kept(playing, id),
    'the other tab sees the change and leaves all profile keys as they now are',
  );
}

try {
  await rememberPlayer(owner);
  await start(owner);
  await classic(owner, '#home-new');
  const firstSpot = await recruit(owner, positions);
  const firstCamp = await numbers(owner);
  const saved = await kept(owner, 'p1');
  hasRecruit(saved, firstSpot);

  const other = await duplicate();
  // The conflict dialog is the only surface that can receive input while the first tab plays.
  assert.ok(await other.locator(`${conflict}:modal`).isVisible(), 'the duplicate has a modal');
  unchanged(saved, await kept(other, 'p1'), 'opening a duplicate leaves every profile key intact');
  checks.push('an open tab keeps the profile and its first recruit');

  await owner.close();
  await other.locator('#profile-conflict-retry').click();
  await other.locator(conflict).waitFor({ state: 'hidden' });
  await classic(other, '#home-continue');
  assert.deepEqual(await numbers(other), firstCamp, 'the camp resumes with its recruit and coins');
  hasRecruit(await kept(other, 'p1'), firstSpot);
  const nextPositions = positions.filter(([x, y]) => x !== firstSpot[0] || y !== firstSpot[1]);
  const secondSpot = await recruit(other, nextPositions);
  const firstPlayer = await kept(other, 'p1');
  hasRecruit(firstPlayer, firstSpot);
  hasRecruit(firstPlayer, secondSpot);
  checks.push('explicit resume after closing the owner restores the camp and allows saving again');

  const secondPlayer = await duplicate();
  await secondPlayer.locator('#profile-conflict-players').click();
  await secondPlayer.locator('#players-dialog [data-player="p2"] .player-face').click();
  await secondPlayer.waitForFunction(
    () => document.querySelector('#player-chip .player-name')?.textContent?.trim() === 'Zoé',
  );
  await classic(secondPlayer, '#home-new');
  const secondPlayerInitial = await kept(secondPlayer, 'p2');
  const ownSpot = await recruit(secondPlayer, positions);
  const secondPlayerSave = await kept(secondPlayer, 'p2');
  hasRecruit(secondPlayerSave, ownSpot);
  unchanged(firstPlayer, await kept(secondPlayer, 'p1'), 'changing profiles preserves player 1');

  const openPositions = nextPositions.filter(
    ([x, y]) => x !== secondSpot[0] || y !== secondSpot[1],
  );
  const thirdSpot = await recruit(other, openPositions);
  hasRecruit(await kept(other, 'p1'), thirdSpot);
  unchanged(secondPlayerSave, await kept(other, 'p2'), 'player 1 still saves independently');
  checks.push('two different profiles in two open tabs keep their camps independently');

  const lastFirstCamp = await numbers(other);
  const playerList = (await snapshot(other))[PLAYERS_KEY];
  assert.equal(JSON.parse(playerList).activeId, 'p2');
  await other.reload();
  await other.locator(`#home-screen[data-page]:visible, ${conflict}:modal`).first().waitFor();
  assert.equal(await other.locator(conflict).isVisible(), false, 'a normal reload keeps player 1');
  await classic(other, '#home-continue');
  assert.deepEqual(await numbers(other), lastFirstCamp, 'the reloaded tab resumes its own camp');
  hasRecruit(await kept(other, 'p1'), thirdSpot);
  unchanged(secondPlayerSave, await kept(other, 'p2'), 'reload leaves player 2 untouched');
  assert.equal(
    (await snapshot(other))[PLAYERS_KEY],
    playerList,
    'reload leaves the list untouched',
  );
  checks.push('reloading one tab keeps its own player even when another became the device default');

  const older = await context.newPage();
  await older.goto(`${ORIGIN}/__blank`);
  await writeFromOlderTab(older, other, 'p1', saved[CAMP_STORAGE_KEY]);
  assert.equal(await secondPlayer.locator(conflict).isVisible(), false, 'player 2 can play on');
  await other.locator('#profile-conflict-retry').click();
  await other.locator(conflict).waitFor({ state: 'hidden' });
  await classic(other, '#home-continue');
  assert.deepEqual(
    await numbers(other),
    lastFirstCamp,
    'retry keeps player 1 after player 2 joined',
  );
  checks.push('a write from an old tab freezes its own profile and retry reads that profile again');

  await secondPlayer.close();
  const fallback = await tab(true);
  await start(fallback);
  assert.equal(await fallback.evaluate(() => !!navigator.locks), false);
  await classic(fallback, '#home-continue');
  hasRecruit(await kept(fallback, 'p2'), ownSpot);
  await writeFromOlderTab(older, fallback, 'p2', secondPlayerInitial[CAMP_STORAGE_KEY]);
  checks.push('the browser without Web Locks detects a stale camp and stops its writes');

  assert.deepEqual(report.errors, []);
  const out = { recipe: 'multiple-tabs', dir, checks };
  await mkdir('artifacts/hygiene', { recursive: true });
  await writeFile('artifacts/hygiene/multiple-tabs.json', JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out));
} finally {
  await browser.close();
}
