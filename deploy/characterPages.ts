import { DISCOVERY_PAGES } from './discoveryCopy.ts';
import { escape, pageShell, type DiscoveryAssets } from './discovery.ts';
import {
  GALLERY_WORDS,
  risenAllies,
  siteCharacters,
  type Character,
  type Picture,
} from './characters.ts';

type Lang = 'fr' | 'en';
const CHARACTERS = siteCharacters();
const byId = new Map(CHARACTERS.map((c) => [c.id as string, c]));

/** The gallery of each language: `/fr/personnages/` and `/en/characters/`. */
export const galleryPath = (lang: Lang) =>
  DISCOVERY_PAGES.find((p) => p.key === 'characters' && p.lang === lang)!.path;
export const cardPath = (character: Character, lang: Lang) =>
  `${galleryPath(lang)}${character.slug[lang]}/`;

/** French spacing: no « ! » or « ? » alone at the start of a line. */
const typeset = (lang: Lang, text: string) =>
  escape(lang === 'fr' ? text.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ') : text);

function img(
  assets: DiscoveryAssets,
  picture: Picture,
  className: string,
  alt = '',
  eager = false,
) {
  const src = assets.portraits[picture];
  if (!src) throw new Error(`No picture named ${picture}`);
  const size = picture.startsWith('rhino-') ? 480 : picture === 'pomme' ? 128 : 320;
  return `<img class="${className}" src="${src}" width="${size}" height="${size}" alt="${escape(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

function tile(character: Character, lang: Lang, assets: DiscoveryAssets) {
  const words = GALLERY_WORDS[lang];
  const soon = character.preparation ? `<small class="soon">${words.preparation}</small>` : '';
  const badge = character.badge ? '<span class="badge" aria-hidden="true">✚</span>' : '';
  return `<li><a class="tile" id="${character.slug[lang]}" href="${cardPath(character, lang)}"><span class="tile-art">${img(assets, character.portrait, 'tile-picture')}${badge}</span><span class="tile-name">${typeset(lang, character.name[lang])}</span>${soon}</a></li>`;
}

/** Two families, never mixed: the snakes, then your allies. A portrait opens a card. */
export function galleryHtml(lang: Lang, assets: DiscoveryAssets): string {
  const words = GALLERY_WORDS[lang];
  const side = (key: Character['side'], title: string) =>
    `<section class="gallery gallery-${key}" aria-labelledby="galerie-${key}"><h2 id="galerie-${key}">${title}</h2><ul class="tiles">${CHARACTERS.filter(
      (c) => c.side === key,
    )
      .map((c) => tile(c, lang, assets))
      .join('')}</ul></section>`;
  return `<div class="galleries">${side('snake', words.snakes)}${side('ally', words.allies)}</div>\n`;
}

function risen(lang: Lang, assets: DiscoveryAssets) {
  const words = GALLERY_WORDS[lang];
  const name = (id: string) => byId.get(id)!.name[lang];
  const items = risenAllies()
    .map(({ snake, allies }) => {
      const who = allies.map(name).join(', ');
      return `<li>${img(assets, `releve-${snake}`, 'risen-picture')}<p>${typeset(lang, who)} <span aria-hidden="true">→</span><span class="visually-hidden">${allies.length > 1 ? words.becomePlural : words.becomes}</span> <strong>${typeset(lang, name(snake))}</strong></p></li>`;
    })
    .join('');
  return `<section class="risen"><h2>${words.risen}</h2><p>${typeset(lang, words.risenText)}</p><ul>${items}</ul></section>`;
}

function scene(
  character: Character,
  lang: Lang,
  assets: DiscoveryAssets,
  index: 0 | 1 | 2,
): string {
  const [title, text] = character.copy[lang].scenes[index];
  const picture = character.scenes[index];
  const partner = index === 2 && !character.creator ? byId.get(character.with) : undefined;
  const badge =
    character.badge && picture === 'normal'
      ? '<span class="badge" aria-hidden="true">✚</span>'
      : '';
  // The charge of the rhinoceros: the palisade it goes through and the oval that hurts.
  const charge =
    character.creator && index === 2
      ? `<span class="oval" aria-hidden="true"></span>${img(assets, character.with, 'fence')}`
      : '';
  const link = partner
    ? `<a class="partner" href="${cardPath(partner, lang)}">${GALLERY_WORDS[lang].see} : ${typeset(lang, partner.name[lang])}</a>`
    : '';
  const tone = character.creator && index === 2 ? ' danger' : '';
  return `<li class="scene${tone}"><div class="scene-art">${charge}${img(assets, picture, 'scene-picture')}${badge}</div><h2>${typeset(lang, title)}</h2><p>${typeset(lang, text)}</p>${link}</li>`;
}

function cardMain(character: Character, lang: Lang, assets: DiscoveryAssets): string {
  const words = GALLERY_WORDS[lang];
  const copy = character.copy[lang];
  const back = `<a class="back" href="${galleryPath(lang)}#${character.slug[lang]}"><span aria-hidden="true">←</span>${words.back}</a>`;
  const soon = character.preparation ? `<p class="soon">${words.preparation}</p>` : '';
  const creator = character.creator;
  // The creator's words stay in French, as he said them, and apart from the explanations.
  const quote = creator
    ? `<figure class="creator-words"><blockquote lang="fr"><p>« ${escape(creator.words)} »</p></blockquote><figcaption>${words.creator}</figcaption></figure>`
    : '';
  const drawing = creator
    ? `<figure class="creator-drawing">${img(assets, creator.drawing, 'drawing-picture', words.drawingAlt)}<figcaption>${words.drawing}</figcaption></figure>`
    : '';
  const figure = creator
    ? `<figure class="card-figure">${img(assets, creator.figure, 'figure-picture', '', true)}<figcaption>${typeset(lang, words.after)}</figcaption></figure>`
    : `<figure class="card-figure">${img(assets, character.portrait, 'figure-picture', '', true)}${character.badge ? `<figcaption>${words.healer}</figcaption>` : ''}</figure>`;
  const side = character.side === 'snake' ? words.snakes : words.allies;
  return `<article class="card card-${character.side}">
<header class="card-top"><div class="card-title">${back}<p class="card-side">${side}</p><h1>${typeset(lang, character.name[lang])}</h1>${soon}<p class="tagline">${typeset(lang, copy.tagline)}</p>${quote}</div>${drawing}${figure}</header>
<ol class="scenes">${([0, 1, 2] as const).map((i) => scene(character, lang, assets, i)).join('')}</ol>
${character.id === 'zombie' ? risen(lang, assets) : ''}<p class="meet">${typeset(lang, character.meet[lang])}</p>
<p class="back-end">${back}</p>
</article>`;
}

export type CardPage = { character: Character; lang: Lang; path: string; html: string };

/** One page per character and language, each with its twin in the other language. */
export function characterPages(assets: DiscoveryAssets): CardPage[] {
  return CHARACTERS.flatMap((character) =>
    (['fr', 'en'] as const).map((lang) => {
      const copy = character.copy[lang];
      const name = character.name[lang];
      const description = `${copy.tagline} ${copy.scenes.map(([title]) => title).join(' · ')}`;
      return {
        character,
        lang,
        path: cardPath(character, lang),
        html: pageShell(
          {
            lang,
            key: 'characters',
            path: cardPath(character, lang),
            paths: { fr: cardPath(character, 'fr'), en: cardPath(character, 'en') },
            title: `${name} — ${lang === 'fr' ? 'Les personnages de Snake Attack TD' : 'Snake Attack TD characters'}`,
            description,
            main: cardMain(character, lang, assets),
          },
          assets,
        ),
      };
    }),
  );
}

/** The cards for the sitemap: each address with its twin. */
export const cardAddresses = () =>
  CHARACTERS.map((c) => ({ fr: cardPath(c, 'fr'), en: cardPath(c, 'en') }));
