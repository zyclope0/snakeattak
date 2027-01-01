import test from 'node:test';
import assert from 'node:assert/strict';
import { waveStats } from '../src/data.ts';
import { enemies } from '../src/enemies.ts';
import { flyingVariant } from '../src/flying.ts';
import { CRYSTAL_X } from '../src/boardLandmarks.ts';
import { hitEnemy, enemyPace, TELEPORT_CRYSTAL_GAP } from '../src/engine/damage.ts';
import { CHARGE_LIMIT_X, RHINO_CHARGE, rhinoTurn } from '../src/engine/rhino.ts';
import { followRoute } from '../src/engine/movement.ts';
import { spawnSnake } from '../src/engine/spawning.ts';
import { addAlly } from '../src/engine/state.ts';
import type { Entity } from '../src/engine/state.ts';
import { Game } from '../src/game.ts';

// The rhinoceros snake of the child (21 December 2026, « On peut pas l’arrêter. »). The rules
// chosen with the family are in `src/engine/rhino.ts`; the numbers below are retyped on purpose.
const MIDDLE = 324;
const DT = 1 / 60;
const PACE = waveStats(7).speed;

function camp() {
  const game = new Game(7);
  game.wave = 7;
  game.status = 'fighting';
  game.units = [];
  return game;
}
/** Runs the rhinoceros turn until its charge is over; the seconds it took. */
function runCharge(game: Game, rhino: Entity) {
  let time = 0;
  while (rhinoTurn(game, rhino, PACE, DT) && rhino.rush) time += DT;
  return time;
}

test('il a la vie d’un serpent simple, marche à moitié de son pas et a une seule charge', () => {
  const game = camp();
  const rhino = spawnSnake(game, 300, MIDDLE, 1, 100, false, 'rhino');
  assert.equal(rhino.hp, spawnSnake(game, 300, MIDDLE, 1, 100, false, 'normal').hp);
  assert.equal(enemyPace(game, rhino), 0.5);
  assert.equal(rhino.horns, 1);
  assert.equal(spawnSnake(game, 300, MIDDLE, 1, 100, true, 'rhino').horns, undefined);
  // It never becomes a flying snake.
  assert.equal(flyingVariant('rhino', 9, 4), 'rhino');
  assert.equal(enemies.rhino.damage, 1);
});

test('une palissade seule ne déclenche rien ; trop loin, derrière ou deux voies plus loin non plus', () => {
  const game = camp();
  const rhino = spawnSnake(game, 400, MIDDLE, 1, 100, false, 'rhino');
  addAlly(game, 'wall', 470, MIDDLE);
  addAlly(game, 'club', 400 + 185, MIDDLE);
  addAlly(game, 'club', 340, MIDDLE);
  assert.equal(rhinoTurn(game, rhino, PACE, DT), false);
  assert.equal(rhino.horns, 1, 'il garde sa charge');
  const far = camp();
  const top = spawnSnake(far, 400, 180, 0, 100, false, 'rhino');
  addAlly(far, 'club', 460, 468);
  assert.equal(rhinoTurn(far, top, PACE, DT), false);
  // The next lane is within reach: diagonally, from the middle lane to the bottom one.
  const near = camp();
  const middle = spawnSnake(near, 400, MIDDLE, 1, 100, false, 'rhino');
  addAlly(near, 'club', 460, 468);
  assert.equal(rhinoTurn(near, middle, PACE, DT), true);
});

test('il s’enroule une seconde, vulnérable, puis fonce, invincible, sans mordre ni le cristal', () => {
  const game = camp();
  const rhino = spawnSnake(game, 400, MIDDLE, 1, 100, false, 'rhino');
  const club = addAlly(game, 'club', 520, MIDDLE);
  const archer = addAlly(game, 'archer', 2000, 2000);
  const x = rhino.x;
  for (let t = 0; t < 59; t++) assert.ok(rhinoTurn(game, rhino, PACE, DT));
  assert.equal(rhino.x, x, 'immobile pendant la préparation');
  assert.equal(rhino.horns, 0);
  hitEnemy(game, archer, rhino, 10);
  assert.equal(rhino.hp, 90, 'blessé pendant la préparation');
  rhinoTurn(game, rhino, PACE, DT);
  rhinoTurn(game, rhino, PACE, DT);
  assert.ok(rhino.x > x, 'la charge part après une seconde');
  hitEnemy(game, archer, rhino, 10);
  assert.equal(rhino.hp, 90, 'invincible pendant la charge');
  const base = game.base;
  runCharge(game, rhino);
  assert.equal(club.hp, 140 - 105);
  assert.equal(game.base, base);
  // It stops a little past the spot and never charges again.
  assert.ok(Math.abs(rhino.x - (520 + RHINO_CHARGE.beyond)) < 0.5, `${rhino.x}`);
  assert.equal(rhino.rush, undefined);
  addAlly(game, 'club', rhino.x + 60, MIDDLE);
  assert.equal(rhinoTurn(game, rhino, PACE, DT), false);
  hitEnemy(game, archer, rhino, 10);
  assert.equal(rhino.hp, 80, 'de nouveau vulnérable');
});

