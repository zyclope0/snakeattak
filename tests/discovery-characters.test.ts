import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readdirSync } from 'node:fs';
import { kinds } from '../src/data.ts';
import { THREAT_DETAILS } from '../src/ui/threatPreview.ts';
import { ZOMBIE_OF } from '../src/engine/zombie.ts';
import { RHINO_WORDS, picturePath, siteCharacters } from '../deploy/characters.ts';
import { cardAddresses, characterPages, galleryHtml } from '../deploy/characterPages.ts';
import { discoveryPageHtml, discoverySitemap } from '../deploy/discovery.ts';
import { DISCOVERY_PAGES } from '../deploy/discoveryCopy.ts';
import { PORTRAITS } from '../deploy/discoveryAssets.ts';

const assets = {
  css: '/assets/discovery.css',
  share: '/assets/site-share.jpg',
  tab: '/assets/site-tab.png',
  touch: '/assets/site-touch.png',
  logo: '/assets/site-logo.png',
  hero: '/assets/site-hero.webp',
  firstCamp: '/assets/site-first-camp.webp',
  portraits: new Proxy({} as Record<string, string>, {
    get: (_, name) => `/assets/site-p-${String(name)}.webp`,
  }),
};
const characters = siteCharacters();
const pages = characterPages(assets);
const page = (path: string) => pages.find((p) => p.path === path)!.html;

test('every snake and every ally of the game has its card, plus the hidden boss and the rhino', () => {
  const ids = characters.map((c) => c.id as string);
  assert.equal(new Set(ids).size, ids.length);
  for (const kind of Object.keys(kinds)) assert.ok(ids.includes(kind), kind);
  for (const kind of Object.keys(THREAT_DETAILS)) assert.ok(ids.includes(kind), kind);
  for (const id of ['classicSnake', 'rhino']) assert.ok(ids.includes(id), id);
  assert.deepEqual(
    characters
      .filter((c) => c.side === 'ally')
      .map((c) => c.id)
      .sort(),
    Object.keys(kinds).sort(),
  );
});

test('every picture exists, and every exported portrait is shown somewhere', () => {
  const used = new Set<string>();
  for (const c of characters) {
    for (const picture of [c.portrait, ...c.scenes, c.with]) used.add(picture);
    if (c.creator) used.add(c.creator.figure);
    if (c.drawing) used.add(c.drawing.picture);
  }
  for (const { snake } of Object.entries(ZOMBIE_OF).map(([, snake]) => ({ snake })))
    used.add(`releve-${snake}`);
  for (const picture of used) assert.ok(existsSync(picturePath(picture)), picture);
  for (const file of readdirSync(PORTRAITS))
    assert.ok(used.has(file.replace(/\.webp$/, '')), `${file} is never shown`);
});

test('each card has one title, its twin in the other language and a way back to its portrait', () => {
  const slugs = { fr: new Set<string>(), en: new Set<string>() };
  for (const c of characters)
    for (const lang of ['fr', 'en'] as const) {
      assert.ok(!slugs[lang].has(c.slug[lang]), c.slug[lang]);
      slugs[lang].add(c.slug[lang]);
      assert.match(c.slug[lang], /^[a-z0-9-]+$/);
    }
  const gallery = { fr: galleryHtml('fr', assets), en: galleryHtml('en', assets) };
  for (const { character, lang, path, html } of pages) {
    assert.equal(html.match(/<h1/g)?.length, 1, path);
    assert.match(html, new RegExp(`<link rel="canonical" href="https://[^"]+${path}">`));
    const twin = lang === 'fr' ? 'en' : 'fr';
    assert.ok(
      html.includes(
        `hreflang="${twin}" href="${cardAddresses().find((a) => a[lang] === path)![twin]}"`,
      ),
    );
    const back = `#${character.slug[lang]}"`;
    assert.ok(html.includes(back), `${path}: back to the gallery`);
    assert.ok(gallery[lang].includes(`id="${character.slug[lang]}"`), `${path}: portrait id`);
    assert.ok(gallery[lang].includes(`href="${path}"`), `${path}: reached from the gallery`);
    assert.equal(html.match(/<li class="scene/g)?.length, 3, `${path}: three scenes`);
    assert.match(html, /aria-current="true">/, `${path}: menu shows the characters`);
  }
});

test('the gallery separates the snakes from the allies, in both languages', () => {
  for (const lang of ['fr', 'en'] as const) {
    const html = galleryHtml(lang, assets);
    const [snakes, allies] = html.split('gallery-ally');
    for (const c of characters) {
      const link = `href="/${lang === 'fr' ? 'fr/personnages' : 'en/characters'}/${c.slug[lang]}/"`;
      assert.ok((c.side === 'snake' ? snakes : allies).includes(link), link);
    }
    const characterPage = DISCOVERY_PAGES.find((p) => p.key === 'characters' && p.lang === lang)!;
    const full = discoveryPageHtml(characterPage, assets);
    assert.ok(full.includes(html), 'the gallery is on the characters page');
    assert.equal(full.match(/<h1/g)?.length, 1);
  }
});

test('the rhino is met in the game and keeps the creator’s words apart', () => {
  const fr = page('/fr/personnages/serpent-rhinoceros/');
  const en = page('/en/characters/rhino-snake/');
  assert.match(fr, /Première rencontre\s*: vague 8 de «\s*Aventure classique\s*»/);
  assert.match(en, /First met in wave 8 of “Classic adventure”/);
  for (const html of [fr, en]) assert.doesNotMatch(html, /class="soon"/);
  for (const html of [fr, en]) {
    assert.ok(html.includes(`<blockquote lang="fr"><p>« ${RHINO_WORDS} »</p></blockquote>`));
    assert.match(html, /<figure class="creator-drawing"><img [^>]*alt="[^"]+"/);
    assert.match(html, /class="oval"/);
  }
  // The words of the child appear on the rhino alone, his drawings on the four snakes he drew.
  const drawn = /rhino|serpent-(poison|hypnotiseur|marcheur)|(poison|hypnotist|walking)-snake/;
  for (const { path, html } of pages) {
    if (!path.includes('rhino')) assert.doesNotMatch(html, /creator-words/, path);
    assert.equal(/creator-drawing/.test(html), drawn.test(path), path);
  }
  // Its announcement leads to its card, below the four creations of January 2027.
  for (const lang of ['fr', 'en'] as const) {
    const updates = DISCOVERY_PAGES.find((p) => p.key === 'updates' && p.lang === lang)!;
    const first = updates.blocks[1];
    assert.equal(
      first.link?.href,
      lang === 'fr' ? '/fr/personnages/serpent-rhinoceros/' : '/en/characters/rhino-snake/',
    );
    assert.match(
      first.heading + first.text,
      lang === 'fr'
        ? /22 décembre 2026.*vague 8.*missions, les défis/s
        : /December 22, 2026.*wave 8.*missions, the challenges/s,
    );
    assert.ok(
      updates.blocks.some((b) => /zombie/i.test(b.heading)),
      'the zombie stays announced',
    );
  }
});

test('the zombie card shows the allies it raises, read from the rules', () => {
  const html = page('/fr/personnages/serpent-zombie/');
  assert.equal(
    html.match(/class="risen-picture"/g)?.length,
    new Set(Object.values(ZOMBIE_OF)).size,
  );
  assert.match(html, /Archer, Bébé dragon/);
});

test('the sitemap lists every card with its twin', () => {
  const sitemap = discoverySitemap(DISCOVERY_PAGES, cardAddresses());
  for (const { path } of pages) assert.ok(sitemap.includes(`${path}</loc>`), path);
});
