import { SITE_ORIGIN } from '../src/site.ts';
import { adSenseVerificationMeta } from './adsenseVerification.ts';
import { DISCOVERY_PAGES, type DiscoveryKey, type DiscoveryPage } from './discoveryCopy.ts';
import { galleryHtml } from './characterPages.ts';

/** Public destination and bilingual privacy wording approved on 16 November 2026. */
export const SUPPORT_URL: string | null = 'https://www.paypal.com/ncp/payment/XXQ7BEAZQ3QZL';
/**
 * The picture a shared link shows: a real battle under the icon and both names of the game,
 * made by `scripts/export-share-image.mjs`. Wide, as social networks and messengers expect.
 */
export const SHARE_PICTURE = {
  source: 'resources/site/share-1200x630.jpg',
  width: 1200,
  height: 630,
} as const;
export type DiscoveryAssets = {
  css: string;
  /** The wide picture of a shared link (`SHARE_PICTURE`); no page shows it. */
  share: string;
  /** The child's drawing, on the page of the story once the parent has given it. */
  drawing?: string;
  /** A capture of the first camp, on both versions of the guide. */
  firstCamp: string;
  /** Browser tab, 48 px; a phone's home screen, 180 px; the logo beside the title. */
  tab: string;
  touch: string;
  logo: string;
  hero: string;
  /** Each picture of `resources/site/personnages/` (and the apple), by name: its address. */
  portraits: Record<string, string>;
};
export const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export function resolveSupportUrl(value: string | null): string | null {
  if (!value?.trim()) return null;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password)
    throw new Error('Support requires an HTTPS URL without credentials');
  return url.href;
}

const labels = {
  fr: {
    play: 'Jouer gratuitement',
    home: 'Le jeu',
    guide: 'Comment jouer',
    characters: 'Les personnages',
    updates: 'Nouveautés',
    parents: 'Pour les parents',
    story: 'L’histoire',
    test: 'Tester sur Android',
    joinTest: 'Voir les 2 étapes',
    privacy: 'Confidentialité',
    support: 'Soutenir le développement',
    supportPay: 'Soutenir sur PayPal (nouvel onglet)',
    supportAnchor: 'soutien',
    external:
      'Pour les adultes : soutien ponctuel et facultatif en CHF sur PayPal. Aucun avantage dans le jeu.',
    skip: 'Aller au contenu',
    alt: 'Un héros et un serpent en pâte à modeler, près du cristal',
    shareAlt:
      'Une bataille du jeu : des alliés défendent le cristal contre des serpents, sur trois chemins',
    title: 'Snake Attack TD',
    family: 'Imaginé par un enfant, partagé en famille.',
    back: 'Retour au jeu',
  },
  en: {
    play: 'Play for free',
    home: 'The game',
    guide: 'How to play',
    characters: 'Characters',
    updates: 'Updates',
    parents: 'For parents',
    story: 'The story',
    test: 'Test on Android',
    joinTest: 'See both steps',
    privacy: 'Privacy policy',
    support: 'Support development',
    supportPay: 'Support the game on PayPal (new tab)',
    supportAnchor: 'support',
    external:
      'For adults: an optional, one-off contribution in CHF through PayPal. No in-game benefits.',
    skip: 'Skip to content',
    alt: 'A clay hero and snake beside the crystal',
    shareAlt: 'A battle from the game: allies defend the crystal against snakes on three paths',
    title: 'Snake Attack TD',
    family: 'Imagined by a child, shared with the family.',
    back: 'Back to the game',
  },
} as const;

/** The sentence written for adults beside the payment link, which a screen reader reads with it. */
const supportNote = (language: 'fr' | 'en') => `${labels[language].supportAnchor}-note`;
function supportLink(language: 'fr' | 'en', value: string | null) {
  const url = resolveSupportUrl(value);
  return url
    ? `<a data-support aria-describedby="${supportNote(language)}" href="${escape(url)}" target="_blank" rel="noopener noreferrer nofollow">${labels[language].supportPay}</a>`
    : '';
}

type StoryBlock = DiscoveryPage['blocks'][number];

