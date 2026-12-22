import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { COMPUTER, PHONE, WIDE_PHONE, launchChromium, startPreview } from './lib/recipe.mjs';
import { DISCOVERY_PAGES, SITE_FEATURES } from '../deploy/discoveryCopy.ts';
import { SUPPORT_URL } from '../deploy/discovery.ts';

const folder = 'artifacts/web-discovery';

async function tabTo(page, target, where, key = 'Tab') {
  await page.keyboard.press(key);
  assert.ok(await target.evaluate((node) => node === document.activeElement), where);
}

async function checkTouchTarget(target, where) {
  const box = await target.boundingBox();
  assert.ok(box && box.height >= 48 && box.width >= 48, where);
}

async function checkGroupHelp(page, step, group, where) {
  assert.equal(await page.locator('details').count(), 1, where);
  const help = step.locator('details');
  const summary = help.locator(':scope > summary');
  const fallback = help.locator('a');
  assert.equal(await summary.count(), 1, where);
  assert.ok((await summary.innerText()).trim(), where);
  await checkTouchTarget(summary, `${where}: help touch target`);
  assert.equal(await fallback.count(), 1, where);
  assert.equal(await fallback.getAttribute('href'), group, where);
  assert.equal(await fallback.getAttribute('target'), null, where);
  assert.equal(await fallback.getAttribute('rel'), 'noreferrer', where);
  assert.equal(await fallback.evaluate((link) => link.classList.contains('play')), false, where);
  assert.equal(await help.evaluate((node) => node.open), false, where);
  assert.equal(await fallback.isVisible(), false, where);
  await tabTo(page, summary, `${where}: help follows the group button`);
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key);
    assert.equal(await help.evaluate((node) => node.open), true, `${where}: ${key} opens help`);
    assert.match(await help.innerText(), /snakeattack-testeurs/, where);
    assert.ok(await fallback.isVisible(), where);
    await checkTouchTarget(fallback, `${where}: fallback touch target`);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      `${where}: open help fits the screen`,
    );
    await tabTo(page, fallback, `${where}: same-tab link is reachable`);
    await tabTo(page, summary, `${where}: return to help`, 'Shift+Tab');
    await page.keyboard.press(key);
    assert.equal(await help.evaluate((node) => node.open), false, `${where}: ${key} closes help`);
    assert.equal(await fallback.isVisible(), false, where);
  }
  // The next Tab must now skip the hidden fallback and reach the Play invitation.
}

async function checkAndroidSteps(page, where) {
  const intro = page.locator('.intro a.play');
  assert.equal(await intro.getAttribute('href'), '#etapes', where);
  // Start at the skip link's destination. Only activate the local anchor.
  await tabTo(page, intro, where);
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#etapes', where);
  assert.ok(
    await page.locator('#etapes').evaluate((node) => {
      const { top } = node.getBoundingClientRect();
      return node === document.activeElement && top >= -1 && top < innerHeight;
    }),
    `${where}: the eligibility instructions are in focus and on screen`,
  );
  const sections = page.locator('main .story:has(a.play)');
  assert.equal(await sections.count(), 2, where);
  const { group, optIn } = SITE_FEATURES.androidTest;
  for (const [index, url] of [group, optIn].entries()) {
    const step = sections.nth(index);
    assert.ok((await step.locator('h2').innerText()).startsWith(`${index + 1}. `), where);
    const link = step.locator('a.play');
    assert.equal(await link.getAttribute('href'), url, where);
    await tabTo(page, link, `${where}: ${url}`);
    if (index === 0) await checkGroupHelp(page, step, group, where);
  }
}

