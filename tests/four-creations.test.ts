import test from 'node:test';
import assert from 'node:assert/strict';
import { LANES } from '../src/ai.ts';
import { waveStats } from '../src/data.ts';
import { updateAllies } from '../src/engine/allies.ts';
import { damageAlly, enemyPace } from '../src/engine/damage.ts';
import { tickBosses } from '../src/engine/court.ts';
import { updateConfusion, updateEnemies } from '../src/engine/enemyTurn.ts';
import { followRoute } from '../src/engine/movement.ts';
import { spawnSnake } from '../src/engine/spawning.ts';
import { addAlly } from '../src/engine/state.ts';
import type { Entity } from '../src/engine/state.ts';
import { Game } from '../src/game.ts';
import { encounterReadout } from '../src/render/encounterReadout.ts';

// The four creations of the child (answers of 1 January 2027). The numbers below are the rules
// agreed with the parent, retyped on purpose.
const MIDDLE = 324;
const DT = 1 / 30;
function camp() {
  const game = new Game(7, undefined, undefined, 13);
  game.wave = 9;
  game.status = 'fighting';
  game.units = [];
  return game;
}
/** Only what the snakes have put in the allies' blood and heads: nobody moves or strikes. */
const wait = (game: Game, seconds: number) => {
  for (let t = 0; t < seconds - 1e-9; t += DT) updateConfusion(game, DT);
};
const allies = (game: Game, seconds: number) => {
  for (let t = 0; t < seconds; t += DT) {
    updateConfusion(game, DT);
    updateAllies(game, DT);
  }
};
const snake = (game: Game, x: number, variant: 'poison' | 'hypnotist' | 'walker' | 'normal') =>
  spawnSnake(game, x, MIDDLE, 1, 1000, false, variant);

test('le poison retire 4 PV toutes les 2 secondes, même quand le serpent est tombé', () => {
  const game = camp();
  const biter = snake(game, 600, 'poison');
  const friend = addAlly(game, 'club', 640, MIDDLE);
  damageAlly(game, biter, friend, 5, false);
  game.enemies = [];
  const hurt = friend.hp;
  wait(game, 1.9);
  assert.equal(friend.hp, hurt);
  wait(game, 0.2);
  assert.equal(friend.hp, hurt - 4);
  // A second bite does not make it hurt faster.
  damageAlly(game, biter, friend, 0, false);
  wait(game, 4);
  assert.equal(friend.hp, hurt - 12);
});

test('deux soins enlèvent le poison ; une nouvelle morsure en redemande deux', () => {
  const game = camp();
  const biter = snake(game, 600, 'poison');
  const friend = addAlly(game, 'club', 900, MIDDLE);
  const nurse = addAlly(game, 'nurse', 930, MIDDLE);
  damageAlly(game, biter, friend, 50, false);
  game.enemies = [];
  const heal = () => {
    nurse.cool = 0;
    updateAllies(game, DT);
  };
  heal();
  assert.equal(friend.venom?.heals, 1);
  damageAlly(game, biter, friend, 5, false);
  assert.equal(friend.venom?.heals, 2);
  heal();
  heal();
  assert.equal(friend.venom, undefined);
});

test('ni la palissade ni la morsure d’un autre serpent n’empoisonnent ; la fin de vague guérit', () => {
  const game = camp();
  const wall = addAlly(game, 'wall', 640, MIDDLE);
  const friend = addAlly(game, 'club', 700, MIDDLE);
  damageAlly(game, snake(game, 600, 'poison'), wall, 5, false);
  damageAlly(game, snake(game, 600, 'normal'), friend, 5, false);
  assert.equal(wall.venom, undefined);
  assert.equal(friend.venom, undefined);
  damageAlly(game, game.enemies[0], friend, 5, false);
  assert.ok(friend.venom);
  game.enemies = [];
  game.remaining = 0;
  game.eggs = [];
  for (let i = 0; i < 90 && game.status === 'fighting'; i++) game.step(DT);
  assert.notEqual(game.status, 'fighting');
  assert.equal(game.units.find((u) => u.id === friend.id)?.venom, undefined);
});

test('l’hypnotiseur prend l’allié le plus proche, un seul, et jamais un dinosaure ni une machine', () => {
  const game = camp();
  snake(game, 600, 'hypnotist');
  for (const [kind, x] of [
    ['trex', 610],
    ['diplodocus', 615],
    ['dino', 620],
    ['tank', 625],
    ['wall', 630],
  ] as const)
    addAlly(game, kind, x, MIDDLE);
  wait(game, 1);
  assert.ok(game.units.every((u) => u.hypnotisedBy === undefined));
  const near = addAlly(game, 'club', 660, MIDDLE);
  const second = addAlly(game, 'archer', 690, MIDDLE);
  const far = addAlly(game, 'club', 760, MIDDLE);
  wait(game, 1);
  assert.equal(near.hypnotisedBy, game.enemies[0].id);
  assert.equal(second.hypnotisedBy, undefined);
  assert.equal(far.hypnotisedBy, undefined);
  assert.equal(encounterReadout(game).confusion?.label, '1 allié hypnotisé');
});