function sameTabHelp(link: StoryBlock['link']): string {
  if (!link?.newTab) return '';
  const { summary, sameTabLabel, returnTip, accountTip } = link.newTab;
  return `<details><summary>${escape(summary)}</summary>
<a href="${escape(link.href)}" rel="noreferrer">${escape(sameTabLabel)}</a>
<p>${escape(returnTip)}</p><p>${escape(accountTip)}</p></details>`;
}

function story(block: StoryBlock, assets: DiscoveryAssets): string {
  const { heading, text, beforeLink, link, hint, picture } = block;
  const guidance = beforeLink ? `<p class="hint">${escape(beforeLink)}</p>` : '';
  const action = link
    ? `<a${link.button ? ' class="play"' : ''} href="${escape(link.href)}"${link.newTab ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escape(link.label)}</a>`
    : '';
  const feedback = hint ? `<p class="hint">${escape(hint)}</p>` : '';
  const image = picture
    ? `<img class="story-picture" src="${assets.portraits[picture]}" width="320" height="320" alt="" loading="lazy">`
    : '';
  return `<section class="story${image ? ' illustrated' : ''}">${image}<h2>${escape(heading)}</h2><p>${escape(text)}</p>${guidance}${action}${feedback}${sameTabHelp(link)}</section>`;
}

/** The family's public accounts, named the same in both languages. */
export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/profile.php?id=61597608595608',
  youtube: 'https://www.youtube.com/@SnakeAttackTD',
} as const;

/** The game itself for search engines, on the two home pages: free, in a browser. */
function videoGameSchema(description: string, share: string) {
  return {
    '@type': 'VideoGame',
    name: 'Snake Attack TD',
    url: SITE_ORIGIN + '/',
    description,
    image: SITE_ORIGIN + share,
    inLanguage: ['fr', 'en'],
    genre: 'Tower defense',
    gamePlatform: 'Web browser',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
    sameAs: [SOCIAL_LINKS.facebook, SOCIAL_LINKS.youtube],
  };
}

export function discoveryPageHtml(
  page: DiscoveryPage,
  assets: DiscoveryAssets,
  supportUrl = SUPPORT_URL,
  pages: readonly DiscoveryPage[] = DISCOVERY_PAGES,
): string {
  const words = labels[page.lang];
  const support = supportLink(page.lang, supportUrl);
  const signingUp = page.key === 'test';
  const notice = page.renameNotice
    ? `<p class="lead"><strong>${escape(page.renameNotice)}</strong></p>`
    : '';
  const preparation = page.preparation
    ? `<p id="etapes" class="preparation" tabindex="-1">${escape(page.preparation)}</p>`
    : '';
  // On the test page the large button leads to the two steps, not to the Web game.
  const mainButton = signingUp
    ? `<a class="play" href="#etapes">${words.joinTest}<span aria-hidden="true"> ↓</span></a>`
    : `<a class="play" href="/">${words.play}<span aria-hidden="true"> →</span></a>`;
  const figure = page.figure;
  const figureSrc = figure && assets[figure.asset];
  const illustration =
    figure && figureSrc
      ? `<figure class="drawing"><img src="${figureSrc}" width="${figure.width}" height="${figure.height}" alt="${escape(figure.alt)}" loading="lazy"><figcaption>${escape(figure.caption)}</figcaption></figure>`
      : '';
  const gallery = page.key === 'characters' ? galleryHtml(page.lang, assets) : '';
  const main = `<section class="intro"><div><p class="eyebrow">${words.family}</p><h1>${escape(page.heading)}</h1>${notice}<p class="lead">${escape(page.lead)}</p>${mainButton}</div><img class="hero" src="${assets.hero}" width="512" height="512" alt="${escape(words.alt)}" fetchpriority="high"></section>
${gallery}${illustration}${preparation}
<div class="stories">${page.blocks.map((block) => story(block, assets)).join('\n')}</div>
${page.key === 'parents' && support ? `<section class="support-note" id="${words.supportAnchor}"><h2>${words.support}</h2><p id="${supportNote(page.lang)}">${words.external}</p>${support}</section>` : ''}`;
  const other = pages.find((p) => p.key === page.key && p.lang !== page.lang)!;
  return pageShell(
    {
      lang: page.lang,
      key: page.key,
      path: page.path,
      paths: { [page.lang]: page.path, [other.lang]: other.path } as Record<'fr' | 'en', string>,
      title: page.title,
      description: page.description,
      extraSchema: page.key === 'home' && {
        mainEntity: videoGameSchema(page.description, assets.share),
      },
      main,
    },
    assets,
    supportUrl,
    pages,
  );
}

