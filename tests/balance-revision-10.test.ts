import test from 'node:test';
import assert from 'node:assert/strict';
import { zombieRule } from '../src/balanceRevision.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { waveStats } from '../src/data.ts';
import type { Kind } from '../src/data.ts';
import { decodeDeparture, departureForGame, encodeDeparture } from '../src/departures.ts';
import { enemies } from '../src/enemies.ts';
import type { EnemyKind } from '../src/enemies.ts';
import { damageAlly } from '../src/engine/damage.ts';
import { collectFallen } from '../src/engine/outcome.ts';
import { addAlly, createEntity } from '../src/engine/state.ts';
import { standable } from '../src/engine/field.ts';
import { markBite, raiseZombies, tendZombies, ZOMBIE_OF } from '../src/engine/zombie.ts';
import { flyingVariant } from '../src/flying.ts';
import { Game } from '../src/game.ts';
import { nextSeed, seedShare } from '../src/seededRandom.ts';
import { variantFor } from '../src/waves.ts';

// Tenth balance revision, 17 December 2026: the child's zombie snake « qui transforme nos
// alliés ». Every number below is retyped on purpose from the design the parent approved.
const classic = (revision: 9 | 10 = 10, seed = 7) => new Game(seed, undefined, undefined, revision);
const seedWhere = (accept: (share: number) => boolean) => {
  let seed = 1;
  while (!accept(seedShare(nextSeed(seed)))) seed++;
  return seed;
};
const RISES = seedWhere((share) => share > 0.4 && share < 0.5);
const STAYS = seedWhere((share) => share >= 0.5 && share < 0.6);

/** Wave 7 under way with one ally, one zombie snake and nothing else. */
function stage(kind: Kind = 'club', x = 700, y = 324, revision: 9 | 10 = 10) {
  const game = classic(revision);
  game.wave = 7;
  game.status = 'fighting';
  game.units = [];
  const ally = addAlly(game, kind, x, y);
  const zombie = snake(game, 'zombie', x - 30, y);
  return { game, ally, zombie };
}
function snake(game: Game, variant: EnemyKind, x: number, y = 324, hp = 100) {
  const e = createEntity(game, 'snake', x, y, hp);
  e.variant = variant;
  game.enemies.push(e);
  return e;
}
/** The bitten ally falls now, with a draw known in advance. */
function fall(game: Game, seed: number) {
  for (const u of game.units) u.hp = 0;
  game.rng = seed;
  collectFallen(game);
}
const wait = (game: Game, seconds: number) => {
  for (let i = 0; i < Math.round(seconds * 30); i++) raiseZombies(game, 1 / 30);
};

test('la révision 10 ne change que les places du serpent zombie', () => {
  assert.deepEqual(zombieRule(10), {
    chance: 0.5,
    hp: 1.5,
    riseIn: 2.5,
    crystalGap: 60,
    heal: 20,
    healEvery: 3,
    healRange: 110,
  });
  assert.equal(zombieRule(9), null);
  const { hp, speed, damage } = enemies.zombie;
  assert.deepEqual([hp, speed, damage], [1.5, 0.75, 1.5]);
  const places: Record<number, number[]> = {
    5: [5],
    6: [5],
    7: [5],
    8: [5, 11],
    9: [8, 15],
    10: [1, 14, 15],
    11: [1, 15, 16],
    12: [14, 15, 19],
  };
  for (let wave = 1; wave <= 12; wave++) {
    const found: number[] = [];
    for (let index = 0; index < 40; index++) {
      const before = variantFor(wave, index, 9);
      const after = variantFor(wave, index, 10);
      if (before === after) continue;
      found.push(index);
      assert.equal(after, 'zombie');
      assert.ok(['normal', 'runner', 'armored', 'spring'].includes(before), `${wave}/${index}`);
      assert.equal(flyingVariant(before, wave, index), before, 'les volants gardent leur place');
      assert.equal(flyingVariant(after, wave, index), 'zombie');
    }
    assert.deepEqual(found, places[wave] ?? [], `vague ${wave}`);
    const count = waveStats(wave).count;
    assert.ok(found.every((index) => index <= count && (wave < 12 || index > 4)));
  }
});