test('l’allié hypnotisé attaque son ami ; le serpent tombé, il est libre et son regard attend 5 s', () => {
  const game = camp();
  const hypnotist = snake(game, 600, 'hypnotist');
  const victim = addAlly(game, 'club', 650, MIDDLE);
  const friend = addAlly(game, 'wall', 700, MIDDLE);
  const club = addAlly(game, 'trex', 690, MIDDLE);
  const before = club.hp;
  allies(game, 1);
  assert.ok(club.hp < before, 'l’ami est frappé');
  assert.equal(friend.hp, friend.maxHp, 'la palissade est laissée');
  hypnotist.hp = 0;
  updateConfusion(game, DT);
  assert.equal(victim.hypnotisedBy, undefined);
  // Its first victim has fallen: five seconds before the next one.
  const other = camp();
  snake(other, 600, 'hypnotist');
  const first = addAlly(other, 'club', 650, MIDDLE);
  wait(other, 0.1);
  first.hp = 0;
  other.units = [];
  const next = addAlly(other, 'club', 650, MIDDLE);
  wait(other, 4.8);
  assert.equal(next.hypnotisedBy, undefined);
  wait(other, 0.4);
  assert.equal(next.hypnotisedBy, other.enemies[0].id);
});

test('une victime qui tombe aussitôt prise fait quand même attendre le regard 5 s', () => {
  const game = camp();
  snake(game, 600, 'hypnotist');
  const victim = addAlly(game, 'club', 650, MIDDLE);
  const next = addAlly(game, 'club', 700, MIDDLE);
  updateConfusion(game, DT);
  assert.ok(victim.hypnotisedBy !== undefined);
  victim.hp = 0;
  wait(game, 4.8);
  assert.equal(next.hypnotisedBy, undefined);
  wait(game, 0.4);
  assert.ok(next.hypnotisedBy !== undefined);
});

test('un soigneur hypnotisé ne soigne plus et ne blesse personne', () => {
  const game = camp();
  snake(game, 600, 'hypnotist').hp = 1e6;
  const nurse = addAlly(game, 'nurse', 650, MIDDLE);
  const friend = addAlly(game, 'trex', 690, MIDDLE);
  friend.hp = 100;
  friend.cool = 99;
  allies(game, 1);
  assert.ok(nurse.hypnotisedBy !== undefined);
  assert.equal(friend.hp, 100);
});

test('les amis visent l’hypnotiseur avant un serpent plus proche', () => {
  const game = camp();
  const close = snake(game, 860, 'normal');
  const hypnotist = snake(game, 800, 'hypnotist');
  const archer = addAlly(game, 'archer', 940, MIDDLE);
  allies(game, 0.1);
  assert.equal(archer.targetId, hypnotist.id);
  assert.notEqual(archer.targetId, close.id);
});

test('le marcheur va deux fois plus vite et rejoint la voie la moins gardée à travers le terrain', () => {
  const game = camp();
  const walk = (...guarded: number[]): Entity => {
    game.units = [];
    game.enemies = [];
    const walker = snake(game, 400, 'walker');
    assert.equal(enemyPace(game, walker), 2 * enemyPace(game, snake(game, 300, 'normal')));
    for (const lane of guarded) for (const x of [880, 920]) addAlly(game, 'trex', x, LANES[lane]);
    for (let t = 0; t < 4; t += DT) followRoute(game, walker, waveStats(9).speed * 2, DT);
    return walker;
  };
  assert.equal(walk(1, 2).lane, 0);
  assert.equal(walk(0, 2).lane, 1, 'sa voie est la moins gardée : il y reste');
});

test('le Diplodocus touche les volants, moitié plus fort que les autres serpents', () => {
  const blow = (variant: 'normal' | 'flying') => {
    const game = camp();
    const target = spawnSnake(game, 870, MIDDLE, 1, 1000, false, variant);
    const neck = addAlly(game, 'diplodocus', 930, MIDDLE);
    const before = target.hp;
    for (let i = 0; i < 60 && target.hp === before; i++) updateAllies(game, DT);
    assert.equal(neck.state, 'attack');
    return before - target.hp;
  };
  assert.equal(blow('normal'), 64);
  assert.equal(blow('flying'), 96);
});

test('aucun serpent ne blesse un allié hypnotisé : ni morsure, ni charge, ni garde, ni crachat du roi', () => {
  const attacks: Record<string, (game: Game) => void> = {
    morsure: (game) => void spawnSnake(game, 830, MIDDLE, 1, 1000, false, 'normal'),
    charge: (game) => void spawnSnake(game, 750, MIDDLE, 1, 1000, false, 'rhino'),
    garde: (game) => {
      const king = spawnSnake(game, 700, MIDDLE, 1, 1000, true);
      const guard = spawnSnake(game, 830, MIDDLE, 1, 1000, false, 'normal');
      guard.court = { role: 'guard', bossId: king.id } as NonNullable<Entity['court']>;
    },
    crachat: (game) => void spawnSnake(game, 700, MIDDLE, 1, 1000, true),
  };
  for (const [name, attack] of Object.entries(attacks)) {
    const hurt = (hypnotised: boolean) => {
      const game = camp();
      const ally = addAlly(game, 'club', 850, MIDDLE);
      ally.hp = ally.maxHp = 1000;
      if (hypnotised) {
        const gaze = snake(game, 300, 'hypnotist');
        ally.hypnotisedBy = gaze.id;
      }
      attack(game);
      for (let t = 0; t < 4; t += DT) {
        tickBosses(game, DT);
        updateEnemies(game, DT, waveStats(9));
      }
      return 1000 - ally.hp;
    };
    assert.ok(hurt(false) > 0, `${name} : blesse un allié libre`);
    assert.equal(hurt(true), 0, `${name} : laisse l’allié hypnotisé`);
  }
});
