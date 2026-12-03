// Recette de « La Grande Expédition » (20 et 21 novembre 2026) : la porte de l'accueil, qui a
// pris la place du voyage (un voyage commencé se finit d'abord), la route du tableau et ses
// embranchements, une vraie mission gagnée sur le plateau, le cadeau avec sa relance, les deux
// chemins, la halte et la roulotte, les cinq places pleines, l'arrivée. Les états sont écrits
// par le vrai moteur, puis relus par le jeu construit, à 780×360, 812×375 et 1280×800.
import { registerHooks } from 'node:module';
import { setTimeout } from 'node:timers/promises';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import {
  COMPUTER,
  PHONE,
  SCREENS,
  WIDE_PHONE,
  launchChromium,
  startPreview,
} from './lib/recipe.mjs';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.webp') || url.includes('.mp3'))
      return { format: 'module', source: 'export default "x";', shortCircuit: true };
    return nextLoad(url, context);
  },
});
const X = await import('../src/expedition.ts');
const KEYS = await import('../src/storageKeys.ts');
const { planVoyage } = await import('../src/voyage.ts');
const { CURRENT_VOYAGE_VERSION } = await import('../src/voyageTuning.ts');
const FR = await import('../src/texts/fr/expedition.ts');
const EN = await import('../src/texts/en/expedition.ts');
const FLOOD_FR = await import('../src/texts/fr/flood.ts');
const FLOOD_EN = await import('../src/texts/en/flood.ts');
const HOME = await import('../src/texts/fr/home.ts');
const HOME_EN = await import('../src/texts/en/home.ts');
const { capriceById } = await import('../src/caprices.ts');
const VOYAGE_FR = await import('../src/texts/fr/voyageScreens.ts');
const { BRIDGE_REOPENS_WAVE } = await import('../src/expeditionFlood.ts');
const { fill } = await import('../src/texts/fill.ts');
const { BOARD_HEIGHT, BOARD_WIDTH } = await import('../src/render/boardResolution.ts');
/** The challenge of the first step, the same in every expedition of this version. */
const FIRST_DEFI = capriceById(
  X.EXPEDITION_TUNINGS[X.CURRENT_EXPEDITION_VERSION].tableaux[0].first.defi,
).name;

const SEED = 4242;
const plan = X.planExpedition(SEED);
const win = (state, path) => {
  const game = X.createExpeditionGame(plan, state, path);
  game.status = 'won';
  return X.winBattle(plan, state, game, path);
};
const log = (current) => JSON.stringify({ version: 1, best: X.battlesWon(current), current });
/** The first halt of the seed, with a roulotte among its two and coins to spend. */
function atRoulotte() {
  let state = X.skipGift(win(X.startExpedition(SEED)));
  state = X.skipGift(win(state, 'calm'));
  const halts = plan.tableaux[0][state.step].halts;
  assert.ok(halts.includes('roulotte'), 'seed 4242 offers the roulotte at its first halt');
  return {
    state: { ...state, camp: { ...state.camp, gold: 420 } },
    choice: halts.indexOf('roulotte'),
  };
}

function atThirdBattle() {
  const { state, choice } = atRoulotte();
  const next = X.leaveRoulotte(X.chooseHalt(plan, state, choice));
  assert.ok(next);
  assert.equal(next.tableau, 0);
  assert.equal(X.battlesWon(next), 2);
  assert.equal(plan.tableaux[next.tableau][next.step].kind, 'fork');
  return next;
}

/** A gift to choose with the five places full, and a new lasting gift among the three. */
function placesFull() {
  const five = ['forge', 'armure', 'marche', 'rente', 'solide'].map((id) => ({ id, level: 1 }));
  let state = X.startExpedition(SEED);
  for (let guard = 0; guard < 40; guard++) {
    if (state.pending?.kind === 'gift') {
      const full = { ...state, boons: five };
      if (X.giftOffer(full).some((id) => id === 'vue' || id === 'miel')) return full;
      state = X.skipGift(state);
    } else if (state.pending?.kind === 'roulotte') state = X.leaveRoulotte(state);
    else if (X.expeditionPhase(state) === 'halt') state = X.chooseHalt(plan, state, 0);
    else state = win(state, 'calm');
  }
  throw Error('no gift offers a new lasting gift');
}
function arrived() {
  let state = X.startExpedition(SEED);
  while (state.status === 'travelling') {
    const phase = X.expeditionPhase(state);
    if (phase === 'gift') state = X.skipGift(state);
    else if (phase === 'roulotte') state = X.leaveRoulotte(state);
    else if (phase === 'halt') state = X.chooseHalt(plan, state, 0);
    else state = win(state, 'calm');
  }
  return state;
}