test('seule la morsure du serpent zombie marque un allié, et un soin la guérit', () => {
  const { game, ally, zombie } = stage();
  const plain = snake(game, 'normal', 680);
  damageAlly(game, plain, ally, 1, false);
  assert.equal(ally.bitten, undefined);
  damageAlly(game, zombie, ally, 1, false);
  assert.equal(ally.bitten, true);
  // A nurse beside it: its bandage takes the mark away, a new bite brings it back.
  addAlly(game, 'nurse', 720, 324);
  game.enemies = [snake(game, 'normal', 108)];
  for (let i = 0; i < 30 * 6 && ally.bitten; i++) game.step(1 / 30);
  assert.equal(ally.bitten, undefined);
  damageAlly(game, zombie, ally, 1, false);
  assert.equal(ally.bitten, true);
});

test('un allié mordu qui tombe se relève une fois sur deux, 2,5 secondes plus tard', () => {
  const up = stage('archer');
  markBite(up.zombie, up.ally);
  fall(up.game, RISES);
  assert.equal(up.game.units.length, 0);
  assert.equal(up.game.rising.length, 1);
  up.game.enemies = [];
  wait(up.game, 2.4);
  assert.equal(up.game.enemies.length, 0);
  wait(up.game, 0.2);
  const [risen] = up.game.enemies;
  assert.deepEqual([risen.variant, risen.x, risen.y, risen.lane], ['spitter', 700, 324, 1]);
  assert.equal(risen.risen, true);
  const life = up.game.strengthen(waveStats(7)).hp * enemies.spitter.hp;
  assert.equal(risen.maxHp, life);
  assert.equal(up.game.rising.length, 0);

  const down = stage('archer');
  markBite(down.zombie, down.ally);
  fall(down.game, STAYS);
  assert.equal(down.game.rising.length, 0);
});

test('sans morsure, héros, palissade ou révision 9 : aucun tirage, personne ne se relève', () => {
  for (const [kind, revision, bite] of [
    ['club', 10, false],
    ['hero', 10, true],
    ['wall', 10, true],
    ['club', 9, true],
  ] as const) {
    const { game, ally, zombie } = stage(kind, 700, 324, revision);
    if (bite) damageAlly(game, zombie, ally, 1, false);
    fall(game, RISES);
    assert.equal(game.rising.length, 0, kind);
    assert.equal(game.rng, RISES, `${kind} : aucun tirage`);
  }
});

test('chaque allié garde son rôle', () => {
  const table: Record<string, Kind[]> = {
    spitter: ['archer', 'dragon'],
    shadow: ['ninja'],
    runner: ['raptor', 'cavalry'],
    armored: ['shield', 'knight', 'mutantRock', 'triceratops', 'stegosaurus'],
    fang: ['bat', 'twohead', 'dino', 'trex', 'spinosaurus', 'diplodocus'],
    clockwork: ['tank'],
    spring: ['mutantStretch'],
    courtHealer: ['medic', 'nurse'],
    normal: ['club'],
  };
  const listed = Object.entries(table).flatMap(([variant, kinds]) =>
    kinds.map((kind) => [kind, variant]),
  );
  assert.deepEqual(Object.fromEntries(listed), { ...ZOMBIE_OF });
});

test('un allié transformé ne contamine personne', () => {
  const { game, ally, zombie } = stage();
  markBite(zombie, ally);
  fall(game, RISES);
  game.enemies = [];
  wait(game, 2.6);
  const friend = addAlly(game, 'archer', 710, 324);
  damageAlly(game, game.enemies[0], friend, 1, false);
  assert.equal(friend.bitten, undefined);
});

test('la riposte d’un cobra compte aussi : qui donne le dernier coup n’importe pas', () => {
  const { game, ally, zombie } = stage('club', 700);
  markBite(zombie, ally);
  ally.hp = 1;
  ally.cool = 0;
  game.enemies = [snake(game, 'royal', 690, 324, 1)];
  game.rng = RISES;
  for (let i = 0; i < 60 && game.units.length; i++) game.step(1 / 30);
  assert.equal(game.units.length, 0);
  assert.equal(game.rising.length, 1);
});

