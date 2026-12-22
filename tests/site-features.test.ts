import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ANDROID_TEST,
  PLAY_MIN_ANDROID,
  PLAY_TEST_DAYS,
  PLAY_TESTERS,
  STORY,
  siteFeatures,
} from '../deploy/siteFeatures.ts';
import { DISCOVERY_PAGES, SITE_FEATURES, discoveryPages } from '../deploy/discoveryCopy.ts';
import {
  WEB_HEAD_BUDGET,
  augmentGamePage,
  discoveryPageHtml,
  discoverySitemap,
  webHeadBytes,
} from '../deploy/discovery.ts';
import { SITE_ORIGIN } from '../src/site.ts';

// Decisions of the parent, 20 November 2026: a public Google Group for the Android test, a
// button leading to the instructions from other pages, the child's drawing and his age.
// Each page waits for its values; until then the website does not change.
const assets = {
  css: '/assets/discovery-12345678.css',
  share: '/assets/site-share-12345678.jpg',
  tab: '/assets/site-tab-12345678.png',
  touch: '/assets/site-touch-12345678.png',
  logo: '/assets/site-logo-12345678.png',
  hero: '/assets/site-hero-12345678.webp',
  drawing: '/assets/site-drawing-12345678.jpg',
  firstCamp: '/assets/site-first-camp-12345678.webp',
  portraits: new Proxy({} as Record<string, string>, {
    get: (_, name) => `/assets/site-p-${String(name)}.webp`,
  }),
};
const pictures = { share: assets.share, touch: assets.touch };
const links = {
  group: 'https://groups.google.com/g/example-testers/about',
  optIn: 'https://play.google.com/apps/testing/com.example.game',
};
// Any small picture stands for the drawing: only its size is read.
const png = readFileSync('resources/site/icon-48.png');
const told = { age: 8, drawing: 'dessin.png' };
const open = siteFeatures(links, told, () => png);

test('aujourd’hui, le test Android et l’histoire sont ouverts', () => {
  // The closed test « Alpha » created by the parent on 20 November 2026.
  assert.deepEqual(ANDROID_TEST, {
    group: 'https://groups.google.com/g/snakeattack-testeurs/about',
    optIn: 'https://play.google.com/apps/testing/com.conqueteserpents.famille',
  });
  assert.deepEqual(SITE_FEATURES.androidTest, ANDROID_TEST);
  // The photo of the drawing given on 20 November 2026, cut above the paper, 720 px wide
  // (the width the page shows it at), under the weight of a page picture.
  assert.equal(STORY.age, 8);
  assert.deepEqual(SITE_FEATURES.story, {
    age: 8,
    drawing: 'resources/site/dessin-du-jeu.jpg',
    width: 720,
    height: 722,
  });
  assert.equal(DISCOVERY_PAGES.length, 14);
  for (const page of DISCOVERY_PAGES) {
    const html = discoveryPageHtml(page, assets);
    assert.equal(html.includes('class="test-android"'), page.key !== 'test', page.path);
    assert.equal(html.includes(assets.drawing), page.key === 'story', page.path);
  }
  assert.match(
    augmentGamePage('<head></head><nav class="parent-actions"></nav>', pictures),
    /href="\/fr\/tester-android\/"/,
  );
});

test('les réglages faux sont refusés avant d’arriver sur une page', () => {
  const none = () => null;
  assert.throws(() => siteFeatures({ ...links, group: 'https://example.com/g/x' }, STORY, none));
  assert.throws(() => siteFeatures({ ...links, optIn: 'http://play.google.com/x' }, STORY, none));
  assert.throws(() => siteFeatures({ group: links.group, optIn: '' }, STORY, none));
  assert.throws(() => siteFeatures(ANDROID_TEST, { age: 8.5, drawing: 'x' }, none));
  assert.throws(() => siteFeatures(ANDROID_TEST, { age: 40, drawing: 'x' }, none));
  assert.throws(() => siteFeatures(ANDROID_TEST, told, () => new Uint8Array([1, 2, 3])));
  // An age without its drawing yet: the story waits for the drawing.
  assert.equal(siteFeatures(ANDROID_TEST, told, none).story, null);
  assert.deepEqual(open.story, { age: 8, drawing: 'dessin.png', width: 48, height: 48 });
  assert.deepEqual(open.androidTest, links);
});

test('les autres pages orientent vers le test Android dans la bonne langue', () => {
  const pages = discoveryPages(open);
  assert.equal(pages.length, 14);
  for (const page of pages) {
    const html = discoveryPageHtml(page, assets, null, pages);
    const target = pages.find((p) => p.key === 'test' && p.lang === page.lang)!;
    const header = html.match(/<header\b[\s\S]*?<\/header>/)![0];
    if (page.key === 'test') {
      assert.ok(!html.includes(`href="${target.path}"`), page.path);
      assert.doesNotMatch(header, /class="play\b/, page.path);
      assert.ok(html.indexOf('class="site-nav"') > html.indexOf('</main>'), page.path);
    } else {
      assert.ok(header.includes(`class="test-android" href="${target.path}"`), page.path);
    }
    const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)![0];
    assert.ok(!nav.includes(target.path), page.path);
    assert.doesNotMatch(html, /<form|<iframe/);
  }
  const sitemap = discoverySitemap(pages);
  for (const path of ['/fr/tester-android/', '/en/test-android/', '/fr/histoire/', '/en/story/'])
    assert.ok(sitemap.includes(`<loc>${SITE_ORIGIN}${path}</loc>`), path);
  // The parents screen of the game page links there too, within its budget.
  const game = augmentGamePage('<head></head><nav class="parent-actions"></nav>', pictures, pages);
  assert.ok(
    game.includes('href="/fr/tester-android/"') && game.includes('href="/en/test-android/"'),
  );
  assert.ok(webHeadBytes(pictures, pages) <= WEB_HEAD_BUDGET);
});

