// The pictures of the Google Play listing, in French and in English: phone, tablet, banner and
// the 512×512 icon. Every battle is a camp reached by the rules (`lib/played-camps.mjs`), then
// played through the public interface of the built game. No generator, no cost.
//
// Usage, from the root of the repository, after `npm run build`: npm run store:captures
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { imageMetadata } from '../deploy/imageMetadata.ts';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../src/render/boardResolution.ts';
import { classicCamp, floodedExpedition } from './lib/played-camps.mjs';
import {
  APPLES_STORAGE_KEY,
  CAMP_STORAGE_KEY,
  EXPEDITION_STORAGE_KEY,
  LANGUAGE_KEY,
  PHONE as PHONE_SCREEN,
  launchChromium,
  startPreview,
} from './lib/recipe.mjs';

const folder = 'docs/publication';
const ICON = 'resources/android-icon/icon-512.png';
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const listings = JSON.parse(await readFile(`${folder}/fiches.json`, 'utf8'));
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
// Read before the first picture is written: the pictures themselves are not a dirty source.
const sourceTreeDirtyAtCapture = git('status', '--porcelain').length > 0;

// The landscape phone every change is checked on, at the width of the picture. Google promotes
// 16:9 pictures: the height left above the screen holds one line of `fiches.json`.
const PICTURE = { width: 1920, height: 1080 };
const PHONE = { viewport: PHONE_SCREEN, deviceScaleFactor: PICTURE.width / PHONE_SCREEN.width };
// The Console refuses a tablet picture that is not 16:9.
const TABLET = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 };
const BANNER = { viewport: { width: 1024, height: 500 }, deviceScaleFactor: 1 };
const OUT_OF_SEASON = new Date(2027, 5, 15, 12);

const battle = classicCamp(8);
const king = classicCamp(12, { firstSeed: 20261132 });
/** Where this start shows the apple of wave 12; a miss stops the script. */
const kingApple = { x: 183, y: 95 };
const shopping = classicCamp(8, { keepCoins: true });
const expedition = floodedExpedition();
/** Allies the marsh receives, on the two bridges the flood leaves open. */
const MARSH_ALLIES = [
  { kind: 'archer', x: 900, y: 310 },
  { kind: 'shield', x: 760, y: 310 },
  { kind: 'archer', x: 900, y: 475 },
];

const assets = [];
const errors = [];
const { url, stop } = await startPreview({ port: 4354 });
let browser;

