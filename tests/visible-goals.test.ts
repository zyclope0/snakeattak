import test from 'node:test';
import assert from 'node:assert/strict';
import { STICKER_COUNT } from '../src/gameConstants.ts';
import { chapterStars } from '../src/campaignRules.ts';
import { capricesForMission } from '../src/caprices.ts';
import { Game } from '../src/game.ts';
import { copy } from '../src/i18n/copy.ts';
import { setLanguage } from '../src/i18n/language.ts';
import { MISSIONS, createMissionRun } from '../src/missions.ts';
import { Session } from '../src/session.ts';
import { resumeCaption, resumeLabel } from '../src/ui/resumeWords.ts';
import { starTip } from '../src/ui/starTip.ts';

/** The words without their unbreakable spaces, as a reader sees them. */
const read = (text: string | null) => text?.replaceAll('\u00a0', ' ') ?? null;

test('après une victoire, le conseil vise l’étoile suivante et dit pourquoi elle manque', () => {
  assert.equal(
    read(starTip(41.3, 1, false)),
    'Cristal descendu à 42 %. Garde-le à 60 % ou plus pour 2 étoiles.',
  );
  assert.equal(
    read(starTip(72.4, 2, false)),
    'Cristal descendu à 73 %. Garde-le à 90 % ou plus pour 3 étoiles.',
  );
  assert.equal(
    read(starTip(72, 2, true)),
    'Six missions terminées ! Pour 3 étoiles, garde ton cristal à 90 % ou plus.',
  );
  // Two stars won before, one star today: the third is still the next one.
  assert.match(
    read(starTip(41, 2, false))!,
    /descendu à 41 %\. Garde-le à 90 % ou plus pour 3 étoiles/,
  );
  assert.equal(starTip(41, 3, false), null);
  // Never the aim itself as the health that missed it.
  assert.match(read(starTip(89.4, 2, false))!, /descendu à 89 %/);
  assert.match(read(starTip(59.2, 1, false))!, /descendu à 59 %/);
});

test('le conseil dit vrai : le seuil annoncé donne l’étoile, juste dessous non', () => {
  for (const [best, last] of [
    [1, false],
    [2, false],
    [1, true],
    [2, true],
  ] as const) {
    const aim = Number(/à (\d+) % ou plus/.exec(read(starTip(10, best, last))!)![1]);
    assert.equal(chapterStars(aim), best + 1);
    assert.equal(chapterStars(aim - 0.01), best);
  }
});

test('le carnet compte tous les autocollants du catalogue', () => {
  assert.equal(
    MISSIONS.reduce((sum, { id }) => sum + capricesForMission(id).length, 0),
    STICKER_COUNT,
  );
});

test('« Reprendre » nomme la partie et la vague qui attend', async () => {
  const run = createMissionRun('refuge', 42, undefined, 2);
  const mission = new Game(42, undefined, run);
  assert.equal(read(resumeCaption(mission)), 'Ta partie : Le refuge, vague 1');
  mission.wave = 1;
  assert.equal(read(resumeLabel(mission)), 'Reprendre : Le refuge, vague 2');
  // In a fight, the wave is the one that is fought.
  mission.status = 'fighting';
  assert.equal(read(resumeCaption(mission)), 'Ta partie : Le refuge, vague 1');
  const caprice = new Game(42, undefined, { ...run, caprice: 'refuge-petit' });
  assert.equal(read(resumeCaption(caprice)), 'Ton caprice : Le refuge, vague 1');

  const session = new Session(42);
  const classic = session.game;
  classic.wave = 4;
  assert.equal(read(resumeCaption(classic)), 'Ta partie : Aventure classique, vague 5');
  session.restartEndless();
  const endless = session.game;
  endless.wave = 4;
  assert.equal(read(resumeCaption(endless)), 'Ta partie : Aventure sans fin, vague 5');

  await setLanguage('en');
  assert.equal(read(copy(resumeCaption(mission))), 'Your game: The Refuge, wave 1');
  assert.equal(read(copy(resumeCaption(endless))), 'Your game: Endless adventure, wave 5');
  assert.equal(
    read(copy(starTip(72.4, 2, false)!)),
    'Crystal dropped to 73%. Keep it at 90% or more for 3 stars.',
  );
  await setLanguage('fr');
});
