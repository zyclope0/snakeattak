import { enemies, type EnemyKind } from '../src/enemies.ts';
import { kinds, unlockWave, type Kind } from '../src/data.ts';
import { snakeEntries } from '../src/ui/snakeIndex/snakeEntries.ts';
import { ZOMBIE_OF } from '../src/engine/zombie.ts';
import * as SNAKE_FR from '../src/texts/fr/snakes.ts';
import * as SNAKE_EN from '../src/texts/en/snakes.ts';
import * as ALLY_FR from '../src/texts/fr/allies.ts';
import * as ALLY_EN from '../src/texts/en/allies.ts';
import * as PAGE_FR from '../src/texts/fr/page.ts';
import * as PAGE_EN from '../src/texts/en/page.ts';
import { classicSnake } from '../src/texts/fr/hiddenBoss.ts';
import { ALLY_COPY, SNAKE_COPY, type CardCopy } from './characterCopy.ts';

type Lang = 'fr' | 'en';
type Both<T> = Record<Lang, T>;
export type CharacterId = keyof typeof SNAKE_COPY | keyof typeof ALLY_COPY;
/** A picture of `resources/site/personnages/` (without `.webp`), or the apple of the game. */
export type Picture = string;
export const APPLE_PICTURE = 'src/assets/illustrated/pomme.webp';
export const picturePath = (picture: Picture) =>
  picture === 'pomme' ? APPLE_PICTURE : `resources/site/personnages/${picture}.webp`;

export type Character = {
  id: CharacterId;
  side: 'snake' | 'ally';
  name: Both<string>;
  slug: Both<string>;
  copy: Both<CardCopy>;
  /** Where the child meets it, read from the rules. */
  meet: Both<string>;
  /** The portrait of the gallery, then one picture per scene. */
  portrait: Picture;
  scenes: readonly [Picture, Picture, Picture];
  with: CharacterId;
  /** The creator's own words (the parent, 21 December 2026), and the pose that goes with them. */
  creator?: { words: string; figure: Picture };
  /** The creator's own drawing of this character, and what it shows. */
  drawing?: { picture: Picture; alt: Both<string> };
  /** A badge on a figure the game shares with another snake. */
  badge?: true;
};

/**
 * The rhinoceros snake, imagined by the child on 21 December 2026. Its name joins
 * `src/texts/` with its rules in the game; until then the website names it here.
 */
export const RHINO_NAME = { fr: 'Serpent rhinocéros', en: 'Rhino Snake' } as const;
export const RHINO_WORDS = 'On peut pas l’arrêter.';

/** The English twin of a French game text, found by the name of its export. */
function english(fr: object, en: object, value: string): string {
  const key = Object.entries(fr).find(([, text]) => text === value)?.[0];
  const twin = key && (en as Record<string, unknown>)[key];
  if (typeof twin !== 'string') throw new Error(`No English name for « ${value} »`);
  return twin;
}
export const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const both = (fr: string, en: string): Both<string> => ({ fr, en });

function snakeName(id: keyof typeof SNAKE_COPY): Both<string> {
  if (id === 'king') return both('King Snake', 'King Snake');
  if (id === 'classicSnake') return both(classicSnake, classicSnake);
  if (id === 'rhino') return RHINO_NAME;
  const name = enemies[id as EnemyKind].name;
  return both(name, english(SNAKE_FR, SNAKE_EN, name));
}

function snakeMeet(id: keyof typeof SNAKE_COPY, wave: number | undefined): Both<string> {
  if (id === 'classicSnake')
    return both(
      'Un combat à part, ouvert par douze pommes.',
      'A battle of its own, opened by twelve apples.',
    );
  return both(
    `Première rencontre : vague ${wave} de « ${PAGE_FR.aventureClassique} ».`,
    `First met in wave ${wave} of “${PAGE_EN.aventureClassique}”.`,
  );
}

function allyMeet(kind: Kind): Both<string> {
  const wave = unlockWave[kind] ?? 1;
  if (kind === 'hero' || kind === 'club')
    return both('Dans ton camp dès le départ.', 'In your camp from the start.');
  return wave === 1
    ? both('À recruter dès la première vague.', 'Ready to recruit from the first wave.')
    : both(
        `Arrive à la vague ${wave} de « ${PAGE_FR.aventureClassique} ».`,
        `Joins in wave ${wave} of “${PAGE_EN.aventureClassique}”.`,
      );
}

/** What each drawing of the child shows; the picture is `<id>-dessin`. */
const DRAWINGS: Partial<Record<CharacterId, Both<string>>> = {
  rhino: both(
    'Dessin au crayon vert : un long serpent avec une corne et une grande gueule pleine de dents',
    'Green pencil drawing: a long snake with a horn and a big mouth full of teeth',
  ),
  poison: both(
    'Dessin au crayon violet : un long serpent avec des pics noirs sur le dos et la gueule ouverte',
    'Purple pencil drawing: a long snake with black spikes on its back and an open mouth',
  ),
  hypnotist: both(
    'Dessin au crayon orange : un long serpent avec un œil violet et des dents noires',
    'Orange pencil drawing: a long snake with a purple eye and black teeth',
  ),
  walker: both(
    'Dessin au crayon vert : un serpent avec des pattes et la gueule ouverte',
    'Green pencil drawing: a snake with legs and an open mouth',
  ),
};

