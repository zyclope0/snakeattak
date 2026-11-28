import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from '@playwright/test';
const fixture = 'interruptions-033-fixture.html';
const version = JSON.parse(await readFile('package.json', 'utf8')).version;
const origin = 'http://127.0.0.1:4355';
let server, browser;
const errors = [],
  checks = [];
async function visibility(page, hidden) {
  await page.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
}
async function paused(page) {
  return page.evaluate(() => window.mobileInterface.session.game.paused);
}
async function frozen(page) {
  const before = await page.evaluate(() => window.mobileInterface.session.game.time);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.mobileInterface.session.game.time), before);
}
async function running(page) {
  const before = await page.evaluate(() => window.mobileInterface.session.game.time);
  await page.waitForFunction((before) => window.mobileInterface.session.game.time > before, before);
}
try {
  await writeFile(
    fixture,
    (await readFile('index.html', 'utf8')).replace(
      'src="/src/main.ts"',
      'src="/tests/interruptions-033-harness.ts"',
    ),
  );
  server = spawn(process.execPath, [
    'node_modules/vite/bin/vite.js',
    '--host',
    '127.0.0.1',
    '--port',
    '4355',
    '--strictPort',
  ]);
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(origin + '/' + fixture)).ok) break;
    } catch {}
    if (i > 100) throw Error('Fixture unavailable');
    await delay(100);
  }
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const early = await browser.newPage({
    locale: 'fr-CH',
    viewport: { width: 780, height: 360 },
    hasTouch: true,
  });
  early.on('pageerror', (e) => errors.push(e.message));
  let blockAsset = true;
  await early.route(
    (url) => url.pathname.endsWith('/strongholds.webp') && !url.searchParams.has('import'),
    (route) => (blockAsset ? route.abort() : route.continue()),
  );
  await early.goto(origin + '/' + fixture + '?early-departure');
  await early.waitForFunction(() => window.mobileInterface?.phaser.loop.frame > 4);
  assert.equal(
    await early.evaluate(() => window.mobileInterface.phaser.scene.isActive('Battle')),
    true,
    'A departure between scene creation and the first Phaser frame must wake the battle',
  );
  assert.equal(
    await early.evaluate(() => window.loadingAtDeparture),
    true,
    'The loading panel covers the board as soon as the battle opens',
  );
  await early.locator('#loading-retry').waitFor();
  assert.equal(await early.locator('#game').getAttribute('aria-busy'), 'true');
  assert.equal(
    await early.locator('#start').evaluate((start) => {
      start.click();
      return window.mobileInterface.session.game.wave;
    }),
    0,
    'Launch must leave the first wave untouched while the board is unavailable',
  );
  assert.equal(await early.locator('#start').isDisabled(), true);
  const renderListeners = await early.evaluate(() => {
    const scene = window.mobileInterface.phaser.scene.getScene('Battle');
    scene.sys.setVisible(false);
    return scene.events.listenerCount('render');
  });
  blockAsset = false;
  await early.locator('#loading-retry').click();
  await early.waitForFunction(() => window.mobileInterface.phaser.textures.exists('strongholds'));
  const loadedAt = await early.evaluate(() => window.mobileInterface.phaser.loop.frame);
  await early.waitForFunction(
    (frame) => window.mobileInterface.phaser.loop.frame > frame + 6,
    loadedAt,
  );
  assert.equal(await early.locator('#game').getAttribute('aria-busy'), 'true');
  assert.equal(
    await early.evaluate(() =>
      window.mobileInterface.phaser.scene.getScene('Battle').events.listenerCount('render'),
    ),
    renderListeners,
    'Skipped renders do not accumulate listeners',
  );
  await early.evaluate(() =>
    window.mobileInterface.phaser.scene.getScene('Battle').sys.setVisible(true),
  );
  await early.locator('#game[aria-busy="false"] canvas').waitFor();
  assert.equal(await early.locator('#loading-overlay').isHidden(), true);
  await early.locator('#start').click();
  assert.equal(await early.evaluate(() => window.mobileInterface.session.game.wave), 1);
  await early.close();
  checks.push('first departure before the Phaser loop, loading failure and retry');
  for (const [width, height, touch] of [
    [812, 375, true],
    [1280, 800, false],
  ]) {
    const page = await browser.newPage({
      locale: 'fr-CH',
      viewport: { width, height },
      hasTouch: touch,
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(origin + '/' + fixture);
    await page.waitForFunction(() => window.mobileInterface?.phaser.scene.isActive('Battle'));
    await page.locator('#start').click();
    await running(page);
    if (touch) {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.locator('#orientation-notice').waitFor({ state: 'visible' });
      await page.waitForFunction(() => window.mobileInterface.session.game.paused);
      assert.equal(await paused(page), true);
      await visibility(page, true);
      await visibility(page, false);
      await page.setViewportSize({ width, height });
      await page.locator('#orientation-notice').waitFor({ state: 'hidden' });
      assert.equal(await paused(page), true, 'Background pause survives returning from portrait');
      await page.locator('#pause-overlay').waitFor({ state: 'visible' });
      await frozen(page);
      await page.locator('#resume-game').click();
      await running(page);
      checks.push('portrait/background/landscape waits for explicit resume');
      // A rotation alone still releases only its temporary pause.
      await page.setViewportSize({ width: 375, height: 812 });
      await page.locator('#orientation-notice').waitFor({ state: 'visible' });
      await page.waitForFunction(() => window.mobileInterface.session.game.paused);
      await page.setViewportSize({ width, height });
      await page.locator('#orientation-notice').waitFor({ state: 'hidden' });
      // CSS can hide the notice before the media-query change callback runs.
      // Observe the real clock first: a pause that stays stuck must still fail.
      await running(page);
      assert.equal(await paused(page), false);
      checks.push('simple rotation releases its own pause');
    }
    // pagehide can arrive before visibilitychange (navigation/BFCache).
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
    );
    assert.equal(await paused(page), true, 'pagehide pauses immediately');
    await frozen(page);
    await page.evaluate(() =>
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
    );
    assert.equal(await paused(page), true, 'pageshow never resumes by itself');
    await page.locator('#resume-game').click();
    await running(page);
    checks.push(`${width}: pagehide/pageshow retained pause`);
    // Visibility while a modal owns a temporary pause must not release it.
    await page.locator('#help').evaluate((b) => b.click());
    await page.locator('#help-dialog').waitFor({ state: 'visible' });
    await visibility(page, true);
    await visibility(page, false);
    await page.locator('#close-help').click();
    await page.locator('#help-dialog').waitFor({ state: 'hidden' });
    assert.equal(await paused(page), true, 'Dialog close retains the interruption');
    await frozen(page);
    await page.locator('#resume-game').click();
    await running(page);
    checks.push(`${width}: dialog/background/close retained pause`);
    // Dialog and portrait acquire/release in the opposite order.
    if (touch) {
      await page.locator('#help').evaluate((b) => b.click());
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForFunction(() => matchMedia('(orientation: portrait)').matches);
      await page.locator('#close-help').evaluate((b) => b.click());
      assert.equal(await paused(page), true);
      await page.setViewportSize({ width, height });
      await page.locator('#orientation-notice').waitFor({ state: 'hidden' });
      await running(page);
      assert.equal(
        await paused(page),
        false,
        'Last temporary owner releases without a stuck pause',
      );
      checks.push('dialog then portrait, closing dialog first leaves no stuck pause');
      // A modal opened while already in portrait releases before the rotation does.
      await page.setViewportSize({ width: 375, height: 812 });
      await page.locator('#orientation-notice').waitFor({ state: 'visible' });
      await page.waitForFunction(() => window.mobileInterface.session.game.paused);
      await page.locator('#help').evaluate((b) => b.click());
      await page.setViewportSize({ width, height });
      await page.locator('#orientation-notice').waitFor({ state: 'hidden' });
      assert.equal(await paused(page), true);
      await page.locator('#close-help').click();
      assert.equal(await paused(page), false);
      await running(page);
      checks.push('portrait then dialog, landscape first retains the dialog pause');
    }
    const adapters = await page.evaluate(async () => {
      const { Session } = await import('/src/session.ts');
      const { bindLifecycle } = await import('/src/ui/lifecycle.ts');
      const { pauseForDialog } = await import('/src/ui/dialogs.ts');
      const session = new Session(33);
      let refreshes = 0;
      const dispose = bindLifecycle(session, () => refreshes++);
      window.dispatchEvent(new PageTransitionEvent('pagehide'));
      const first = session.game.paused;
      session.game.paused = false;
      dispose();
      window.dispatchEvent(new PageTransitionEvent('pagehide'));
      const cleaned = !session.game.paused && refreshes === 1;
      // Reopening before the queued close event arrives must retain the new lease.
      const dialog = document.createElement('dialog');
      document.body.append(dialog);
      const controller = pauseForDialog(dialog, session, () => {});
      controller.open();
      controller.close();
      controller.open();
      await new Promise((r) => setTimeout(r, 40));
      const reopened = session.game.paused && dialog.open;
      controller.close();
      const released = !session.game.paused;
      controller.dispose();
      dialog.remove();
      const detached = pauseForDialog(document.createElement('dialog'), session, () => {});
      let threw = false;
      try {
        detached.open();
      } catch {
        threw = true;
      }
      const failedOpenReleased = !session.game.paused;
      detached.dispose();
      return { first, cleaned, reopened, released, threw, failedOpenReleased };
    });
    assert.deepEqual(adapters, {
      first: true,
      cleaned: true,
      reopened: true,
      released: true,
      threw: true,
      failedOpenReleased: true,
    });
    checks.push(`${width}: cleanup, queued close and failed dialog opening`);
    await page.close();
  }
  const hidden = await browser.newPage({
    locale: 'fr-CH',
    viewport: { width: 812, height: 375 },
    hasTouch: true,
  });
  hidden.on('pageerror', (e) => errors.push(e.message));
  await hidden.addInitScript(() =>
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }),
  );
  await hidden.goto(origin + '/' + fixture);
  await hidden.waitForFunction(() => window.mobileInterface?.phaser.scene.isActive('Battle'));
  assert.equal(await paused(hidden), true, 'A hidden startup is paused');
  await visibility(hidden, false);
  assert.equal(await paused(hidden), true, 'Visible startup waits for explicit resume');
  await hidden.locator('#resume-game').click();
  assert.equal(await paused(hidden), false);
  await hidden.close();
  checks.push('hidden startup remains paused until Resume');
  assert.deepEqual(errors, []);
  await mkdir('artifacts/reports', { recursive: true });
  await writeFile(
    `artifacts/reports/interruptions-${version}.json`,
    JSON.stringify(
      {
        source: 'Chromium cloud; synthetic page lifecycle, not physical Android',
        version,
        checks,
        errors,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(JSON.stringify({ checks, errors }));
} finally {
  await browser?.close();
  server?.kill();
  await rm(fixture, { force: true });
}