async function open(language, screen, stored = {}) {
  const context = await browser.newContext({
    ...screen,
    locale: language === 'fr' ? 'fr-CH' : 'en-GB',
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  // The listing stays all year: no Christmas hats, whatever the day of the capture.
  await page.clock.setFixedTime(OUT_OF_SEASON);
  await page.addInitScript(
    (entries) => entries.forEach(([key, value]) => localStorage.setItem(key, value)),
    Object.entries({ [LANGUAGE_KEY]: language, ...stored }),
  );
  await page.goto(url);
  await page.locator('#home-screen[data-page]').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const boardReady = (page) =>
  page.waitForFunction(
    () => document.querySelector('#game')?.getAttribute('aria-busy') === 'false',
  );
async function openCamp(language, screen, { camp }) {
  const page = await open(language, screen, { [CAMP_STORAGE_KEY]: camp });
  await page.locator('#home-classic').click();
  await page.locator('#home-continue').click();
  await boardReady(page);
  return page;
}
async function openExpedition(language, screen) {
  const page = await open(language, screen, { [EXPEDITION_STORAGE_KEY]: expedition.log });
  await page.locator('#home-voyage').click();
  await page.locator('.exp-card').first().waitFor();
  return page;
}
async function tapBoard(page, { x, y }) {
  const box = await page.locator('#game canvas').boundingBox();
  await page.touchscreen.tap(
    box.x + (box.width * x) / BOARD_WIDTH,
    box.y + (box.height * y) / BOARD_HEIGHT,
  );
}
async function recruit(page, { kind, x, y }) {
  const gold = Number(await page.locator('#gold').innerText());
  await page.locator(`#dock-allies [data-dock-kind="${kind}"]`).click();
  await delay(400);
  await tapBoard(page, { x, y });
  await page.waitForFunction(
    (before) => Number(document.querySelector('#gold').textContent) < before,
    gold,
  );
}
async function fight(page, wait) {
  await page.locator('#start').click();
  await delay(wait);
  assert.equal(await page.locator('#app').getAttribute('data-status'), 'fighting');
}

/**
 * Waits for the king to leave his den, then for him to reach the middle of the board. The apple
 * of the wave is picked up as a player does: the listing keeps the hidden battle a surprise.
 */
async function fightKing(page) {
  await page.locator('#start').click();
  await page.locator('#boss-status:not([hidden])').waitFor({ state: 'attached', timeout: 90000 });
  await tapBoard(page, kingApple);
  await page.waitForFunction((key) => localStorage.getItem(key), APPLES_STORAGE_KEY);
  await delay(7000);
  assert.equal(await page.locator('#app').getAttribute('data-status'), 'fighting');
}

async function keep(buffer, file, kind, context, language) {
  const info = imageMetadata(buffer);
  assert.ok(info);
  await writeFile(`${folder}/${file}`, buffer);
  assets.push({
    file,
    kind,
    context,
    ...(language ? { language } : {}),
    ...info,
    bytes: buffer.length,
    sha256: sha(buffer),
  });
  console.log(`${file} ${info.width}×${info.height}`);
}
const jpeg = (page) => page.screenshot({ type: 'jpeg', quality: 92 });
const dataUrl = async (path, type) =>
  `data:${type};base64,${(await readFile(path)).toString('base64')}`;

const fontFace = async () =>
  `@font-face{font-family:Fredoka;src:url(${await dataUrl('src/assets/fonts/fredoka-latin.woff2', 'font/woff2')}) format('woff2');font-weight:300 700}`;

/** A phone screen, whole and untouched, under its line. */
async function captioned(screen, caption) {
  const page = await browser.newPage({ viewport: PICTURE, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><style>${await fontFace()}
html,body{margin:0}
body{width:1920px;height:1080px;display:flex;flex-direction:column;background:#214c3b;overflow:hidden}
h1{flex:1;margin:0;display:grid;place-items:center;color:#fff8df;font:700 92px/1 Fredoka,sans-serif;
text-shadow:0 5px 0 #0c2823}
img{display:block;width:1920px}
</style><h1></h1><img alt="">`);
  await page.evaluate(
    async ([source, words]) => {
      document.querySelector('h1').textContent = words;
      document.querySelector('img').src = source;
      await document.querySelector('img').decode();
      await document.fonts.load('700 92px Fredoka', words);
    },
    [`data:image/png;base64,${screen.toString('base64')}`, caption],
  );
  const title = await page.locator('h1').evaluate((e) => e.scrollWidth <= e.clientWidth);
  assert.ok(title, `Too long for one line: ${caption}`);
  const buffer = await jpeg(page);
  await page.close();
  return buffer;
}

/** The banner: the battle of the first picture, under the icon and the name of the listing. */
async function banner(picture, title) {
  const page = await browser.newPage(BANNER);
  await page.setContent(`<!doctype html><style>${await fontFace()}
html,body{margin:0}
body{width:1024px;height:500px;position:relative;background:#173e37;overflow:hidden;font-family:Fredoka,sans-serif}
.battle{position:absolute;right:-8px;top:-8px;height:112%}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,#173e37 16%,#173e37e6 32%,#173e3700 44%)}
.name{position:absolute;left:56px;top:0;bottom:0;width:360px;display:flex;flex-direction:column;
justify-content:center;gap:20px}
img.icon{width:176px;height:176px;border-radius:38px;box-shadow:0 6px 0 #0c2823}
h1{margin:0;color:#fff8df;font-size:54px;line-height:1;font-weight:700;text-shadow:0 3px 0 #0c2823}
</style><img class="battle" alt=""><div class="shade"></div>
<div class="name"><img class="icon" alt=""><h1></h1></div>`);
  await page.evaluate(
    async ([battleUrl, iconUrl, name]) => {
      document.querySelector('.battle').src = battleUrl;
      document.querySelector('.icon').src = iconUrl;
      document.querySelector('h1').textContent = name;
      await Promise.all([...document.images].map((image) => image.decode()));
      await document.fonts.load('700 54px Fredoka');
    },
    [
      `data:image/png;base64,${picture.toString('base64')}`,
      await dataUrl(ICON, 'image/png'),
      title,
    ],
  );
  const buffer = await jpeg(page);
  await page.close();
  return buffer;
}

try {
  browser = await launchChromium();
  await rm(`${folder}/assets`, { recursive: true, force: true });
  for (const language of ['fr', 'en']) {
    for (const kind of ['phone', 'tablet'])
      await mkdir(`${folder}/assets/${language}/${kind}`, { recursive: true });
    const copy = listings[language];
    const save = async (page, kind, name, context, caption) => {
      const picture = caption
        ? await captioned(await page.screenshot({ type: 'png' }), caption)
        : await jpeg(page);
      await keep(picture, `assets/${language}/${kind}/${name}.jpg`, kind, context, language);
      await page.context().close();
    };

    let page = await openCamp(language, PHONE, battle);
    await fight(page, 9000);
    await save(page, 'phone', '01-bataille', 'combat', copy.captions.battle);

    page = await openCamp(language, PHONE, king);
    await fightKing(page);
    await save(page, 'phone', '02-king-snake', 'combat', copy.captions.king);

    page = await openCamp(language, PHONE, shopping);
    await page.locator('#dock-catalogue').click();
    await delay(600);
    await save(page, 'phone', '03-allies', 'preparation', copy.captions.allies);

    page = await openExpedition(language, PHONE);
    await save(page, 'phone', '04-expedition', 'expedition', copy.captions.expedition);

    page = await openExpedition(language, PHONE);
    await page.locator('.exp-go').first().click();
    await boardReady(page);
    for (const ally of MARSH_ALLIES) await recruit(page, ally);
    await fight(page, 9000);
    await save(page, 'phone', '05-ponts-mouilles', 'combat', copy.captions.flood);

    page = await open(language, PHONE);
    await save(page, 'phone', '06-accueil', 'home', copy.captions.home);

    page = await openCamp(language, TABLET, shopping);
    await save(page, 'tablet', '01-preparation', 'preparation');

    page = await openCamp(language, TABLET, king);
    await fightKing(page);
    await save(page, 'tablet', '02-king-snake', 'combat');

    // Taken at twice the size, on the tablet: the banner shrinks it.
    page = await openCamp(language, TABLET, battle);
    await fight(page, 15500);
    const board = await page.locator('#game canvas').screenshot({ type: 'png' });
    await page.context().close();
    await keep(
      await banner(board, copy.title),
      `assets/${language}/feature-1024x500.jpg`,
      'feature',
      'combat',
      language,
    );
  }
  await copyFile(ICON, `${folder}/assets/icon-512.png`);
  await keep(await readFile(ICON), 'assets/icon-512.png', 'icon', 'icon');
  assert.deepEqual(errors, []);
  const manifest = {
    schemaVersion: 1,
    appVersion: pkg.version,
    sourceCommit: git('rev-parse', 'HEAD'),
    buildHtmlSha256: sha(await readFile('dist/index.html')),
    captureScriptSha256: sha(await readFile('scripts/play-captures.mjs')),
    sourceTreeDirtyAtCapture,
    createdAt: new Date().toISOString(),
    method: 'production-browser-public-UI',
    physicalAndroid: false,
    notes:
      'Camps reached by the real engine from the seeds below, then normal recruitment/start controls; no private combat/result mutations. Timing depends on rendering: hashes attest this capture set, not deterministic pixels. Phone viewport 780×360 shown whole under one line of fiches.json; tablet 1280×720, DPR 2. Banner: battle of the game under the icon and the listing title. Actual APK review still required.',
    seeds: {
      battle: battle.seed,
      king: king.seed,
      shopping: shopping.seed,
      expedition: expedition.seed,
    },
    assets,
    errors,
  };
  await writeFile(`${folder}/captures.json`, JSON.stringify(manifest, null, 2) + '\n');
} finally {
  await browser?.close();
  stop();
}