test('l’ovale frappe chaque allié une fois, protections comprises, et laisse la palissade intacte', () => {
  const game = camp();
  const rhino = spawnSnake(game, 380, MIDDLE, 1, 100, false, 'rhino');
  const wall = addAlly(game, 'wall', 440, MIDDLE);
  const club = addAlly(game, 'club', 520, MIDDLE);
  const shield = addAlly(game, 'shield', 500, MIDDLE + 20);
  const aside = addAlly(game, 'club', 500, MIDDLE + 60);
  const wallHp = wall.hp,
    shieldHp = shield.hp;
  runCharge(game, rhino);
  assert.equal(wall.hp, wallHp, 'il traverse la palissade sans l’abîmer');
  assert.equal(club.hp, 35);
  assert.equal(shieldHp - shield.hp, 63, 'le bouclier réduit le coup de 40 %');
  assert.equal(aside.hp, 140, 'hors de l’ovale, rien');
});

test('il vise le mieux entouré, puis le plus près, et garde sa destination si la cible bouge', () => {
  const game = camp();
  const rhino = spawnSnake(game, 400, MIDDLE, 1, 100, false, 'rhino');
  const near = addAlly(game, 'club', 470, MIDDLE);
  const crowded = addAlly(game, 'club', 575, MIDDLE);
  addAlly(game, 'archer', 610, MIDDLE + 16);
  addAlly(game, 'medic', 600, MIDDLE - 20);
  rhinoTurn(game, rhino, PACE, DT);
  const end = rhino.rush!.path.at(-1)!;
  assert.ok(end.x > crowded.x, 'il fonce vers le groupe');
  crowded.x = 300;
  crowded.hp = 0;
  runCharge(game, rhino);
  assert.ok(rhino.x > 575, 'la destination ne suit pas la cible');
  assert.equal(near.hp, 35, 'le premier sur le trajet est touché aussi');
});

test('la charge s’arrête toujours avant le cristal', () => {
  const game = camp();
  const rhino = spawnSnake(game, 850, MIDDLE, 1, 100, false, 'rhino');
  addAlly(game, 'club', 935, MIDDLE);
  const base = game.base;
  runCharge(game, rhino);
  assert.ok(rhino.x <= CHARGE_LIMIT_X + 1e-9, `${rhino.x}`);
  assert.equal(CHARGE_LIMIT_X, CRYSTAL_X - TELEPORT_CRYSTAL_GAP);
  assert.equal(game.base, base);
});

test('mort pendant la préparation, il ne fonce pas', () => {
  const game = camp();
  const rhino = spawnSnake(game, 400, MIDDLE, 1, 100, false, 'rhino');
  const club = addAlly(game, 'club', 520, MIDDLE);
  rhinoTurn(game, rhino, PACE, DT);
  hitEnemy(game, club, rhino, 1000);
  assert.ok(rhino.hp <= 0);
  for (let t = 0; t < 60; t++) game.step(DT);
  assert.equal(club.hp, 140);
});

test('la charge n’est pas une morsure : la carapace d’un caprice ne la renforce pas', () => {
  const game = camp();
  Object.defineProperty(game, 'caprice', { value: { ...game.caprice, shellBite: 2 } });
  const rhino = spawnSnake(game, 400, MIDDLE, 1, 100, false, 'rhino');
  rhino.shell = true;
  const club = addAlly(game, 'club', 520, MIDDLE);
  runCharge(game, rhino);
  assert.equal(club.hp, 35);
});

// Found in the 0.44.0: no path left the grid cell where a charge had ended, the wave never did.
test('arrêté contre un rocher, il repart', () => {
  const game = new Game(7, undefined, undefined, 12);
  game.wave = 9;
  game.status = 'fighting';
  game.units = [];
  const rhino = spawnSnake(game, 749.0954300726484, 477.41566281373684, 2, 100, false, 'rhino');
  rhino.horns = 0;
  const from = { x: rhino.x, y: rhino.y };
  for (let i = 0; i < 120; i++) followRoute(game, rhino, PACE, 1 / 30);
  assert.ok(Math.hypot(rhino.x - from.x, rhino.y - from.y) > 40);
});