function atMarsh() {
  let state = X.startExpedition(SEED);
  while (state.tableau === 0 || state.pending) {
    const phase = X.expeditionPhase(state);
    if (phase === 'gift') state = X.skipGift(state);
    else if (phase === 'roulotte') state = X.leaveRoulotte(state);
    else if (phase === 'halt') state = X.chooseHalt(plan, state, 0);
    else state = win(state, 'calm');
  }
  return state;
}

function atMarshGuardian() {
  let state = atMarsh();
  while (state.tableau === 1 && !X.nextBattle(plan, state)?.king) {
    const phase = X.expeditionPhase(state);
    if (phase === 'gift') state = X.skipGift(state);
    else if (phase === 'roulotte') state = X.leaveRoulotte(state);
    else if (phase === 'halt') state = X.chooseHalt(plan, state, 0);
    else state = win(state, 'calm');
  }
  assert.equal(state.tableau, 1);
  return state;
}

const folder = 'artifacts/expedition';
await mkdir(folder, { recursive: true });
const server = await startPreview({ port: 4192 });
const origin = server.url;
let browser;
const checks = [];
try {
  browser = await launchChromium();
  /** A fresh page whose storage holds `stored`, on the home; `enter()` opens the expedition. */
  async function open(size, stored = {}, language = 'fr', touch = false, pageOrigin = origin) {
    const page = await browser.newPage({ viewport: size, hasTouch: touch });
    await page.addInitScript(
      (entries) => {
        if (sessionStorage.getItem('seeded')) return;
        sessionStorage.setItem('seeded', '1');
        for (const [key, value] of entries) localStorage.setItem(key, value);
      },
      Object.entries({ [KEYS.LANGUAGE_KEY]: language, ...stored }),
    );
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(pageOrigin);
    await page.locator('#home-voyage').waitFor();
    if (touch)
      await page.evaluate(() => {
        document.documentElement.style.setProperty('--safe-area-inset-top', '24px');
        document.documentElement.style.setProperty('--safe-area-inset-right', '48px');
        document.documentElement.style.setProperty('--safe-area-inset-bottom', '16px');
      });
    return { page, errors };
  }
  /** The door of the home, beside « Jouer », now « La Grande Expédition ». */
  const enter = (page) => page.click('#home-voyage');
  const text = async (page, selector) =>
    (await page.locator(selector).first().textContent()).replace(/\s+/g, ' ').trim();
  const stored = (page) =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEYS.EXPEDITION_STORAGE_KEY);
  /** No sideways scroll, a panel that shows its content, every button a 48 px target. */
  async function fits(page, label) {
    const box = await page.evaluate(() => {
      const panel = document.querySelector('.expedition-page .voyage-panel');
      const small = [...document.querySelectorAll('.expedition-page button')]
        .filter((b) => b.getClientRects().length)
        .map((b) => [b.textContent.trim(), Math.round(b.getBoundingClientRect().height)])
        .filter(([, height]) => height < 48);
      return {
        width: document.documentElement.scrollWidth,
        spill: panel.scrollHeight - panel.clientHeight,
        small,
      };
    });
    assert.ok(box.width <= page.viewportSize().width, `${label}: sideways scroll ${box.width}`);
    assert.ok(box.spill <= 8, `${label}: the panel hides ${box.spill}px`);
    assert.deepEqual(box.small, [], `${label}: small touch targets`);
  }
  const status = (page) => page.locator('#app').getAttribute('data-status');
  /** Plays the mission on the board to its end without placing anyone, on a fast clock. */
  async function playWave(page) {
    await page.locator('#start').click();
    for (let step = 0; step < 240 && (await status(page)) === 'fighting'; step++)
      await page.clock.runFor(1000);
    await page.clock.runFor(400);
  }

  async function playOut(page) {
    await page.locator('#speed').click();
    await page.clock.install();
    for (let wave = 0; wave < 8 && (await status(page)) === 'preparing'; wave++)
      await playWave(page);
    return status(page);
  }

  for (const size of SCREENS) {
    const { width, height } = size;
    const name = `${width}x${height}`;

    // A first visit: the door says « Nouveau », opens the first tableau, plays mission 1.
    {
      const { page, errors } = await open(size);
      assert.equal(await text(page, '#home-voyage span'), HOME.laGrandeExpedition);
      assert.equal(await page.locator('#home-voyage .voyage-new').isVisible(), true);
      await page.screenshot({ path: `${folder}/${name}-porte.png` });
      await enter(page);
      await page.locator('.expedition-page .exp-card').waitFor();
      assert.equal(
        await text(page, '.expedition-page .voyage-title span'),
        FR.laValleeDesSifflements,
      );
      assert.equal(await text(page, '.expedition-page .voyage-title em'), 'Étape 1 sur 5');
      // The road: the first mission, two stops at each of the five splits, the guardian.
      assert.equal(await page.locator('.exp-stop').count(), 12);
      assert.equal(await page.locator('.exp-stop[aria-current]').count(), 1);
      assert.equal(await page.locator('.exp-stop[data-kind="guardian"]').count(), 1);
      assert.equal(await page.locator('.exp-card').count(), 1);
      assert.equal((await stored(page)).current.seed > 0, true, 'the expedition is saved');
      // The card is named by its challenge, in French, never by the mission it borrows.
      const card = page.locator('.exp-card').first();
      assert.equal(await text(page, '.exp-caprice strong'), FIRST_DEFI);
      assert.equal(await card.locator('.exp-caprice strong').getAttribute('lang'), 'fr');
      assert.equal(await card.locator('.exp-facts > strong').count(), 0, 'no mission name');
      assert.match(await card.locator('.exp-go').getAttribute('aria-describedby'), /exp-defi-/);
      // Its window is « Le défi de l'étape »; the voyage's keeps « Caprice surprise ».
      await card.locator('.stop-caprice').click();
      assert.equal(await text(page, '#voyage-caprice h2'), FR.leDefiDeLEtape);
      await page.keyboard.press('Escape');
      await fits(page, `${name} first`);
      await page.screenshot({ path: `${folder}/${name}-premiere.png` });
      await page.click('.exp-go');
      await page.locator('#start').waitFor({ state: 'visible' });
      assert.equal(await text(page, '#voyage-mark-step'), 'Expédition · étape 1 sur 5');
      // Phones hide the board's title: the mark names the challenge too.
      assert.equal(await text(page, '#voyage-mark-defi'), FIRST_DEFI);
      assert.equal(await page.locator('#voyage-mark-defi').getAttribute('lang'), 'fr');
      assert.equal(await text(page, '#level-name'), FIRST_DEFI);
      assert.equal(await page.locator('#level-name').getAttribute('lang'), 'fr');
      assert.equal(await playOut(page), 'won', `${name}: mission 1 is won on the board`);
      assert.equal(await text(page, '#battle-result-title'), FR.etapeGagnee);
      assert.equal(await text(page, '#voyage-result-note'), FR.tonCampTeSuitALEtapeSuivante);
      assert.equal(
        await page.evaluate(() => document.activeElement?.id),
        'voyage-continue',
        `${name}: the way on takes the focus`,
      );
      assert.equal(await text(page, '#voyage-continue'), FR.continuerLExpedition);
      const after = await stored(page);
      assert.equal(after.best, 1, 'the record follows at once');
      assert.equal(after.current.pending.kind, 'gift');
      assert.ok(after.current.camp.units.length > 0, 'the allies standing come along');
      await page.screenshot({ path: `${folder}/${name}-gagnee.png` });
      await page.click('#voyage-continue');
      await page.locator('.exp-gift').first().waitFor();
      assert.equal(await page.locator('.exp-gift').count(), 3);
      const first = await page
        .locator('.exp-gift')
        .evaluateAll((l) => l.map((b) => b.dataset.gift));
      await fits(page, `${name} gift`);
      await page.screenshot({ path: `${folder}/${name}-cadeau.png` });
      // What the model offers for this expedition, before and after « Tirer encore ».
      // The second draw is a new draw, not « three different ones »: about once in 1 300 it
      // gives the very same three, and a recipe that asked for a difference failed by chance.
      const offered = async () => X.giftOffer(X.readExpeditionState((await stored(page)).current));
      assert.deepEqual(first, await offered(), `${name}: the gifts the model offers`);
      await page.click('#expedition-reroll');
      const second = await page
        .locator('.exp-gift')
        .evaluateAll((l) => l.map((b) => b.dataset.gift));
      assert.equal((await stored(page)).current.pending.rerolled, true, `${name}: drawn again`);
      assert.deepEqual(second, await offered(), `${name}: the gifts of the second draw`);
      assert.equal(await page.locator('#expedition-reroll').count(), 0, `${name}: one reroll`);
      await page.locator('.exp-gift').first().click();
      // Mission 2 is a fork: the quiet path and the path of the brave.
      await page.locator('.exp-card[data-path="brave"]').waitFor();
      assert.equal(await page.locator('.exp-card').count(), 2);
      // Both paths stand out on the road, as choices; only the way to the first stop is green.
      assert.equal(await page.locator('.exp-stop[data-state="next"]').count(), 2);
      assert.equal(await page.locator('.exp-stop[aria-current]').count(), 0);
      assert.equal(await page.locator('.exp-stop[data-state="done"]').count(), 1);
      assert.equal(await page.locator('.exp-lines-drawn .exp-taken').count(), 1);
      assert.equal(await text(page, '.exp-card[data-path="calm"] h3'), FR.leCheminTranquille);
      assert.equal(await text(page, '.exp-card[data-path="brave"] h3'), FR.leCheminDesBraves);
      await fits(page, `${name} fork`);
      await page.screenshot({ path: `${folder}/${name}-chemins.png` });
      assert.deepEqual(errors, []);
      await page.close();
    }

    // The halt: the roulotte opens, a gift is bought, the child sets off again.
    {
      const { state, choice } = atRoulotte();
      const { page, errors } = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(state) });
      assert.equal(await page.locator('#home-voyage .voyage-new').isVisible(), false);
      assert.equal(await text(page, '#home-voyage span'), HOME.reprendreLExpedition);
      await enter(page);
      await page.locator('.exp-halt').first().waitFor();
      assert.equal(await page.locator('.exp-halt').count(), 2);
      // Two missions won: the road travelled is drawn in green (to the first stop, then to the
      // meeting point and on to the path taken), the path not taken fades.
      assert.equal(await page.locator('.exp-lines-drawn .exp-taken').count(), 3);
      assert.equal(await page.locator('.exp-stop[data-state="skipped"]').count(), 1);
      await fits(page, `${name} halt`);
      await page.screenshot({ path: `${folder}/${name}-halte.png` });
      await page.locator('.exp-halt .exp-go').nth(choice).click();
      await page.locator('.exp-shop').waitFor();
      assert.equal(
        await text(page, '.expedition-page .voyage-title span'),
        FR.laRoulotteDeMamiePistache,
      );
      assert.equal(await text(page, '.exp-coins'), 'Tu as 420 pièces');
      await fits(page, `${name} roulotte`);
      await page.screenshot({ path: `${folder}/${name}-roulotte.png` });
      await page.locator('.exp-shop .bonus-card:not([disabled])').first().click();
      assert.match(await text(page, '.exp-coins'), /^Tu as 2[27]0 pièces$/);
      await page.click('#expedition-leave');
      await page.locator('.exp-card[data-path]').first().waitFor();
      assert.equal((await stored(page)).current.pending, null);
      assert.deepEqual(errors, []);
      await page.close();
    }

    // The other halt acts at once and says so; the map still shows everything. Then the
    // first guardian, with its picture on the road and its card.
    {
      const { state, choice } = atRoulotte();
      const { page, errors } = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(state) });
      await enter(page);
      await page
        .locator('.exp-halt .exp-go')
        .nth(1 - choice)
        .click();
      await page.locator('.exp-notice').waitFor();
      await fits(page, `${name} halt said`);
      await page.screenshot({ path: `${folder}/${name}-halte-dite.png` });
      let guardian = state;
      while (guardian.step < X.STEPS_PER_TABLEAU - 1) {
        const phase = X.expeditionPhase(guardian);
        if (phase === 'gift') guardian = X.skipGift(guardian);
        else if (phase === 'roulotte') guardian = X.leaveRoulotte(guardian);
        else if (phase === 'halt') guardian = X.chooseHalt(plan, guardian, 0);
        else guardian = win(guardian, 'calm');
      }
      await page.close();
      const second = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(guardian) });
      await enter(second.page);
      await second.page.locator('.exp-card[data-path="guardian"]').waitFor();
      await fits(second.page, `${name} guardian`);
      await second.page.screenshot({ path: `${folder}/${name}-gardien.png` });
      assert.deepEqual([...errors, ...second.errors], []);
      await second.page.close();
    }

    // A full roulotte: four gifts to climb and the stock to buy; « Repartir » stays in reach.
    {
      const { state, choice } = atRoulotte();
      const four = ['forge', 'armure', 'marche', 'rente'].map((id) => ({ id, level: 1 }));
      const open_ = X.chooseHalt(plan, { ...state, boons: four }, choice);
      const { page, errors } = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(open_) });
      await enter(page);
      await page.locator('.exp-shop').waitFor();
      assert.ok((await page.locator('.exp-shop .bonus-card').count()) >= 4);
      await fits(page, `${name} full roulotte`);
      const leave = await page.locator('#expedition-leave').boundingBox();
      assert.ok(leave && leave.y + leave.height <= height, `${name}: « Repartir » on screen`);
      await page.screenshot({ path: `${folder}/${name}-roulotte-pleine.png` });
      assert.deepEqual(errors, []);
      await page.close();
    }

    // Five places full: a new gift asks which one gives its place, or keeps them all.
    {
      const state = placesFull();
      const { page, errors } = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(state) });
      await enter(page);
      await page.locator('.exp-gift').first().waitFor();
      const fresh = page.locator('.exp-gift[data-gift="vue"], .exp-gift[data-gift="miel"]').first();
      const id = await fresh.getAttribute('data-gift');
      await fresh.click();
      assert.equal(await text(page, '.exp-ask h2'), 'Tes 5 places sont prises');
      assert.equal(await page.locator('[data-replace]').count(), 5);
      await fits(page, `${name} replace`);
      await page.screenshot({ path: `${folder}/${name}-remplacer.png` });
      await page.click('#expedition-keep-gifts');
      await page.locator(`.exp-gift[data-gift="${id}"]`).click();
      await page.click('[data-replace="rente"]');
      const boons = (await stored(page)).current.boons.map((b) => b.id);
      assert.ok(boons.includes(id) && !boons.includes('rente'), `${name}: ${boons}`);
      assert.deepEqual(errors, []);
      await page.close();
    }

    // The end: the missions won, the record, a new expedition. Then another one is asked.
    {
      const { page, errors } = await open(size, { [KEYS.EXPEDITION_STORAGE_KEY]: log(arrived()) });
      await enter(page);
      await page.locator('#expedition-new').waitFor();
      assert.equal(
        await text(page, '.expedition-page .voyage-view h2'),
        'Tu as gagné les 15 étapes !',
      );
      assert.equal(await text(page, '.voyage-best'), 'Ta plus longue expédition : 15 étapes');
      await fits(page, `${name} arrived`);
      await page.screenshot({ path: `${folder}/${name}-arrivee.png` });
      await page.click('#expedition-new');
      await page.locator('.exp-card').first().waitFor();
      assert.equal((await stored(page)).best, 15, 'the record stays');
      assert.deepEqual(errors, []);
      await page.close();
    }
    checks.push(name);
  }
  // The Marais explains the flood before departing, then reopens the bridge in the camp.
  for (const [size, language, copy] of [
    [PHONE, 'fr', FLOOD_FR],
    [WIDE_PHONE, 'en', FLOOD_EN],
    [COMPUTER, 'fr', FLOOD_FR],
  ]) {
    const touch = size !== COMPUTER;
    const seedLog = { [KEYS.EXPEDITION_STORAGE_KEY]: log(atMarsh()) };
    const { page, errors } = await open(size, seedLog, language, touch);
    const prefix = `${folder}/${size.width}x${size.height}-crue-${language}`;
    const closed = fill(copy.pontDuHautSousLEauRouvreVagueN, BRIDGE_REOPENS_WAVE);
    const click = (locator) => (touch ? locator.tap() : locator.click());
    await enter(page);
    await page.locator('#exp-flood-tip').waitFor();
    await fits(page, `flood ${size.width}`);
    assert.equal(await text(page, '#exp-defi-first'), FLOOD_FR.lesPontsMouilles);
    assert.equal(await text(page, '#exp-flood-tip'), closed);
    assert.match(await page.locator('.exp-go').getAttribute('aria-describedby'), /exp-flood-tip/);
    await page.screenshot({ path: `${prefix}-carte.png` });
    await click(page.locator('.exp-go'));
    const canvas = page.locator('#game[aria-busy="false"] canvas');
    await canvas.waitFor();
    assert.equal(await text(page, '#voyage-mark-defi'), FLOOD_FR.lesPontsMouilles);
    assert.equal(await text(page, '#battle-announcement'), closed);
    for (const control of ['#start', '#wave-threats']) {
      const b = await page.locator(control).boundingBox();
      assert.ok(b && b.y >= 0 && b.y + b.height <= size.height + 1);
    }
    await page.screenshot({ path: `${prefix}-vague1.png` });
    await click(page.locator('#wave-threats'));
    assert.doesNotMatch(await text(page, '#threat-lanes'), /\b(Haut|Top)\b/i);
    await click(page.locator('#threat-close'));
    checks.push(`crue ${size.width} ${language}`);
    if (size !== PHONE) {
      assert.deepEqual(errors, []);
      await page.close();
      continue;
    }
    const board = await canvas.boundingBox();
    for (const [kind, x, y] of [
      ['archer', 636, 324],
      ['archer', 636, 468],
      ['club', 684, 322],
      ['club', 684, 467],
    ]) {
      await click(page.locator(`[data-dock-kind="${kind}"]`));
      const px = board.x + (x / BOARD_WIDTH) * board.width;
      const py = board.y + (y / BOARD_HEIGHT) * board.height;
      if (touch) await page.touchscreen.tap(px, py);
      else await page.mouse.click(px, py);
    }
    assert.equal(Number(await text(page, '#army-count')), 7);
    await page.locator('#speed').click();
    await page.clock.install();
    await playWave(page);
    assert.equal(await status(page), 'preparing');
    await page.clock.runFor(5000);
    assert.equal(await text(page, '#battle-announcement'), closed);
    await page.screenshot({ path: `${prefix}-vague2.png` });
    await playWave(page);
    assert.equal(await status(page), 'preparing');
    assert.equal(await text(page, '#battle-announcement'), copy.lePontDuHautEstRouvert);
    await page.screenshot({ path: `${prefix}-vague3.png` });
    await click(page.locator('#wave-threats'));
    assert.match(await text(page, '#threat-lanes'), /\b(Haut|Top)\b/i);
    await click(page.locator('#threat-close'));
    await playWave(page);
    assert.equal(await status(page), 'won');
    assert.equal((await stored(page)).current.step, 1);
    assert.deepEqual(errors, []);
    await page.close();
    checks.push('crue trois vagues');
  }

  // A source server exposes the live Session to this browser test, as in the Classic Snake
  // recipe. No test entry point ships with the app.
  const sourceServer = await createServer({
    server: { host: '127.0.0.1', port: 4193, strictPort: true, watch: null, hmr: false },
  });
  try {
    await sourceServer.listen();
    for (const [size, language, words] of [
      [PHONE, 'fr', FR],
      [WIDE_PHONE, 'en', EN],
      [COMPUTER, 'fr', FR],
    ]) {
      const state = atMarshGuardian();
      const touch = size !== COMPUTER;
      const prefix = `${folder}/${size.width}x${size.height}-double-couronne-${language}`;
      const { page, errors } = await open(
        size,
        { [KEYS.EXPEDITION_STORAGE_KEY]: log(state) },
        language,
        touch,
        sourceServer.resolvedUrls.local[0],
      );
      const press = (selector) =>
        touch ? page.locator(selector).tap() : page.locator(selector).click();
      try {
        await enter(page);
        await page.locator('#exp-double-crown-tip').waitFor();
        assert.equal(await text(page, '#exp-defi-guardian'), words.doubleCouronne);
        assert.equal(await text(page, '#exp-double-crown-tip'), words.deuxGardiensALaDerniereVague);
        await fits(page, `Double Couronne ${size.width}`);
        await page.screenshot({ path: `${prefix}-carte.png` });
        await page.evaluate(async () => {
          const { Session } = await import('/src/session.ts');
          const advance = Session.prototype.advance;
          Session.prototype.advance = function (delta) {
            window.crownSession = this;
            return advance.call(this, delta);
          };
        });
        await press('.exp-go');
        await page.locator('#game[aria-busy="false"] canvas').waitFor();
        await page.waitForFunction(() => window.crownSession?.game.stage?.doubleCrown);
        assert.equal(await text(page, '#voyage-mark-defi'), words.doubleCouronne);
        await page.evaluate(() => {
          const game = window.crownSession.game;
          game.wave = game.totalWaves - 1;
        });
        await page.waitForFunction(
          (copy) => document.querySelector('#battle-announcement').textContent.includes(copy),
          words.deuxGardiensParDeuxVoies,
        );
        await press('#wave-threats');
        assert.equal(await text(page, '#threat-route-note'), words.deuxGardiensParDeuxVoies);
        assert.equal(
          await text(page, '[data-threat="king"] strong'),
          words.madameGloupsEtSonJumeau,
        );
        await press('#threat-close');
        await press('#start');
        const pair = await page.evaluate(() => {
          const game = window.crownSession.game;
          const guardians = () => game.enemies.filter((enemy) => enemy.boss && enemy.hp > 0);
          for (let step = 0; step < 120 * 30 && game.status === 'fighting'; step++) {
            if (guardians().length === 2) break;
            // Expose the real arrival schedule without relying on the strength of the fixture camp.
            game.enemies = guardians();
            game.step(1 / 30);
          }
          return guardians().map((enemy) => ({ lane: enemy.lane, twin: !!enemy.expeditionTwin }));
        });
        assert.equal(pair.length, 2, 'les deux gardiens sortent de la dernière vague');
        assert.notEqual(pair[0].lane, pair[1].lane, 'ils entrent par des voies distinctes');
        assert.deepEqual(
          pair.map(({ twin }) => twin),
          [false, true],
        );
        const counter = page.locator('#voyage-mark-guardians');
        await page.waitForFunction(
          (copy) => document.querySelector('#voyage-mark-guardians').textContent === copy,
          fill(words.nGardiens, pair.length),
        );
        await page.waitForFunction(
          (copy) => document.querySelector('#battle-announcement').textContent.includes(copy),
          words.deuxGardiensParDeuxVoies,
        );
        await page.screenshot({ path: `${prefix}-deux.png` });
        await page.evaluate(() => {
          const game = window.crownSession.game;
          game.enemies = game.enemies.filter((enemy) => enemy.boss);
          game.eggs = [];
          game.enemies.find((enemy) => !enemy.expeditionTwin).hp = 0;
          game.step(1 / 30);
        });
        await page.waitForFunction(
          (copy) => document.querySelector('#voyage-mark-guardians').textContent === copy,
          words.unGardienReste,
        );
        assert.equal(await status(page), 'fighting');
        assert.equal((await stored(page)).current.step, state.step);
        await page.screenshot({ path: `${prefix}-un.png` });
        await page.evaluate(() => {
          const game = window.crownSession.game;
          game.enemies.find((enemy) => enemy.expeditionTwin).hp = 0;
          game.step(1 / 30);
        });
        await page.locator('#app[data-status="won"]').waitFor();
        await counter.waitFor({ state: 'hidden' });
        assert.equal(
          await text(page, '#voyage-result-note'),
          words.lesDeuxGardiensSontVaincusUnNouveauTableau,
        );
        await press('#voyage-continue');
        await page.locator('.exp-gift').first().waitFor();
        const advanced = await stored(page);
        assert.equal(advanced.best, X.battlesWon(state) + 1);
        assert.equal(advanced.current.tableau, state.tableau + 1);
        assert.equal(advanced.current.step, 0);
        assert.equal(advanced.current.pending.kind, 'gift');
        assert.deepEqual(errors, []);
        checks.push(`Double Couronne ${size.width} ${language}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await sourceServer.close();
  }

  // A voyage begun before the expedition took its place: the door says so, and it is finished
  // first; once it is over, its last screen leads to the expedition.
  for (const [won, status] of [
    [2, 'travelling'],
    [5, 'arrived'],
  ]) {
    const voyagePlan = planVoyage(SEED);
    const bag = voyagePlan.stages.slice(0, Math.min(won, 4)).map((stage) => stage.offer[0]);
    const voyageLog = JSON.stringify({
      version: 1,
      best: won,
      current: { version: CURRENT_VOYAGE_VERSION, seed: SEED, won, bag, status },
    });
    const { page, errors } = await open(PHONE, {
      [KEYS.VOYAGE_STORAGE_KEY]: voyageLog,
    });
    const travelling = status === 'travelling';
    assert.equal(
      await text(page, '#home-voyage span'),
      travelling ? HOME.reprendreLeVoyage : HOME.laGrandeExpedition,
    );
    await enter(page);
    if (travelling) {
      await page.locator('.voyage-page[data-view="map"] #voyage-go').waitFor();
      assert.equal(
        await page.locator('#voyage-other-open, #voyage-code').count(),
        0,
        'no new voyage',
      );
    } else await page.locator('.expedition-page .exp-card').waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  }
  checks.push('voyage');

  // Serpents Vitaminés replaces the quiet path's challenge at the third battle of the Valley.
  const atVitamins = atThirdBattle();
  for (const [size, language, words] of [
    [PHONE, 'fr', FR],
    [WIDE_PHONE, 'en', EN],
    [COMPUTER, 'fr', FR],
  ]) {
    const touch = size !== COMPUTER;
    const prefix = `${folder}/${size.width}x${size.height}-vitamines-${language}`;
    const { page, errors } = await open(
      size,
      { [KEYS.EXPEDITION_STORAGE_KEY]: log(atVitamins) },
      language,
      touch,
    );
    const press = (selector) =>
      touch ? page.locator(selector).tap() : page.locator(selector).click();
    const tip = words.lesSerpentsAvancentPlusViteEtOntPlusDeVie;
    try {
      await enter(page);
      await page.locator('#exp-vitamins-tip').waitFor();
      assert.equal(await page.locator('.exp-card').count(), 2);
      assert.equal(await text(page, '#exp-defi-calm'), words.serpentsVitamines);
      assert.equal(await text(page, '#exp-vitamins-tip'), tip);
      assert.equal(await page.locator('[data-path="brave"] #exp-vitamins-tip').count(), 0);
      const calm = '.exp-card[data-path="calm"] .exp-go';
      assert.match(await page.locator(calm).getAttribute('aria-describedby'), /exp-vitamins-tip/);
      await fits(page, `Serpents Vitaminés ${size.width}`);
      await page.screenshot({ path: `${prefix}-carte.png` });
      await press(calm);
      await page.locator('#game[aria-busy="false"] canvas').waitFor();
      assert.equal(await text(page, '#voyage-mark-defi'), words.serpentsVitamines);
      assert.equal(await page.locator('#voyage-mark-defi').getAttribute('lang'), null);
      await page.waitForFunction(
        (copy) => document.querySelector('#battle-announcement').textContent.includes(copy),
        tip,
      );
      await page.locator('#battle-announcement').waitFor();
      for (const control of ['#start', '#wave-threats']) {
        const box = await page.locator(control).boundingBox();
        assert.ok(box && box.height >= 48 && box.y >= 0 && box.y + box.height <= size.height + 1);
      }
      await page.screenshot({ path: `${prefix}-plateau.png` });
      await press('#wave-threats');
      await page.locator('#threat-route-note').waitFor();
      assert.equal(await text(page, '#threat-route-note'), tip);
      await page.screenshot({ path: `${prefix}-dangers.png` });
      await press('#threat-close');
      await press('#start');
      await page.locator('#app[data-status="fighting"]').waitFor();
      assert.equal(await text(page, '#voyage-mark-defi'), words.serpentsVitamines);
      assert.deepEqual(errors, []);
      checks.push(`vitamines ${size.width} ${language}`);
    } finally {
      await page.close();
    }
  }

  // A saved v6 expedition keeps the Rafales on its quiet path after updating the game.
  {
    const previous = X.readExpeditionState({ ...atVitamins, version: 6 });
    assert.ok(previous);
    const battle = X.nextBattle(X.expeditionPlanOf(previous), previous, 'calm');
    assert.equal(battle.run.caprice, 'course-petit');
    const formerName = capriceById(battle.run.caprice).name;
    const { page, errors } = await open(PHONE, { [KEYS.EXPEDITION_STORAGE_KEY]: log(previous) });
    try {
      await enter(page);
      await page.locator('#exp-defi-calm').waitFor();
      assert.equal(await text(page, '#exp-defi-calm'), formerName);
      assert.equal(await page.locator('#exp-vitamins-tip').count(), 0);
      assert.deepEqual(errors, []);
      checks.push('vitamines reprise v6');
    } finally {
      await page.close();
    }
  }

  // Under way, « Une autre expédition » asks first; in English, the door has its words.
  {
    const { state } = atRoulotte();
    const { page, errors } = await open(
      COMPUTER,
      {
        [KEYS.EXPEDITION_STORAGE_KEY]: log(
          X.leaveRoulotte(X.chooseHalt(plan, state, 0)) ?? X.chooseHalt(plan, state, 0),
        ),
      },
      'en',
    );
    assert.equal(await text(page, '#home-voyage span'), HOME_EN.reprendreLExpedition);
    await enter(page);
    await page.click('#expedition-other');
    await page.locator('#expedition-replace').waitFor();
    assert.equal(await text(page, '#expedition-replace h2'), EN.changerDExpedition);
    await page.click('#expedition-keep');
    assert.equal(await page.locator('#expedition-replace').isVisible(), false);
    assert.deepEqual(errors, []);
    await page.close();
    checks.push('en');
  }
  console.log(JSON.stringify({ expedition: checks, screenshots: folder }));
} finally {
  // A browser that will not close gets ten seconds; once it has closed, the wait is
  // called off so that it does not hold the process.
  const grace = new AbortController();
  await Promise.race([
    browser?.close(),
    setTimeout(10_000, null, { signal: grace.signal }).catch(() => {}),
  ]);
  grace.abort();
  server.stop();
}