export type ShellPage = {
  lang: 'fr' | 'en';
  /** The page of the menu this one belongs to. */
  key: DiscoveryKey;
  path: string;
  paths: Record<'fr' | 'en', string>;
  title: string;
  description: string;
  extraSchema?: object | false;
  main: string;
};

/** What every public page shares: head, header, menu and footer around its own content. */
export function pageShell(
  page: ShellPage,
  assets: DiscoveryAssets,
  supportUrl = SUPPORT_URL,
  pages: readonly DiscoveryPage[] = DISCOVERY_PAGES,
): string {
  const words = labels[page.lang];
  const otherLang = page.lang === 'fr' ? 'en' : 'fr';
  const canonical = SITE_ORIGIN + page.path;
  const support = supportLink(page.lang, supportUrl);
  // The payment link lives in one place, written for adults: the parents page. Every other
  // footer leads there, never to the payment itself; the parents page already shows it.
  const parents = pages.find((p) => p.key === 'parents' && p.lang === page.lang)!;
  const supportWay =
    support && page.key !== 'parents'
      ? `<a href="${parents.path}#${words.supportAnchor}">${words.support}</a>`
      : '';
  const signingUp = page.key === 'test';
  // Keep the rest of the site accessible below the sign-up instructions. A character's card
  // belongs to the characters: its menu entry says so without being the page itself.
  const navigation = pages
    .filter((p) => p.lang === page.lang && p.key !== 'test')
    .map(
      (p) =>
        `<a href="${p.path}"${p.key === page.key ? ` aria-current="${p.path === page.path ? 'page' : 'true'}"` : ''}>${words[p.key]}</a>`,
    )
    .join('');
  const nav = `<nav class="site-nav" aria-label="${page.lang === 'fr' ? 'Découvrir le jeu' : 'Explore the game'}">${navigation}</nav>`;
  const test = pages.find((p) => p.key === 'test' && p.lang === page.lang);
  const testButton =
    test && !signingUp ? `<a class="test-android" href="${test.path}">${words.test}</a>` : '';
  const playButton = signingUp ? '' : `<a class="play small" href="/">${words.play}</a>`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url: canonical,
    name: page.title,
    description: page.description,
    inLanguage: page.lang,
    isPartOf: { '@type': 'WebSite', name: 'Snake Attack TD', url: SITE_ORIGIN + '/' },
    ...(page.extraSchema || {}),
  };
  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#173e37">