test('la vague attend le réveil ; un camp perdu n’en voit aucun', () => {
  const { game, ally, zombie } = stage();
  markBite(zombie, ally);
  addAlly(game, 'archer', 900, 500);
  game.remaining = 0;
  game.eggs = [];
  ally.hp = 0;
  game.enemies = [];
  game.rng = RISES;
  collectFallen(game);
  assert.equal(game.rising.length, 1);
  game.step(1 / 30);
  assert.equal(game.status, 'fighting');
  for (let i = 0; i < 80; i++) game.step(1 / 30);
  assert.equal(game.enemies.length, 1);
  game.rising.push({ id: 1, kind: 'club', x: 700, y: 324, riseIn: 2 });
  game.base = 0;
  game.step(1 / 30);
  assert.equal(game.status, 'lost');
  assert.equal(game.rising.length, 0);
});

test('les morsures s’effacent à la fin de la vague', () => {
  const { game, ally, zombie } = stage();
  markBite(zombie, ally);
  game.remaining = 0;
  game.eggs = [];
  game.enemies = [];
  game.step(1 / 30);
  assert.equal(game.status, 'preparing');
  assert.equal(ally.bitten, undefined);
});

test('il se lève loin du cristal, hors de la rivière et des rochers', () => {
  const places: [number, number][] = [
    [984, 324],
    [960, 500],
    [520, 250],
    [540, 400],
  ];
  const { level } = classic();
  for (const rock of level.rocks) places.push([rock.x, rock.y]);
  for (const [x, y] of places) {
    const { game, ally, zombie } = stage('spinosaurus', x, y);
    markBite(zombie, ally);
    fall(game, RISES);
    game.enemies = [];
    wait(game, 2.6);
    const [risen] = game.enemies;
    assert.ok(risen.x <= 940, `${x},${y} → ${risen.x}`);
    assert.ok(
      standable(risen.x, risen.y, game.level, game.hypot),
      `${x},${y} → ${risen.x},${risen.y}`,
    );
  }
});

test('le soigneur zombie rend 20 PV toutes les 3 secondes, jamais au roi ni à sa cour', () => {
  const { game } = stage();
  game.enemies = [];
  const healer = snake(game, 'courtHealer', 700);
  healer.risen = true;
  const far = snake(game, 'normal', 811);
  const near = snake(game, 'normal', 800);
  const king = snake(game, 'normal', 705);
  king.boss = true;
  const guard = snake(game, 'armored', 706);
  guard.court = { bossId: king.id, role: 'guard', charges: 0, cool: 0 };
  const plate = snake(game, 'clockwork', 707);
  for (const e of [far, near, king, guard, plate]) e.hp = 40;
  tendZombies(game, 1 / 30);
  assert.deepEqual(
    [far, near, king, guard, plate].map((e) => e.hp),
    [40, 60, 40, 40, 40],
  );
  for (let i = 0; i < 88; i++) tendZombies(game, 1 / 30);
  assert.equal(near.hp, 60);
  for (let i = 0; i < 4; i++) tendZombies(game, 1 / 30);
  assert.equal(near.hp, 80);
  // The healer of the king's own court is not one of them.
  delete healer.risen;
  for (let i = 0; i < 200; i++) tendZombies(game, 1 / 30);
  assert.equal(near.hp, 80);
});

test('code de départ AVENTURE-E et sauvegarde de version 21 pour la révision 10', () => {
  const game = classic(10, 2026);
  game.initialSeed = 2026;
  const code = encodeDeparture(departureForGame(game)!);
  assert.match(code, /^AVENTURE-E-/);
  const decoded = decodeDeparture(code);
  assert.ok(decoded.ok);
  assert.deepEqual({ ...decoded.departure }, { kind: 'classic', seed: 2026, balance: 10 });
  const raw = encodeCheckpoint(game)!;
  assert.equal(JSON.parse(raw).version, 21);
  assert.equal(decodeCheckpoint(raw)!.balanceRevision, 10);
  assert.equal(JSON.parse(encodeCheckpoint(classic(9, 2026))!).version, 19);
});
