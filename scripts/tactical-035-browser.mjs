import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { COMPUTER, PHONE, WIDE_PHONE } from './lib/recipe.mjs';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../src/render/boardResolution.ts';
const fixture = '.tactical-035-test.html',
  folder = 'artifacts/tactical-035',
  checks = [],
  errors = [];
await mkdir(folder, { recursive: true });
await writeFile(
  fixture,
  (await readFile('index.html', 'utf8')).replace(
    'src="/src/main.ts"',
    'src="/tests/tactical-035-harness.ts"',
  ),
);
const server = await createServer({
  // Other browser recipes create temporary HTML pages in this workspace.
  server: { host: '127.0.0.1', port: 4407, strictPort: true, hmr: false },
});
await server.listen();
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
  for (const [viewport, locale, choose, autonomy] of [
    [PHONE, 'fr-CH', /Vague 1 · Centre · Choisis un allié\./, /alliés se battent seuls/i],
    [WIDE_PHONE, 'en-US', /Wave 1 · Middle · Choose an ally\./, /allies fight on their own/i],
    [COMPUTER, 'fr-CH', /Vague 1 · Centre · Choisis un allié\./, /alliés se battent seuls/i],
  ]) {
    const page = await browser.newPage({ viewport, locale, hasTouch: viewport !== COMPUTER });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('http://127.0.0.1:4407/');
    await page.locator('#home-primary').click();
    const canvas = page.locator('#game canvas');
    await page.locator('#game[aria-busy="false"] canvas').waitFor();
    const announcement = page.locator('#battle-announcement');
    await announcement.filter({ hasText: choose }).waitFor({ timeout: 4500 });
    if (viewport === PHONE) {
      await page.locator('[data-dock-kind="archer"]').click();
      await announcement.filter({ hasText: /Touche.*droite/i }).waitFor();
      const { x, y, width, height } = await canvas.boundingBox();
      await page.touchscreen.tap(
        x + (950 / BOARD_WIDTH) * width,
        y + (468 / BOARD_HEIGHT) * height,
      );
      await announcement.filter({ hasText: 'Archer rejoint le camp !' }).waitFor();
      await announcement.filter({ hasText: autonomy }).waitFor();
    }
    // Launch directly from a fresh camp on the other two screens.
    await page.locator('#start').click();
    await page.waitForFunction(() => document.querySelector('#wave').textContent === '1');
    await announcement.filter({ hasText: autonomy }).waitFor();
    await page.close();
  }
  for (const [width, height] of [
    [1280, 800],
    [812, 375],
    [568, 320],
  ]) {
    const page = await browser.newPage({
      locale: 'fr-CH',
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: 'reduce',
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(
      `http://127.0.0.1:4407/${fixture}?case=first-win${width === 568 ? '&safe=1' : ''}`,
    );
    await page.waitForFunction(
      () =>
        window.tacticalNoticeBound &&
        window.resultFixture?.phaser.scene.getScene('Battle').initialized,
    );
    const earnedStarsAccessible =
      (await page.getByRole('img', { name: '3 étoiles gagnées sur 3', exact: true }).count()) === 1;
    await page.screenshot({ path: `${folder}/stars-${width}.png` });
    await page.goto(
      `http://127.0.0.1:4407/${fixture}?case=preparing${width === 568 ? '&safe=1' : ''}`,
    );
    await page.waitForFunction(
      () =>
        window.tacticalNoticeBound &&
        window.resultFixture?.phaser.scene.getScene('Battle').initialized,
    );
    await page.locator('#dock-allies [data-dock-kind="archer"]').click();
    await page.waitForTimeout(100);
    const placementHintOnBoard =
      (await page.locator('#battle-announcement').isVisible()) &&
      /Touche.*droite.*derrière/i.test(await page.locator('#battle-announcement').textContent());
    const box = await page.locator('#battle-announcement').boundingBox(),
      board = await page.locator('#game').boundingBox();
    const hintFits =
      !!box &&
      box.x >= board.x - 1 &&
      box.x + box.width <= board.x + board.width + 1 &&
      box.y + box.height <= board.y + board.height + 1;
    assert.equal(
      await page.locator('#battle-announcement').evaluate((e) => getComputedStyle(e).pointerEvents),
      'none',
    );
    await page.screenshot({ path: `${folder}/placement-${width}.png` });
    await page.evaluate(() => {
      const scene = window.resultFixture.phaser.scene.getScene('Battle');
      scene.presentation.notice = {
        kind: 'egg',
        title: 'CRAC ! Les œufs ont éclos',
        subtitle: 'Des serpents arrivent',
        remaining: 1,
        duration: 1.8,
        priority: 0,
      };
    });
    await page.waitForFunction(
      () =>
        document.querySelector('#battle-announcement').textContent === 'CRAC ! Les œufs ont éclos',
    );
    const eggDuringPlacement = await page.locator('#battle-announcement').isVisible();
    if (width === WIDE_PHONE.width) {
      const canvas = await page.locator('#game canvas').boundingBox();
      await page.touchscreen.tap(
        canvas.x + (240 / BOARD_WIDTH) * canvas.width,
        canvas.y + (558 / BOARD_HEIGHT) * canvas.height,
      );
      await page.waitForFunction(() => {
        const message = document.querySelector('#battle-announcement').textContent;
        return message.includes('CRAC !') && message.includes('Pose ton allié à droite.');
      });
      await page.evaluate(() => window.resultFixture.session.selectUnit('archer'));
    }
    await page.evaluate(
      () => (window.resultFixture.phaser.scene.getScene('Battle').presentation.notice = null),
    );
    await page.waitForFunction(() =>
      /Touche.*droite.*derrière/.test(document.querySelector('#battle-announcement').textContent),
    );
    const placementRestoredAfterEgg = await page.locator('#battle-announcement').isVisible();

    await page.keyboard.press('Escape');
    await page.evaluate(() => {
      const f = window.resultFixture,
        g = f.session.game;
      g.wave = 1;
      g.feastUsed = true;
      g.units = g.units.filter((u) => u.kind === 'hero');
      Object.assign(g.units[0], { x: 800, y: 324, homeX: 800, homeY: 324 });
      f.refresh();
    });
    const honeyDoesNotHideAdvice = /À renforcer/.test(await page.locator('#dock-mode').innerText());
    checks.push({
      width,
      height,
      earnedStarsAccessible,
      placementHintOnBoard,
      hintFits,
      eggDuringPlacement,
      placementRestoredAfterEgg,
      boardBounds: board,
      honeyDoesNotHideAdvice,
    });
    await page.close();
  }
  assert.deepEqual(errors, []);
  await writeFile(
    `${folder}/report.json`,
    JSON.stringify(
      { checks, errors, method: 'Controlled UI states, no real child/physical Android claim' },
      null,
      2,
    ) + '\n',
  );
  console.log(JSON.stringify({ checks, errors }));
  assert.ok(
    checks.every(
      (c) =>
        c.earnedStarsAccessible &&
        c.placementHintOnBoard &&
        c.hintFits &&
        c.honeyDoesNotHideAdvice &&
        c.eggDuringPlacement &&
        c.placementRestoredAfterEgg,
    ),
    'Every new outcome and placement requirement must pass',
  );
} finally {
  await browser.close();
  await server.close();
  await unlink(fixture).catch(() => {});
}