await mkdir(folder, { recursive: true });
const server = await startPreview({ port: 4188 });
const origin = server.url;
let browser;
try {
  browser = await launchChromium();
  const errors = [],
    outside = [],
    failed = [],
    results = [];
  for (const viewport of [
    COMPUTER,
    PHONE,
    WIDE_PHONE,
    { width: 375, height: 812 },
    // The two tightest phones: a small one upright, a small one on its side.
    { width: 360, height: 640 },
    { width: 667, height: 375 },
  ]) {
    const context = await browser.newContext({
      viewport,
      javaScriptEnabled: false,
      hasTouch: viewport.width < 1000,
    });
    await context.route(/^https:\/\/(?:groups|play)\.google\.com\//, (route) => route.abort());
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('request', (r) => {
      if (new URL(r.url()).origin !== origin) outside.push(r.url());
    });
    page.on('response', (r) => {
      if (r.status() >= 400) failed.push({ url: r.url(), status: r.status() });
    });
    for (const item of DISCOVERY_PAGES) {
      const response = await page.goto(origin + item.path, { waitUntil: 'networkidle' });
      assert.equal(response.status(), 200);
      await page.locator('h1').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), item.lang);
      if (item.key === 'guide') {
        const camp = page.locator('main figure img');
        await camp.scrollIntoViewIfNeeded();
        await camp.evaluate((image) => image.decode());
        assert.deepEqual(
          await camp.evaluate((image) => [image.naturalWidth, image.naturalHeight]),
          [Number(await camp.getAttribute('width')), Number(await camp.getAttribute('height'))],
        );
        assert.ok(await camp.getAttribute('alt'));
        await page.evaluate(() => scrollTo(0, 0));
      }
      const support = page.locator('[data-support]');
      // The payment link is on the parents page alone; the other footers lead to its block.
      assert.equal(await support.count(), item.key === 'parents' ? 1 : 0);
      const way = page.locator('.site-footer a', {
        hasText: item.lang === 'fr' ? 'Soutenir le développement' : 'Support development',
      });
      if (item.key === 'parents') assert.equal(await way.count(), 0);
      else
        assert.equal(
          await way.getAttribute('href'),
          item.lang === 'fr' ? '/fr/parents/#soutien' : '/en/parents/#support',
        );
      for (const link of await support.all()) {
        assert.equal(await link.getAttribute('href'), SUPPORT_URL);
        assert.equal(await link.getAttribute('target'), '_blank');
        assert.equal(await link.getAttribute('rel'), 'noopener noreferrer nofollow');
        assert.equal(
          await link.innerText(),
          item.lang === 'fr'
            ? 'Soutenir sur PayPal (nouvel onglet)'
            : 'Support the game on PayPal (new tab)',
        );
      }
      const width = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      assert.ok(
        width.scroll <= width.client + 1,
        `${item.path}: horizontal overflow at ${viewport.width}`,
      );
      // On the Android pages, a shortcut to the Web game cannot stand in for the test.
      const reach = await page.evaluate((isTest) => {
        const box = (n) => n.getBoundingClientRect();
        const shown = (n) => box(n).width > 0 && box(n).height > 0;
        // The hidden fallback is measured separately with the disclosure open.
        const links = [...document.querySelectorAll('a:not(.skip)')].filter(
          (n) => !n.closest('details:not([open])') && shown(n),
        );
        return {
          primary: links.some(
            (n) =>
              n.matches(isTest ? '.intro a.play[href="#etapes"]' : '.play') &&
              box(n).top >= 0 &&
              box(n).bottom <= innerHeight,
          ),
          small: links
            .filter((n) => box(n).height < 48 || box(n).width < 48)
            .map(
              (n) =>
                `${n.textContent.trim()} ${Math.round(box(n).width)}×${Math.round(box(n).height)}`,
            ),
        };
      }, item.key === 'test');
      const where = `${item.path} at ${viewport.width}×${viewport.height}`;
      assert.ok(reach.primary, `${where}: the primary action is on the first screen`);
      assert.deepEqual(reach.small, [], `${where}: every link is at least 48 px each way`);
      for (const img of await page.locator('img').all()) {
        // The compact signup view hides the nonessential illustration.
        if (await img.isVisible()) await img.scrollIntoViewIfNeeded();
        assert.ok(
          await img.evaluate((n) => n.complete && n.naturalWidth > 0),
          `image in ${item.path}`,
        );
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.keyboard.press('Tab');
      // A fresh document starts with a skip link; keyboard users reach content directly.
      await page.locator('.skip').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => location.hash), '#content');
      if (item.key === 'test') await checkAndroidSteps(page, where);
      assert.ok((await context.cookies()).length === 0);
      results.push({ key: item.key, path: item.path, ...viewport });
      if (item.key === 'home' || item.key === 'parents' || item.key === 'test')
        await page.screenshot({
          path: `${folder}/${item.lang}-${item.key}-${viewport.width}.png`,
          fullPage: true,
        });
    }
    // Verify the action with a local interception: no real PayPal request or payment.
    await context.route(SUPPORT_URL, (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><title>Payment destination intercepted</title><p>Local verification only</p>',
      }),
    );
    for (const path of ['/fr/parents/', '/en/parents/']) {
      await page.goto(origin + path, { waitUntil: 'networkidle' });
      let reached = false;
      for (let step = 0; step < 50; step++) {
        await page.keyboard.press('Tab');
        reached = await page
          .locator('.support-note [data-support]')
          .evaluate((link) => document.activeElement === link);
        if (reached) break;
      }
      assert.ok(reached, `${path}: support is naturally reachable with the keyboard`);
      const popupPromise = context.waitForEvent('page');
      await page.keyboard.press('Enter');
      const popup = await popupPromise;
      await popup.waitForLoadState('domcontentloaded');
      assert.equal(popup.url(), SUPPORT_URL);
      assert.equal(await popup.title(), 'Payment destination intercepted');
      assert.equal(await popup.evaluate(() => window.opener === null), true);
      await popup.close();
    }
    await page.goto(origin + '/confidentialite/', { waitUntil: 'networkidle' });
    // The parents page sends here: the links of its header are as tall as the others.
    for (const link of await page.locator('header nav a').all())
      assert.ok(
        (await link.boundingBox()).height >= 48,
        `policy header link « ${await link.innerText()} » is at least 48 px high`,
      );
    for (const heading of [
      'Soutien facultatif sur le site Web',
      'Optional support on the website',
    ]) {
      await page.getByRole('heading', { name: heading, exact: true }).scrollIntoViewIfNeeded();
      assert.ok(await page.getByRole('heading', { name: heading, exact: true }).isVisible());
    }
    assert.ok((await context.cookies()).length === 0);
    await page.goto(origin + '/fr/personnages/');
    await page.locator('.language').click();
    assert.equal(new URL(page.url()).pathname, '/en/characters/');
    await page.locator('main .play').click();
    assert.equal(new URL(page.url()).pathname, '/');
    const fallback = page.locator('noscript a[href="/en/"]');
    assert.ok(
      await fallback.isVisible(),
      'the game has a working way to the guide without JavaScript',
    );
    await fallback.click();
    assert.equal(new URL(page.url()).pathname, '/en/');
    await context.close();
  }
  // A child touches a portrait, reads its card and comes back to the same portrait. Without
  // JavaScript, on a phone held upright or sideways and on a computer.
  for (const viewport of [{ width: 390, height: 844 }, PHONE, COMPUTER]) {
    const context = await browser.newContext({
      viewport,
      locale: 'fr-CH',
      hasTouch: true,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    const size = `${viewport.width}×${viewport.height}`;
    await page.goto(origin + '/fr/personnages/', { waitUntil: 'networkidle' });
    const snakes = await page.locator('.gallery-snake').boundingBox();
    const allies = await page.locator('.gallery-ally').boundingBox();
    assert.ok(snakes.y + snakes.height <= allies.y, `${size}: snakes, then allies`);
    const tile = page.locator('#serpent-rhinoceros');
    await tile.scrollIntoViewIfNeeded();
    const hit = await tile.boundingBox();
    assert.ok(hit.width >= 48 && hit.height >= 48, `${size}: portrait ${hit.width}×${hit.height}`);
    await tile.tap();
    await page.waitForURL('**/fr/personnages/serpent-rhinoceros/');
    assert.equal(await page.locator('h1').innerText(), 'Serpent rhinocéros');
    const text = await page
      .locator('.scene p')
      .first()
      .evaluate((node) => parseFloat(getComputedStyle(node).fontSize));
    assert.ok(text >= 16, `${size}: scenes readable without zoom (${text} px)`);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      `${size}: no sideways scrolling on the card`,
    );
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      assert.ok(
        await image.evaluate((node) => node.complete && node.naturalWidth > 0),
        `${size}: ${await image.getAttribute('src')} shows`,
      );
    }
    for (const link of await page.locator('.card a').all()) {
      const box = await link.boundingBox();
      assert.ok(box.height >= 48, `${size}: card link ${box.width}×${box.height}`);
    }
    // The way back lands on the portrait the child left.
    await page.locator('.card .back').first().click();
    await page.waitForURL('**/fr/personnages/#serpent-rhinoceros');
    const back = await tile.boundingBox();
    assert.ok(back.y >= 0 && back.y < viewport.height, `${size}: back on the rhino portrait`);
    // The Back button of the browser does the same, both ways.
    await page.goBack();
    assert.equal(new URL(page.url()).pathname, '/fr/personnages/serpent-rhinoceros/');
    // A direct link opens the right card, in the other language too.
    await page.goto(origin + '/en/characters/rhino-snake/');
    assert.equal(await page.locator('h1').innerText(), 'Rhino Snake');
    await page.locator('.language').click();
    assert.equal(new URL(page.url()).pathname, '/fr/personnages/serpent-rhinoceros/');
    // The keyboard opens a card as well.
    await page.goto(origin + '/fr/personnages/');
    await page.locator('#archer').focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/fr/personnages/archer/');
    await context.close();
  }
  // Web discovery must not steal space from the compact game menus.
  for (const viewport of [PHONE, COMPUTER]) {
    const context = await browser.newContext({ viewport, locale: 'fr-CH', hasTouch: true });
    const page = await context.newPage();
    await page.goto(origin);
    await page.locator('#home-screen:not([hidden])').waitFor({ timeout: 30000 });
    // The line of the save left the first screen for « Pour les parents » (decision of the
    // parent, 24 November 2026): nothing of it is drawn here, and it never held a link.
    assert.equal(
      await page.locator('.home-footer').boundingBox(),
      null,
      'the first screen draws no footer',
    );
    assert.equal(await page.locator('.home-footer a').count(), 0, 'no link in the footer');
    // The title stays the name of the game in the player's language.
    assert.equal(await page.title(), 'Snake Attack TD');
    await page.locator('#home-parents').click();
    const footer = await page.locator('.home-footer').boundingBox();
    assert.ok(footer && footer.height <= 20, 'discovery keeps the game footer on one line');
    // One link to the public pages, in the language of the game, as tall as a button and
    // on the row of the family save: the screen gains no row.
    const about = page.locator('.parent-actions .about[href="/fr/"]:visible');
    assert.equal(await about.count(), 1);
    // While the Android test is open, its page has a link in the free cell of the same row
    // (20 November 2026).
    const test = page.locator('.parent-actions .about:visible:not([href="/fr/"])');
    const tested = SITE_FEATURES.androidTest ? 1 : 0;
    assert.equal(await test.count(), tested);
    if (tested) {
      assert.equal(await test.getAttribute('href'), '/fr/tester-android/');
      const box = await test.boundingBox();
      assert.ok(box.height >= 48 && box.width >= 96, `test link ${box.width}×${box.height}`);
      const family = await page.locator('#home-family').boundingBox();
      assert.ok(Math.abs(box.y - family.y) <= 1, 'the test link shares the row of the family save');
    }
    assert.equal(await about.getAttribute('href'), '/fr/');
    assert.equal(await about.innerText(), 'À propos du jeu');
    const hit = await about.boundingBox();
    const family = await page.locator('#home-family').boundingBox();
    assert.ok(hit.width >= 96 && hit.height >= 48, `about link ${hit.width}×${hit.height}`);
    assert.ok(Math.abs(hit.y - family.y) <= 1, 'the about link shares the row of the family save');
    assert.ok(hit.x + hit.width <= viewport.width);
    const overflow = await page
      .locator('#home-parent-options')
      .evaluate((node) => node.scrollHeight - node.clientHeight);
    assert.ok(overflow <= 1, 'discovery adds no row to the compact parents screen');
    await context.close();
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(outside, []);
  assert.deepEqual(failed, []);
  const report = {
    pagesAndSizes: results.length,
    javascriptRequired: false,
    errors,
    outside,
    failed,
    androidTestPagesAndSizes: results.filter(({ key }) => key === 'test').length,
    support: 'active on static pages only; keyboard actions locally intercepted, no payment',
  };
  await writeFile(`${folder}/browser-report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally {
  await browser?.close();
  server.stop();
}
