import { createHash } from 'node:crypto';
import { Game } from '../src/game.ts';
import { kinds } from '../src/data.ts';
import { allyExists } from '../src/balanceRevision.ts';
import type { BalanceRevision } from '../src/balanceRevision.ts';
import type { Kind } from '../src/data.ts';
import { MISSIONS, createMissionRun } from '../src/missions.ts';
import { capricesForMission } from '../src/caprices.ts';
import { decodeCheckpoint, encodeCheckpoint } from '../src/checkpoints.ts';
import { ENDLESS_RULES } from '../src/endless.ts';

// Parties entières jouées par un joueur automatique fixe. L'empreinte couvre tout l'état du
// jeu, pas après pas : déplacer du code dans `src/engine/` ne doit en changer aucune.
// Une empreinte qui change veut dire qu'une ancienne partie ne se rejoue plus pareil.
// The automatic player tries the allies in catalogue order. An ally of a later revision is
// left out of the older games' list: a longer list would change what they buy.
const allies = (revision: BalanceRevision) =>
  (Object.keys(kinds) as Kind[]).filter(
    (kind) =>
      kind !== 'hero' &&
      (revision >= 13 || (revision >= 7 ? allyExists(kind, 12) : allyExists(kind, 6))),
  );
const spots: [number, number][] = [];
for (let x = 624; x <= 972; x += 36) for (let y = 120; y <= 528; y += 36) spots.push([x, y]);

/** Twenty-five minutes of play: a game of twelve waves ends well before. */
const GAME_STEPS = 30 * 60 * 25;
/** An endless game goes on round after round: an hour of play, past two kings at least. */
const ENDLESS_STEPS = 30 * 60 * 60;

export function play(
  start: Game,
  salt: number,
  first?: Kind,
  seen?: Set<string>,
  limit = GAME_STEPS,
): string {
  let game = start;
  // `first`: the ally this player tries before the others, every time it buys.
  const order = allies(start.balanceRevision).sort(
    (a, b) => Number(b === first) - Number(a === first),
  );
  const hash = createHash('sha256');
  let steps = 0,
    buy = salt,
    spot = salt * 7;
  // The kings and the gifts of an endless game are kept out of its JSON: hashed beside it.
  const snap = () => {
    hash.update(JSON.stringify(game)).update(JSON.stringify(game.capriceKindsChosen));
    if (game.endless) hash.update(JSON.stringify({ kings: game.kings, boons: game.boons }));
  };
  while (game.status !== 'won' && game.status !== 'lost' && steps < limit) {
    if (game.status === 'preparing') {
      if (game.rewards.pending !== null) {
        // The endless adventure offers its own gifts; with the five places taken, a new
        // lasting gift is refused and this player leaves the offer.
        const offer = game.endless ? game.boonOffer : game.rewardOffer;
        if (salt % 3) {
          if (!game.chooseReward(offer[salt % 3]) && game.endless) game.skipReward();
        } else game.skipReward();
      }
      if (steps && salt % 2) game.trainHero(salt % 4 === 1 ? 'force' : 'guard');
      if (game.base < 70) game.repair();
      let tries = 0,
        bought = 0;
      // Until it has its `first` ally, this player saves its coins for it.
      const saving = () =>
        !!first && game.isUnlocked(first) && !game.units.some((u) => u.kind === first);
      while (tries < order.length * 2 && bought < 2 + (salt % 4)) {
        const kind = saving() ? first! : order[buy++ % order.length];
        tries++;
        for (let i = 0; i < spots.length; i++) {
          const [x, y] = spots[(spot + i * 5) % spots.length];
          if (game.recruit(kind, x, y)) {
            bought++;
            spot += 11;
            break;
          }
        }
      }
      if ((salt % 5 === 0 && game.wave === 2) || (first && game.wave === 9)) {
        // Aller-retour par la sauvegarde : le camp restauré doit rejouer pareil.
        const raw = encodeCheckpoint(game);
        const back = raw ? decodeCheckpoint(raw) : null;
        if (back) game = back;
      }
      snap();
      if (!game.startWave()) break;
    }
    game.step(1 / 30);
    steps++;
    if (seen) {
      for (const effect of game.effects) seen.add(effect.kind);
      if (game.enemies.some((e) => e.risen)) seen.add('risen');
    }
    if (steps % 90 === 30)
      game.offerFeast(Math.floor(steps / 90 + salt) % 3, salt % 2 ? 'lure' : 'sticky');
    if (steps % 400 === 200) game.encourage();
    if (steps % 250 === 100) {
      game.repair();
      const [x, y] = spots[spot++ % spots.length];
      game.recruit(order[buy++ % order.length], x, y);
    }
    if (steps % 45 === 0) snap();
  }
  snap();
  const kings = game.endless ? ` rois${game.kings}` : '';
  return `${game.status} w${game.wave}${kings} b${game.base} g${game.gold} k${game.kills} s${steps} ${hash.digest('hex').slice(0, 24)}`;
}