<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="fr" href="${SITE_ORIGIN}${page.paths.fr}">
<link rel="alternate" hreflang="en" href="${SITE_ORIGIN}${page.paths.en}">
<link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${page.paths.en}">
<link rel="icon" type="image/png" sizes="48x48" href="${assets.tab}">
<link rel="apple-touch-icon" href="${assets.touch}">
<link rel="stylesheet" href="${assets.css}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Snake Attack TD">
<meta property="og:title" content="${escape(page.title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${page.lang === 'fr' ? 'fr_FR' : 'en_US'}">
<meta property="og:locale:alternate" content="${page.lang === 'fr' ? 'en_US' : 'fr_FR'}">
<meta property="og:image" content="${SITE_ORIGIN}${assets.share}">
<meta property="og:image:width" content="${SHARE_PICTURE.width}">
<meta property="og:image:height" content="${SHARE_PICTURE.height}">
<meta property="og:image:alt" content="${escape(words.shareAlt)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head>
<body${signingUp ? ' class="signup"' : ''}>
<a class="skip" href="#content">${words.skip}</a>
<header class="site-header"><a class="brand" href="/${page.lang}/"><img src="${assets.logo}" alt="" width="48" height="48">${words.title}</a><a class="language" lang="${otherLang}" hreflang="${otherLang}" href="${page.paths[otherLang]}">${otherLang === 'en' ? 'English' : 'Français'}</a>${testButton}${playButton}</header>
${signingUp ? '' : nav}
<main id="content">
${page.main}
</main>
${signingUp ? nav : ''}
<footer class="site-footer"><p>© zyclope · ${words.title}</p><nav aria-label="${page.lang === 'fr' ? 'Informations' : 'Information'}"><a href="/">${words.back}</a><a href="/confidentialite/${page.lang === 'en' ? '#en' : ''}">${words.privacy}</a>${supportWay}<a href="${SOCIAL_LINKS.facebook}" rel="noopener">Facebook</a><a href="${SOCIAL_LINKS.youtube}" rel="noopener">YouTube</a></nav></footer>
</body>
</html>\n`;
}

/**
 * The page of an address that does not exist: both languages, the way back to the game and
 * to the public pages. No script and no redirection (the answer must stay a 404), no
 * canonical and no address read back, absolute paths (it is served at any address), out of
 * search results and out of the sitemap.
 */
export function notFoundPageHtml(assets: DiscoveryAssets): string {
  const half = (lang: 'fr' | 'en', title: string, text: string) => {
    const words = labels[lang];
    // French opens the page with its only `h1`; English follows one level down.
    const tag = lang === 'fr' ? 'h1' : 'h2';
    return `<section class="intro" lang="${lang}"><div><${tag}>${title}</${tag}><p class="lead">${text}</p><a class="play" href="/">${words.play}<span aria-hidden="true"> →</span></a><p><a href="/${lang}/">${words.home}</a></p></div></section>`;
  };
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#173e37">
<meta name="robots" content="noindex">
<title>Page introuvable / Page not found — Snake Attack TD</title>
<link rel="icon" type="image/png" sizes="48x48" href="${assets.tab}">
<link rel="stylesheet" href="${assets.css}">
</head>
<body data-not-found>
<header class="site-header"><a class="brand" href="/"><img src="${assets.logo}" alt="" width="48" height="48">${labels.fr.title} · <span lang="en">${labels.en.title}</span></a></header>
<main id="content">
${half('fr', 'Cette page n’existe pas.', 'L’adresse a peut-être changé. Le jeu, lui, est toujours là.')}
${half('en', 'This page does not exist.', 'The address may have changed. The game is still here.')}
</main>
</body>
</html>\n`;
}