test('les étapes indiquent les conditions du test, puis le groupe et l’inscription Play', () => {
  const pages = discoveryPages(open);
  for (const lang of ['fr', 'en'] as const) {
    const page = pages.find((p) => p.key === 'test' && p.lang === lang)!;
    const html = discoveryPageHtml(page, assets, null, pages);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)![0];
    const actions = [...main.matchAll(/<a\b[^>]*class="play"[^>]*>[\s\S]*?<\/a>/g)].map(
      ([action]) => action,
    );
    assert.deepEqual(
      actions.map((action) => action.match(/href="([^"]+)"/)?.[1]),
      ['#etapes', links.group, links.optIn],
      page.path,
    );
    const [intro, group, optIn] = actions;
    assert.ok(intro.includes(lang === 'fr' ? 'Voir les 2 étapes' : 'See both steps'));
    assert.match(group, /target="_blank"/);
    assert.match(group, /rel="noopener noreferrer"/);
    assert.match(group, lang === 'fr' ? /nouvel onglet/i : /new tab/i);
    assert.doesNotMatch(optIn, /\btarget=/);
    assert.doesNotMatch(html, /play\.google\.com\/store\//);
    const steps = main.split('id="etapes"')[1];
    assert.ok(steps?.includes(group) && steps.includes(optIn), page.path);
    const beforeGroup = steps.slice(0, steps.indexOf(group));
    const countries = lang === 'fr' ? ['Suisse', 'Belgique'] : ['Switzerland', 'Belgium'];
    for (const word of [
      `Android ${PLAY_MIN_ANDROID}`,
      'Chrome',
      'Play Store',
      'France',
      'Luxembourg',
      'Canada',
      ...countries,
    ])
      assert.ok(beforeGroup.includes(word), `${page.path} · ${word}`);
    assert.ok(steps.includes(lang === 'fr' ? 'Quitter le groupe' : 'Leave group'), page.path);
    assert.ok(main.includes('La Conquête des Serpents'), page.path);
    assert.ok(PLAY_TEST_DAYS >= 14);
    const duration = new RegExp(`\\b${PLAY_TEST_DAYS}\\s+${lang === 'fr' ? 'jours' : 'days'}\\b`);
    assert.match(main.slice(0, main.indexOf(group)), duration, page.path);
    assert.ok(main.includes(String(PLAY_TESTERS)), page.path);
    for (const label of ['Become a tester', 'You are a tester', 'download it on Google Play'])
      assert.ok(steps.includes(label), `${page.path} · ${label}`);
  }
});

test('le groupe propose un seul dépannage replié avec un lien dans le même onglet', () => {
  const pages = discoveryPages(open);
  for (const page of pages.filter((item) => item.key === 'test')) {
    const html = discoveryPageHtml(page, assets, null, pages);
    assert.equal(html.match(/<details\b/g)?.length, 1, page.path);
    const group = html.slice(html.indexOf(`href="${links.group}"`)).split('</section>', 1)[0];
    const help = group.match(/<details\b[^>]*>[\s\S]*?<\/details>/)?.[0];
    assert.ok(help, page.path);
    assert.ok(help.includes('example-testers'), page.path);
    assert.doesNotMatch(help, /snakeattack-testeurs/, page.path);
    assert.doesNotMatch(help, /<details\b[^>]*\sopen\b/, page.path);
    assert.match(help, /^<details\b[^>]*>\s*<summary\b[^>]*>[\s\S]+?<\/summary>/, page.path);
    const fallback = help.match(/<a\b[^>]*>/g);
    assert.ok(fallback && fallback.length === 1, page.path);
    assert.ok(fallback[0].includes(`href="${links.group}"`), page.path);
    assert.match(fallback[0], /\brel="noreferrer"/, page.path);
    assert.doesNotMatch(fallback[0], /\btarget=|class="[^"]*\bplay\b/, page.path);
  }
});

test('la page de l’histoire montre le dessin et l’âge, rien d’autre sur l’enfant', () => {
  const pages = discoveryPages(open);
  for (const lang of ['fr', 'en'] as const) {
    const page = pages.find((p) => p.key === 'story' && p.lang === lang)!;
    const html = discoveryPageHtml(page, assets, null, pages);
    assert.ok(html.includes(`<img src="${assets.drawing}" width="48" height="48" alt="`));
    assert.ok(html.includes(lang === 'fr' ? 'Un enfant de 8 ans' : 'A 8-year-old child'));
  }
  // Right after the home page, in the list of pages of each language.
  assert.deepEqual(
    pages.filter((p) => p.lang === 'fr').map((p) => p.key),
    ['home', 'story', 'guide', 'characters', 'updates', 'parents', 'test'],
  );
});