/** Every game of reference, by its name in the fixture; nothing is played before it is asked. */
export function games(): Record<string, () => string> {
  const out: Record<string, () => string> = {};
  out['classique r1'] = () => play(new Game(8919, undefined, undefined, 1), 1);
  out['classique r2'] = () => play(new Game(16838, undefined, undefined, 2), 5);
  // The same departure and the same player as the line above, under the third revision.
  out['classique r3'] = () => play(new Game(16838, undefined, undefined, 3), 5);
  // And under the fourth: the three newcomers are in its waves.
  out['classique r4'] = () => play(new Game(16838, undefined, undefined, 4), 5);
  // And under the fifth: the ninja snake comes back behind the ally that strikes it.
  out['classique r5'] = () => play(new Game(16838, undefined, undefined, 5), 5);
  // And under the sixth: the grasshopper snake leaps over the line once.
  out['classique r6'] = () => play(new Game(16838, undefined, undefined, 6), 5);
  // And under the seventh: the spinosaurus can be recruited from wave 8.
  out['classique r7'] = () => play(new Game(16838, undefined, undefined, 7), 5);
  // And under the ninth: the allies walk straight and help at the bridges.
  out['classique r9'] = () => play(new Game(16838, undefined, undefined, 9), 5);
  // And under the tenth: the allies a zombie snake has bitten may get up as snakes.
  out['classique r10'] = () => play(new Game(16838, undefined, undefined, 10), 5);
  // The levels of 18 December 2026: the same departure at Normal and at Difficile.
  out['classique r10 normal'] = () =>
    play(new Game(16838, undefined, undefined, 10, undefined, undefined, 1), 5);
  out['classique r10 difficile'] = () =>
    play(new Game(16838, undefined, undefined, 10, undefined, undefined, 2), 5);
  // And under the eleventh: every bitten ally that falls gets up, the zombie snake is sturdier.
  out['classique r11'] = () => play(new Game(16838, undefined, undefined, 11), 5);
  out['classique r11 difficile'] = () =>
    play(new Game(16838, undefined, undefined, 11, undefined, undefined, 2), 5);
  // And under the twelfth: the rhinoceros snake, once per wave from the eighth.
  out['classique r12'] = () => play(new Game(16838, undefined, undefined, 12), 5);
  out['classique r12 difficile'] = () =>
    play(new Game(16838, undefined, undefined, 12, undefined, undefined, 2), 5);
  // And under the thirteenth: the four creations of the child.
  out['classique r13'] = () => play(new Game(16838, undefined, undefined, 13), 5);
  out['classique r13 difficile'] = () =>
    play(new Game(16838, undefined, undefined, 13, undefined, undefined, 2), 5);
  // A player who recruits the spinosaurus first: its bite, its sail and its swims.
  out['classique r7 spinosaure'] = () =>
    play(new Game(16838, undefined, undefined, 7), 5, 'spinosaurus');
  out['classique sans règles tactiques'] = () =>
    play(new Game(57, { tacticalRulesEnabled: false }), 2);
  // The endless adventure, rules version 1 (26 November 2026): one game played on from its
  // seed until it falls, after three kings, with its gifts and four trips through the save.
  out['sans fin v1'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[1].balance, undefined, ENDLESS_RULES[1]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  // Version 2 (formula F1, 27 November 2026): the same departure and the same player; from
  // the second round the waves start from the seventh, the map keeps the wave of the round.
  out['sans fin v2'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[2].balance, undefined, ENDLESS_RULES[2]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  // Version 5: the zombie snake of the tenth revision.
  out['sans fin v5'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[5].balance, undefined, ENDLESS_RULES[5]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  // Version 6: the sturdier zombie snake of the eleventh revision.
  out['sans fin v6'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[6].balance, undefined, ENDLESS_RULES[6]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  // Version 7: the rhinoceros snake of the twelfth revision.
  out['sans fin v7'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[7].balance, undefined, ENDLESS_RULES[7]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  // Version 8: the four creations of the thirteenth revision.
  out['sans fin v8'] = () =>
    play(
      new Game(777, undefined, undefined, ENDLESS_RULES[8].balance, undefined, ENDLESS_RULES[8]),
      5,
      undefined,
      undefined,
      ENDLESS_STEPS,
    );
  for (const [rank, mission] of MISSIONS.entries()) {
    const n = rank + 1;
    out[`mission ${mission.id}`] = () =>
      play(
        new Game(
          1,
          undefined,
          createMissionRun(mission.id, 4242 + n * 101, null, n % 2 ? 2 : undefined),
        ),
        n,
      );
    for (const set of ['serpents', 'createur'] as const) {
      const caprice = capricesForMission(mission.id, set)[n % 3];
      const balance = (n + (set === 'createur' ? 1 : 0)) % 2 ? 2 : undefined;
      const run = {
        ...createMissionRun(mission.id, 9000 + n * 37, null, balance),
        caprice: caprice.id,
      };
      out[`défi ${caprice.id} r${balance ?? 1}`] = () => play(new Game(1, undefined, run), n + 3);
    }
  }
  // The second path rules (21 November 2026): the same departures of the second balance
  // revision, where an ally no longer stands against a rock.
  for (const [rank, mission] of MISSIONS.entries()) {
    const n = rank + 1;
    const run = createMissionRun(mission.id, 4242 + n * 101, null, 2, 2);
    out[`mission ${mission.id} chemins 2`] = () => play(new Game(1, undefined, run), n);
    const caprice = capricesForMission(mission.id, n % 2 ? 'serpents' : 'createur')[n % 3];
    out[`défi ${caprice.id} chemins 2`] = () =>
      play(
        new Game(1, undefined, {
          ...createMissionRun(mission.id, 9000 + n * 37, null, 2, 2),
          caprice: caprice.id,
        }),
        n + 3,
      );
  }
  // The rhinoceros and the zombie snakes (22 December 2026): new departures of the missions,
  // with the fourth path rules.
  for (const [rank, mission] of MISSIONS.entries()) {
    const n = rank + 1;
    const run = createMissionRun(mission.id, 4242 + n * 101, null, 2, 4, 'both');
    out[`mission ${mission.id} rhinocéros et zombie`] = () => play(new Game(1, undefined, run), n);
  }
  return out;
}

/** An hour of play, as long as all the others together: it has its own test file. */
export const LONGEST = 'sans fin v5';