export function discoverySitemap(
  published: readonly DiscoveryPage[] = DISCOVERY_PAGES,
  cards: readonly { fr: string; en: string }[] = [],
): string {
  const root = `<url><loc>${SITE_ORIGIN}/</loc></url>`;
  const privacy = `<url><loc>${SITE_ORIGIN}/confidentialite/</loc></url>`;
  const pages = published.map((page) => {
    const alternatives = published
      .filter((p) => p.key === page.key)
      .map(
        (p) => `<xhtml:link rel="alternate" hreflang="${p.lang}" href="${SITE_ORIGIN}${p.path}"/>`,
      )
      .join('');
    return `<url><loc>${SITE_ORIGIN}${page.path}</loc>${alternatives}</url>`;
  });
  // A character's card in each language, with its twin.
  const twins = cards.flatMap((card) =>
    (['fr', 'en'] as const).map((lang) => {
      const alternatives = (['fr', 'en'] as const)
        .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_ORIGIN}${card[l]}"/>`)
        .join('');
      return `<url><loc>${SITE_ORIGIN}${card[lang]}</loc>${alternatives}</url>`;
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${[root, ...pages, ...twins, privacy].join('\n')}\n</urlset>\n`;
}

/**
 * Everything may be read. The old prototype is kept out of search results by a header
 * (`deploy/policy.ts`), which a search engine can only see on a page it is allowed to read.
 */
/** A short guide for AI assistants (llmstxt.org): what the game is and where to read more. */
export function discoveryLlms(published: readonly DiscoveryPage[] = DISCOVERY_PAGES): string {
  const section = (lang: 'fr' | 'en', title: string) =>
    `## ${title}\n\n` +
    published
      .filter((p) => p.lang === lang)
      .map((p) => `- [${p.title}](${SITE_ORIGIN}${p.path}): ${p.description}`)
      .join('\n');
  return `# Snake Attack TD

> ${GAME_PAGE.description}

A family tower defense game, imagined by a child and made with his family. It plays for free
in a web browser, with no account and nothing to buy in the game. Saves stay on the device.

- [Play](${SITE_ORIGIN}/)
- [Privacy / Confidentialité](${SITE_ORIGIN}/confidentialite/)

${section('fr', 'Pages en français')}

${section('en', 'Pages in English')}

## Elsewhere

- [Facebook](${SOCIAL_LINKS.facebook})
- [YouTube](${SOCIAL_LINKS.youtube})
`;
}

export function discoveryRobots(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

/**
 * The game page as search engines and shared links describe it. The game is called
 * Snake Attack TD in both languages; a search engine states no language and may read
 * either, so the description holds both.
 */
export const GAME_PAGE = {
  title: 'Snake Attack TD',
  /** What the shared picture shows, for who cannot see it: short, in both languages. */
  shareAlt: 'Une bataille du jeu contre les serpents. A battle against the snakes.',
  description:
    'Jeu de défense gratuit : protège le cristal sur trois voies avec tes alliés. Free defense game: protect the crystal on three lanes with your allies.',
} as const;

/**
 * What the website may add to the game page, in bytes: its names for search engines and
 * shared links, its icons, the links to the public pages and, once open, to the Android test
 * (1 280 until 20 November 2026). The page of the game itself keeps its own limit
 * (`scripts/check-dist.mjs`); this one is counted apart, so that neither can grow by hiding
 * in the other.
 */
export const WEB_HEAD_BUDGET = 1440;
/** The bytes `augmentGamePage` adds to a page: the same whatever the page holds. */
export function webHeadBytes(
  pictures: { share: string; touch: string },
  pages: readonly DiscoveryPage[] = DISCOVERY_PAGES,
) {
  const shell = '<head></head><body><nav class="parent-actions"></nav></body>';
  return Buffer.byteLength(augmentGamePage(shell, pictures, pages)) - Buffer.byteLength(shell);
}

/** Applied at build time on the website only. No storage, redirects or game rules. */
export function augmentGamePage(
  html: string,
  pictures: { share: string; touch: string },
  pages: readonly DiscoveryPage[] = DISCOVERY_PAGES,
): string {
  const meta =
    // One tag for search engines and for shared links: the page keeps its budget.
    `<meta name="description" property="og:description" content="${GAME_PAGE.description}">` +
    `<link rel="canonical" href="${SITE_ORIGIN}/">` +
    `<link rel="apple-touch-icon" href="${pictures.touch}">` +
    `<meta property="og:type" content="website">` +
    `<meta property="og:url" content="${SITE_ORIGIN}/">` +
    `<meta property="og:site_name" content="Snake Attack TD">` +
    `<meta property="og:title" content="${GAME_PAGE.title}">` +
    `<meta property="og:image" content="${SITE_ORIGIN}${pictures.share}">` +
    `<meta property="og:image:width" content="${SHARE_PICTURE.width}">` +
    `<meta property="og:image:height" content="${SHARE_PICTURE.height}">` +
    `<meta property="og:image:alt" content="${GAME_PAGE.shareAlt}">` +
    `<meta name="twitter:card" content="summary_large_image">`;
  // One link to the public pages, in the language of the game, among the buttons of « Pour
  // les parents » and as tall as they are (`.about`, src/ui/homePages.css).
  // Once the Android test is open, the parents also find its page here (« bouton partout »).
  const test = (lang: 'fr' | 'en') => {
    const page = pages.find((p) => p.key === 'test' && p.lang === lang);
    return page
      ? `<a class="about" data-copy-raw href="${page.path}" lang="${lang}">${labels[lang].test}</a>`
      : '';
  };
  const links = `<a class="about" data-copy-raw href="/fr/" lang="fr">À propos du jeu</a><a class="about" data-copy-raw href="/en/" lang="en">About the game</a>${test('fr')}${test('en')}`;
  // The page of the game must hold the buttons of the parents screen: a template that
  // changed would otherwise lose the link without a word.
  const anchor = /(<nav class="parent-actions"[\s\S]*?)(<\/nav>)/;
  if (!anchor.test(html) || !html.includes('</head>'))
    throw new Error('The game page has no parents screen to hold the link to the public pages');
  // Payments belong to the static public pages. Never ship a payment link into the game.
  return html
    .replace('</head>', meta + adSenseVerificationMeta() + '</head>')
    .replace(anchor, (_, start, end) => start + links + end)
    .replace(
      '</body>',
      '<noscript><a href="/fr/">Le jeu et son guide</a> · <a href="/en/" lang="en">Game and guide</a></noscript></body>',
    );
}
