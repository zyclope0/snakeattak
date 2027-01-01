import { showHomePage } from './browser-entry.mjs';
import { catalogueView, REMOVED_CATALOGUE_CONTROLS, revealControl } from './reveal-controls.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {
  launchChromium,
  CAMP_STORAGE_KEY,
  CAREER_STORAGE_KEY,
  SCREENS,
} from '../scripts/lib/recipe.mjs';
import { Game } from '../src/game.ts';
import { CURRENT_BALANCE_REVISION } from '../src/balanceRevision.ts';
import { encodeCheckpoint } from '../src/checkpoints.ts';
import { CURRENT_ENDLESS_VERSION, ENDLESS_RULES } from '../src/endless.ts';
import { CLASSIC_DONE_KEY } from '../src/storageKeys.ts';
import { laConqueteDesSerpents } from '../src/texts/fr/page.ts';
const url = process.env.GAME_URL;
assert.ok(url);
const folder = process.env.JOURNEY_REPORT_DIR ?? 'artifacts';
await mkdir(folder, { recursive: true });
const browser = await launchChromium();
const errors = [],
  external = [];
async function pageFor(raw, viewport = { width: 1440, height: 1000 }) {
  const c = await browser.newContext({
    locale: 'fr-CH',
    viewport,
    reducedMotion: 'reduce',
  });
  if (raw)
    await c.addInitScript(
      ([raw, key]) => {
        if (!localStorage.getItem(key)) {
          localStorage.setItem(key, raw);
          sessionStorage.setItem('journey-fixture', '1');
        }
      },
      [raw, CAMP_STORAGE_KEY],
    );
  const p = await c.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(url).origin)
      external.push(r.url());
  });
  await p.goto(url);
  await p.locator('#home-screen:not([hidden])').waitFor({ state: 'visible' });
  return { p, c };
}
const camp = (p) => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), CAMP_STORAGE_KEY);
try {
  const { p, c } = await pageFor();
  assert.ok(await p.locator('#home-screen').isVisible(), 'Home menu missing');
  assert.ok(await p.locator('#app').isHidden());
  assert.equal(await p.locator('[data-chapter]').count(), 3);
  await p.screenshot({ path: `${folder}/menu-018-desktop.png`, fullPage: true });
  await showHomePage(p, 'classic');
  await p.locator('#home-new').click();
  await p.locator('canvas').waitFor();
  assert.ok(await p.locator('#app').isVisible());
  await p.locator('#menu-home').click();
  await showHomePage(p, 'home');
  await p.locator('#home-army').click();
  await p.locator('#roster-slot').selectOption('1');
  const chosen = await p
    .locator('[data-roster-kind][aria-pressed="true"]:visible')
    .first()
    .getAttribute('data-roster-kind');
  await p.locator(`[data-roster-kind="${chosen}"]`).click();
  assert.ok(await p.locator('#roster-save').isDisabled());
  // A large screen shows every ally on one page; a smaller one turns to the next.
  if (await p.locator('#roster-page-next').isEnabled())
    await p.locator('#roster-page-next').click();
  const other = await p
    .locator(`[data-roster-kind][aria-pressed="false"]:visible:not([data-roster-kind="${chosen}"])`)
    .first()
    .getAttribute('data-roster-kind');
  await p.locator(`[data-roster-kind="${other}"]`).click();
  await p.locator('#roster-save').click();
  const career = await p.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    CAREER_STORAGE_KEY,
  );
  assert.equal(career.activeRoster, 1);
  assert.equal(new Set(career.rosters[1]).size, 8);
  assert.ok(!career.rosters[1].includes(chosen));
  assert.ok(career.rosters[1].includes(other));
  await p.reload();
  await p.locator('#home-classic').waitFor();
  assert.deepEqual(
    await p.evaluate((key) => JSON.parse(localStorage.getItem(key)).rosters[1], CAREER_STORAGE_KEY),
    career.rosters[1],
  );
  await showHomePage(p, 'classic');
  await p.locator('#home-continue').click();
  assert.equal(await p.locator('#dock-allies [data-dock-kind]:visible').count(), 4);
  assert.equal(await p.locator('#quick-slot').inputValue(), '1');
  await revealControl(p, '[data-kind="ninja"]');
  // One screen: the tab shows every ally it announces, whole, without pages to turn.
  assert.equal(await p.locator(REMOVED_CATALOGUE_CONTROLS).count(), 0);
  const view = await catalogueView(p);
  assert.deepEqual(view.tab, ['shop-ready']);
  // A new great adventure (thirteenth revision): twenty allies, the spinosaurus and the Diplodocus.
  assert.equal(view.ready + view.future, 22);
  assert.equal(view.cards.length, view.ready, 'Every available ally is shown at once');
  assert.equal(await p.locator('#shop .unit-card:visible').count(), view.ready);
  assert.ok(
    view.cards.every((card) => card.state !== 'locked' && card.inBody && card.height >= 48),
    'Available allies whole in the catalogue: ' + JSON.stringify(view.cards),
  );
  const catalogueKinds = await p
    .locator('#shop .unit-card')
    .evaluateAll((cards) => cards.map((c) => c.dataset.kind));
  assert.equal(catalogueKinds.length, 22);
  assert.ok(career.rosters[1].every((kind) => catalogueKinds.includes(kind)));
  assert.equal((await camp(p)).gold, 300);
  assert.equal((await camp(p)).units.length, 3);
  await p.locator('[data-kind="ninja"]').click();
  const box = await p.locator('canvas').boundingBox();
  await p.mouse.click(box.x + (box.width * 900) / 1100, box.y + (box.height * 350) / 620);
  await p.waitForFunction(() => document.getElementById('gold').textContent === '150');
  assert.equal((await camp(p)).units.length, 4);
  await p.locator('#start').click();
  await revealControl(p, '#encourage');
  await p.locator('#encourage').click();
  assert.ok(await p.locator('#encourage').isDisabled());
  await p.locator('#menu-home').click();
  assert.ok(await p.locator('#app').isHidden());
  assert.ok(await p.locator('#home-army').isDisabled());
  await showHomePage(p, 'classic');
  await p.locator('#home-continue').click();
  assert.equal(await p.locator('#wave').innerText(), '1');
  await c.close();
  const g = new Game(17);
  g.wave = 3;
  g.startWave();
  g.remaining = 0;
  g.eggs = [];
  g.enemies = [];
  g.step(1 / 30);
  const raw = encodeCheckpoint(g);
  const seeded = await pageFor(raw);
  assert.ok((await seeded.p.locator('#home-stars').innerText()).includes('3'));
  assert.ok(await seeded.p.locator('[data-chapter="1"]').isEnabled());
  await showHomePage(seeded.p, 'classic');
  await seeded.p.locator('#home-continue').click();
  await seeded.p.locator('[data-reward]').first().click();
  await revealControl(seeded.p, '[data-training="force"]');
  await seeded.p.locator('[data-training="force"]').click();
  assert.equal((await camp(seeded.p)).campaign.training, 'force');
  assert.ok(await seeded.p.locator('[data-training="guard"]').isDisabled());
  await seeded.p.locator('#menu-home').click();
  await showHomePage(seeded.p, 'classic');
  await seeded.p.locator('[data-chapter="1"]').click();
  assert.ok(await seeded.p.locator('#journey-confirm').isVisible());
  await seeded.p.locator('#journey-cancel').click();
  assert.ok(await seeded.p.locator('#home-screen').isVisible());
  await seeded.p.locator('[data-chapter="1"]').click();
  await seeded.p.locator('#journey-replace').click();
  assert.equal((await camp(seeded.p)).gold, JSON.parse(raw).gold);
  assert.equal((await camp(seeded.p)).campaign.training, 'none');
  assert.equal(await seeded.p.locator('[data-reward]').count(), 3);
  await seeded.p.locator('#menu-home').click();
  assert.ok((await seeded.p.locator('#home-stars').innerText()).includes('3'));
  await seeded.p.reload();
  assert.ok(await seeded.p.locator('#home-screen').isVisible());
  assert.ok((await seeded.p.locator('#home-stars').innerText()).includes('3'));
  await seeded.c.close();
  // A wave lost: the honey button tries it again from the camp before it, and starting from
  // the first wave is the other choice, named as such. The endless adventure does the same.
  const weak = new Game(17);
  weak.wave = 9;
  weak.base = 1;
  const weakCamp = encodeCheckpoint(weak);
  const endless = new Game(
    17,
    undefined,
    undefined,
    CURRENT_BALANCE_REVISION,
    undefined,
    ENDLESS_RULES[CURRENT_ENDLESS_VERSION],
  );
  endless.wave = 9;
  endless.base = 1;
  const endlessCamp = encodeCheckpoint(endless);
  for (const [screen, raw] of SCREENS.flatMap((screen) => [
    [screen, weakCamp],
    [screen, endlessCamp],
  ])) {
    const { p, c } = await pageFor(raw, screen);
    const size = `${raw === endlessCamp ? 'sans-fin-' : ''}${screen.width}x${screen.height}`;
    await showHomePage(p, 'classic');
    await p.locator('#home-continue').click();
    const before = await camp(p);
    const lose = async () => {
      await p.locator('#start').click();
      await p.locator('#end-retry').waitFor({ state: 'visible', timeout: 90_000 });
    };
    await lose();
    await p.screenshot({ path: `${folder}/defaite-${size}.png` });
    assert.equal(await p.locator('#end-retry').innerText(), 'Réessayer la vague');
    assert.equal(await p.locator('#end-restart').innerText(), 'Recommencer depuis le début');
    assert.equal(await p.locator('#battle-result .primary:visible').count(), 1, size);
    for (const id of ['end-retry', 'end-restart', 'end-home']) {
      const box = await p.locator(`#${id}`).boundingBox();
      assert.ok(box.height >= 48 && box.y + box.height <= screen.height, `${size}: ${id} in view`);
    }
    await p.locator('#end-retry').click();
    await p.locator('#battle-result').waitFor({ state: 'hidden' });
    assert.equal(await p.locator('#wave').innerText(), '9', `${size}: before the wave lost`);
    assert.deepEqual((await camp(p)).units, before.units, `${size}: the same camp`);
    await lose();
    await p.locator('#end-restart').click();
    await p.locator('#battle-result').waitFor({ state: 'hidden' });
    assert.equal(await p.locator('#wave').innerText(), '0', `${size}: from the beginning`);
    assert.equal(!!(await camp(p)).endless, raw === endlessCamp, `${size}: the same adventure`);
    await c.close();
  }
  // King Snake beaten: closed and opened again, the home does not offer to resume the adventure
  // won, and a new one starts without asking to replace it. Its camp is under way again as soon
  // as it is on the board.
  {
    const strong = new Game(17);
    strong.wave = 11;
    strong.gold = 100_000;
    for (let x = 620; x <= 940; x += 40)
      for (let y = 120; y <= 520; y += 40) strong.recruit(x < 740 ? 'tank' : 'dragon', x, y);
    strong.gold = 100;
    const { p, c } = await pageFor(encodeCheckpoint(strong), SCREENS[0]);
    const mark = () => p.evaluate((key) => localStorage.getItem(key), CLASSIC_DONE_KEY);
    const primary = () => p.locator('#home-primary').innerText();
    assert.equal(await primary(), 'Reprendre');
    await showHomePage(p, 'classic');
    await p.locator('#home-continue').click();
    await p.locator('#start').click();
    assert.equal(await mark(), null, 'a wave under way is not won');
    await p.waitForFunction(() => document.querySelector('#app').dataset.status === 'won', null, {
      timeout: 180_000,
    });
    assert.ok(await mark(), 'the adventure won leaves its mark');
    await p.reload();
    await p.locator('#home-screen:not([hidden])').waitFor({ state: 'visible' });
    assert.equal(await primary(), 'Jouer');
    await showHomePage(p, 'classic');
    assert.ok(await p.locator('#home-continue').isHidden());
    await p.screenshot({ path: `${folder}/aventure-gagnee-rouverte.png` });
    await p.locator('#home-new').click();
    await p.locator('#app').waitFor({ state: 'visible' });
    assert.ok(await p.locator('#journey-confirm').isHidden(), 'nothing left to replace');
    assert.equal(await p.locator('#wave').innerText(), '0');
    await p.evaluate(() => document.getElementById('menu-home').click());
    assert.equal(await primary(), 'Reprendre', 'the new adventure waits');
    await c.close();
  }
  // The family window, on every screen: the export, the import and the way back are in view before
  // any scroll.
  for (const screen of SCREENS) {
    const { p, c } = await pageFor(undefined, screen);
    await p.locator('#home-parents').click();
    await p.locator('#home-family').click();
    await p.locator('#family-dialog').waitFor({ state: 'visible' });
    const size = `${screen.width}x${screen.height}`;
    await p.screenshot({ path: `${folder}/famille-${size}.png` });
    const frame = await p.locator('#family-dialog').boundingBox();
    let above = frame.y;
    for (const id of ['family-export', 'family-choose-file', 'family-close']) {
      const box = await p.locator(`#${id}`).boundingBox();
      assert.ok(box.height >= 48 && box.y >= above, `${size}: ${id} is not covered`);
      above = box.y + box.height;
    }
    assert.ok(above <= frame.y + frame.height, `${size}: the way back is in view`);
    await p.locator('#family-close').click();
    assert.ok(await p.locator('#family-dialog').isHidden());
    await c.close();
  }
  // A mission, then a new classic adventure. Nobody is asked to replace a camp that does not
  // exist; a classic camp set aside under the mission is never replaced without asking. The
  // mission waits in both cases.
  for (const raw of [undefined, weakCamp]) {
    const { p, c } = await pageFor(raw, SCREENS[0]);
    const goHome = () => p.evaluate(() => document.getElementById('menu-home').click());
    const launchRefuge = async () => {
      await showHomePage(p, 'missions');
      await p.locator('[data-mission-card="refuge"]').click();
      await p.locator('#mission-launch').click();
      await p.locator('#app').waitFor({ state: 'visible' });
      assert.equal(await p.locator('#wave-total').innerText(), '3');
    };
    await launchRefuge();
    await goHome();
    await showHomePage(p, 'classic');
    await p.locator('#home-new').click();
    if (raw) {
      assert.ok(await p.locator('#journey-confirm').isVisible(), 'a classic camp is set aside');
      await p.screenshot({ path: `${folder}/remplacer-camp.png` });
      await p.locator('#journey-replace').click();
    }
    await p.locator('#app').waitFor({ state: 'visible' });
    assert.ok(await p.locator('#journey-confirm').isHidden());
    assert.equal(await p.locator('#wave-total').innerText(), '12');
    await goHome();
    await showHomePage(p, 'missions');
    assert.ok(await p.locator('#mission-continue').isVisible(), 'the mission still waits');
    await c.close();
  }
  for (const width of [390, 320, 844]) {
    const { p, c } = await pageFor(undefined, { width, height: width === 844 ? 390 : 844 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await p.evaluate(() => document.fonts.ready);
    // The title of the first screen is the name of the game modelled in clay (homeClearing.css):
    // a picture, with the words kept in the page for whoever cannot see it. The card that
    // used to bound the title has no box any more; the screen bounds it. The picture is shown
    // whole (`contain`), entirely on the screen, wide enough to be read, and it has arrived.
    const title = await p.locator('.home-intro h1').evaluate(async (title) => {
      const box = title.getBoundingClientRect();
      const style = getComputedStyle(title);
      const picture = new Image();
      picture.src = /^url\("(.+)"\)$/.exec(style.backgroundImage)?.[1] ?? '';
      await picture.decode().catch(() => {});
      return {
        words: title.textContent.trim(),
        clipped: box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight,
        fit: style.backgroundSize,
        loaded: picture.naturalWidth > 0,
        // The picture keeps its proportions: `contain` then leaves no letter out of the box.
        stretched:
          Math.abs(box.width / box.height - picture.naturalWidth / picture.naturalHeight) > 0.02,
        readable: box.width >= 120 && box.height >= 48,
        hidden: style.visibility !== 'visible' || Number(style.opacity) < 1,
      };
    });
    assert.deepEqual(
      title,
      {
        words: laConqueteDesSerpents,
        clipped: false,
        fit: 'contain',
        loaded: true,
        stretched: false,
        readable: true,
        hidden: false,
      },
      `Titre de l’accueil tronqué à ${width}px`,
    );
    await showHomePage(p, 'classic');
    const rect = await p.locator('#home-new').boundingBox();
    assert.ok(rect.height >= 44);
    await p.screenshot({ path: `${folder}/menu-018-mobile-${width}.png`, fullPage: true });
    await showHomePage(p, 'classic');
    await p.locator('#home-new').click();
    await p.locator('canvas').waitFor();
    assert.ok(await p.locator('#app').isVisible());
    await c.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  console.log(
    JSON.stringify({
      menu: true,
      teams: true,
      stars: true,
      replay: true,
      confirmation: true,
      encouragement: true,
      training: true,
      viewports: [1440, 390, 320, 844],
      pageErrors: errors,
      externalRequests: external.length,
      portable: url.startsWith('file:'),
    }),
  );
} catch (e) {
  console.error('PageErrors:', errors);
  throw e;
} finally {
  await browser.close();
}