function character(
  id: CharacterId,
  side: Character['side'],
  name: Both<string>,
  meet: Both<string>,
  entry: { with: string; fr: CardCopy; en: CardCopy },
): Character {
  const base: Character = {
    id,
    side,
    name,
    slug: { fr: slugify(name.fr), en: slugify(name.en) },
    copy: { fr: entry.fr, en: entry.en },
    meet,
    portrait: id,
    scenes: [id, `${id}-attaque`, entry.with],
    with: entry.with as CharacterId,
    ...(DRAWINGS[id] && { drawing: { picture: `${id}-dessin`, alt: DRAWINGS[id] } }),
  };
  switch (id) {
    case 'rhino':
      return {
        ...base,
        portrait: 'rhino-avance',
        scenes: ['rhino-avance', 'rhino-preparation', 'rhino-charge'],
        creator: { words: RHINO_WORDS, figure: 'rhino-morsure' },
      };
    case 'zombie':
      return { ...base, scenes: ['zombie-attaque', 'releve-spitter', entry.with] };
    case 'classicSnake':
      return { ...base, scenes: ['pomme', 'classicSnake', entry.with] };
    case 'courtHealer':
      // The game draws it as the plain snake: a badge tells them apart.
      return { ...base, portrait: 'normal', scenes: ['king', 'normal', entry.with], badge: true };
    default:
      return base;
  }
}

/**
 * Every character of the game with its card: the snakes in the order the classic adventure
 * brings them, then the hidden boss; the allies in the order
 * they join. Names, waves and kinds come from the game; only the words of the cards are new.
 */
export function siteCharacters(): Character[] {
  const snakes = snakeEntries().map(({ kind, firstWave }) =>
    character(kind, 'snake', snakeName(kind), snakeMeet(kind, firstWave), SNAKE_COPY[kind]),
  );
  snakes.push(
    character(
      'classicSnake',
      'snake',
      snakeName('classicSnake'),
      snakeMeet('classicSnake', undefined),
      SNAKE_COPY.classicSnake,
    ),
  );
  const order = Object.keys(kinds) as Kind[];
  const allies = [...order]
    .sort(
      (a, b) =>
        Number(!['hero', 'club'].includes(a)) - Number(!['hero', 'club'].includes(b)) ||
        (unlockWave[a] ?? 1) - (unlockWave[b] ?? 1) ||
        order.indexOf(a) - order.indexOf(b),
    )
    .map((kind) =>
      character(
        kind,
        'ally',
        both(kinds[kind].name, english(ALLY_FR, ALLY_EN, kinds[kind].name)),
        allyMeet(kind),
        ALLY_COPY[kind],
      ),
    );
  return [...snakes, ...allies];
}

/** The allies a zombie snake raises again, grouped by the snake they become. */
export function risenAllies(): { snake: EnemyKind; allies: Kind[] }[] {
  const groups = new Map<EnemyKind, Kind[]>();
  for (const [ally, snake] of Object.entries(ZOMBIE_OF) as [Kind, EnemyKind][])
    groups.set(snake, [...(groups.get(snake) ?? []), ally]);
  return [...groups].map(([snake, allies]) => ({ snake, allies }));
}

export const GALLERY_WORDS = {
  fr: {
    snakes: 'Les serpents',
    allies: 'Tes alliés',
    back: 'Tous les personnages',
    see: 'Voir la fiche',
    creator: 'Les mots de l’enfant qui l’a inventé',
    drawing: 'Le dessin de l’enfant qui a inventé le jeu',
    after: 'Après, il mord !',
    risen: 'Ses alliés relevés',
    risenText:
      'Ce ne sont pas d’autres serpents : ce sont tes alliés mordus, revenus en serpent. Ils ont les règles du serpent qu’ils deviennent.',
    becomes: 'devient',
    becomePlural: 'deviennent',
    healer: 'Dans le jeu, il ressemble au serpent simple.',
  },
  en: {
    snakes: 'The snakes',
    allies: 'Your allies',
    back: 'All characters',
    see: 'See the card',
    creator: 'The words of the child who invented it',
    drawing: 'A drawing by the child who invented the game',
    after: 'Then it bites!',
    risen: 'Its risen allies',
    risenText:
      'These are not new snakes: they are your bitten allies, back as snakes. They follow the rules of the snake they become.',
    becomes: 'becomes',
    becomePlural: 'become',
    healer: 'In the game, it looks like the plain snake.',
  },
} as const;
