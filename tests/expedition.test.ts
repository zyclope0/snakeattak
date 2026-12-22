import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.webp') || url.includes('.mp3'))
      return { format: 'module', source: 'export default "x";', shortCircuit: true };
    return nextLoad(url, context);
  },
});
const X = await import('../src/expedition.ts');
const { kinds } = await import('../src/data.ts');
const { Game } = await import('../src/game.ts');
const { blocked } = await import('../src/navigation.ts');
const { moveUnit } = await import('../src/engine/movement.ts');
const { waveThreats } = await import('../src/ui/threatPreview.ts');

const SEED = 4242;
const plan = X.planExpedition(SEED)!;

/** Wins the battle that waits, as if every snake had fallen: the camp is kept as it stands. */
function win(state: ReturnType<typeof X.startExpedition>, path?: 'calm' | 'brave') {
  const game = X.createExpeditionGame(plan, state!, path)!;
  assert.ok(game, 'a game for the battle');
  game.status = 'won';
  return { game, next: X.winBattle(plan, state!, game, path) };
}

test('trois tableaux de sept pas : première mission, chemins, haltes, gardien', () => {
  assert.equal(plan.tableaux.length, 3);
  for (const tableau of plan.tableaux) {
    assert.deepEqual(
      tableau.map((s) => s.kind),
      ['battle', 'fork', 'halt', 'fork', 'fork', 'halt', 'battle'],
    );
    const guardian = tableau.at(-1)!;
    assert.ok(guardian.kind === 'battle' && guardian.battle.king, 'a guardian closes it');
    for (const step of tableau)
      if (step.kind === 'halt') assert.notEqual(step.halts[0], step.halts[1]);
  }
  const last = plan.tableaux[2].at(-1)!;
  assert.ok(last.kind === 'battle' && last.battle.court, 'King Snake comes with his court');
  // The same seed draws the same expedition: a code shares it.
  assert.deepEqual(X.planExpedition(SEED), plan);
  assert.notDeepEqual(X.planExpedition(SEED + 1), plan);
  assert.equal(X.planExpedition(-1), null);
});

test('le camp suit l’enfant dans un tableau : alliés debout, pièces, cristal', () => {
  const start = X.startExpedition(SEED)!;
  const { game, next } = win(start);
  assert.ok(next);
  assert.equal(next.pending?.kind, 'gift');
  assert.equal(next.camp!.units.length, game.units.length);
  const after = X.skipGift(next)!;
  const second = X.createExpeditionGame(plan, after, 'calm')!;
  assert.deepEqual(
    second.units.map((u) => u.kind).sort(),
    game.units.map((u) => u.kind).sort(),
    'the same allies',
  );
  assert.equal(second.gold, next.camp!.gold + X.tuningOf(after).stipend);
  // A battle lost changes nothing: it is tried again from the same camp.
  const lost = X.createExpeditionGame(plan, after, 'calm')!;
  lost.status = 'lost';
  assert.equal(X.winBattle(plan, after, lost, 'calm'), null);
});

test('un allié tombé ne revient pas', () => {
  const start = X.startExpedition(SEED)!;
  const game = X.createExpeditionGame(plan, start)!;
  game.units = game.units.filter((u) => u.kind !== 'hero');
  game.status = 'won';
  const next = X.skipGift(X.winBattle(plan, start, game)!)!;
  const second = X.createExpeditionGame(plan, next, 'brave')!;
  assert.ok(!second.units.some((u) => u.kind === 'hero'), 'the hero stays fallen');
});

test('chemin brave : le cadeau rare arrive au niveau 2 ; une relance, une seule', () => {
  let state = X.skipGift(win(X.startExpedition(SEED)!).next!)!;
  state = win(state, 'brave').next!;
  assert.deepEqual(state.pending, { kind: 'gift', rare: true, rerolled: false });
  const first = X.giftOffer(state);
  const rerolled = X.rerollGifts(state)!;
  assert.notDeepEqual(X.giftOffer(rerolled), first);
  assert.equal(X.rerollGifts(rerolled), null, 'one reroll');
  const lasting = X.giftOffer(rerolled).find(
    (id) => id !== 'pieces' && !id.startsWith('renfort') && id !== 'cristal',
  );
  if (lasting) {
    const taken = X.chooseGift(rerolled, lasting)!;
    assert.equal(taken.boons.find((b) => b.id === lasting)!.level, 2);
  }
});

test('les haltes : feu de camp, roulotte, œuf', () => {
  let state = X.skipGift(win(X.startExpedition(SEED)!).next!)!;
  state = X.skipGift(win(state, 'calm').next!)!;
  assert.equal(plan.tableaux[0][state.step].kind, 'halt');
  const halts = (plan.tableaux[0][state.step] as { halts: readonly string[] }).halts;
  const hurt = { ...state, camp: { ...state.camp!, base: 30 } };
  const feu = halts.indexOf('feu');
  if (feu >= 0) {
    const rested = X.chooseHalt(plan, hurt, feu as 0 | 1)!;
    assert.equal(rested.camp!.base, 30 + X.tuningOf(hurt).campfire.crystal);
    for (const u of rested.camp!.units) assert.ok(u.hp <= kinds[u.kind as keyof typeof kinds].hp);
  }
  const roulotte = halts.indexOf('roulotte');
  if (roulotte >= 0) {
    const rich = { ...state, camp: { ...state.camp!, gold: 1000 } };
    const open = X.chooseHalt(plan, rich, roulotte as 0 | 1)!;
    assert.equal(open.pending?.kind, 'roulotte');
    const item = X.roulotteOffer(open).buy[0];
    const bought = X.buyAtRoulotte(open, item.id)!;
    assert.equal(bought.camp!.gold, 1000 - item.price);
    assert.equal(X.leaveRoulotte(bought)!.pending, null);
  }
  assert.equal(X.nextBattle(plan, state), null, 'no battle at a halt');
});

test('une expédition entière gagnée arrive', () => {
  let state = X.startExpedition(SEED)!;
  for (let guard = 0; guard < 100 && state.status === 'travelling'; guard++) {
    if (state.pending?.kind === 'gift') state = X.skipGift(state)!;
    else if (state.pending?.kind === 'roulotte') state = X.leaveRoulotte(state)!;
    else if (plan.tableaux[state.tableau][state.step].kind === 'halt')
      state = X.chooseHalt(plan, state, 0)!;
    else state = win(state, 'calm').next!;
  }
  assert.equal(state.status, 'arrived');
});

test('relecture Codex : armure remplacée, roulotte, camp vide qui gagne', () => {
  // Armour taken then given away: the carried allies keep their share of life and the next
  // mission still opens.
  let state = X.skipGift(win(X.startExpedition(SEED)!).next!)!;
  const five = ['armure', 'forge', 'marche', 'rente', 'solide'].map((id) => ({
    id: id as 'armure',
    level: id === 'armure' ? 3 : 1,
  }));
  const armoured = { ...state, boons: five };
  const strong = X.createExpeditionGame(plan, armoured, 'calm')!;
  strong.status = 'won';
  let next = X.winBattle(plan, armoured, strong, 'calm')!;
  const offer = X.giftOffer(next);
  const fresh = offer.find((id) => ['vue', 'miel'].includes(id));
  if (fresh) {
    const swapped = X.chooseGift(next, fresh, 'armure')!;
    assert.ok(swapped, 'the armour gives its place');
    for (const u of swapped.camp!.units)
      assert.ok(u.hp <= kinds[u.kind as keyof typeof kinds].hp, 'life back to a plain ally');
    next = swapped;
  }
  assert.ok(next.camp);
  // The roulotte offers a gift already held only to climb, at the price of a level.
  const rich = {
    ...state,
    boons: [{ id: 'forge' as const, level: 1 }],
    camp: { ...state.camp!, gold: 1000 },
    pending: { kind: 'roulotte' as const },
  };
  const shop = X.roulotteOffer(rich);
  assert.ok(!shop.buy.some((item) => item.id === 'forge'));
  assert.ok(shop.climb.some((item) => item.id === 'forge'));
  // A camp that wins with no ally standing goes on, and recruits.
  const game = X.createExpeditionGame(plan, state, 'calm')!;
  game.units = [];
  game.status = 'won';
  state = X.skipGift(X.winBattle(plan, state, game, 'calm')!)!;
  assert.deepEqual(state.camp!.units, []);
  while (plan.tableaux[0][state.step].kind === 'halt') state = X.chooseHalt(plan, state, 0)!;
  if (state.pending?.kind === 'roulotte') state = X.leaveRoulotte(state)!;
  const empty = X.createExpeditionGame(plan, state, 'calm')!;
  assert.ok(empty, 'the next mission opens');
  assert.equal(empty.units.length, 0);
});

test('une expédition gardée se relit telle quelle, à chaque pas ; une fausse est refusée', () => {
  let state = X.startExpedition(SEED)!;
  const seen: (typeof state)[] = [state];
  for (let guard = 0; guard < 100 && state.status === 'travelling'; guard++) {
    const phase = X.expeditionPhase(state);
    if (phase === 'gift') {
      const offer = X.giftOffer(state);
      state = X.chooseGift(state, offer[0]) ?? X.skipGift(state)!;
    } else if (phase === 'roulotte') state = X.leaveRoulotte(state)!;
    else if (phase === 'halt') state = X.chooseHalt(plan, state, (guard % 2) as 0 | 1)!;
    else state = win(state, guard % 2 ? 'brave' : 'calm').next!;
    seen.push(state);
  }
  assert.equal(state.status, 'arrived');
  assert.equal(X.battlesWon(state), X.EXPEDITION_BATTLES);
  for (const one of seen) {
    const back = X.readExpeditionState(JSON.parse(JSON.stringify(one)));
    assert.deepEqual(back, JSON.parse(JSON.stringify(one)), `step ${one.tableau}:${one.step}`);
  }
  const middle = JSON.parse(JSON.stringify(seen[4]));
  assert.equal(X.readExpeditionState({ ...middle, picks: [] }), null, 'picks must match');
  assert.equal(X.readExpeditionState({ ...middle, camp: null }), null, 'a camp after step 0');
  assert.equal(X.readExpeditionState({ ...middle, seed: -1 }), null);
  assert.equal(
    X.readExpeditionState({ ...middle, pending: { kind: 'gift', rare: true, rerolled: false } }),
    null,
  );
});

test('version 2 : un défi fixe par étape, le même à chaque expédition ; la version 1 se relit', () => {
  const defis = (seed: number) =>
    X.planExpedition(seed, 2)!.tableaux.map((tableau) =>
      tableau.flatMap((step) =>
        step.kind === 'halt'
          ? []
          : step.kind === 'battle'
            ? [step.battle.run.caprice]
            : [step.calm.run.caprice, step.brave.run.caprice],
      ),
    );
  // The challenges never change with the seed; the setup and the fight do.
  assert.deepEqual(defis(SEED), defis(SEED + 7));
  assert.deepEqual(defis(SEED)[0], [
    'refuge-petit',
    'refuge-createur-petit',
    'refuge-moyen',
    'course-petit',
    'sonnette-moyen',
    'coquilles-petit',
    'refuge-createur-moyen',
    'trois-ponts-createur-moyen',
  ]);
  // King Snake waits at the end with « Plus de miel ! »; the snakes grow a little faster.
  assert.equal(defis(SEED)[2].at(-1), 'carrefour-petit');
  assert.deepEqual(X.EXPEDITION_TUNINGS[2].strength, { hpStep: 0.07, biteStep: 0.035 });
  assert.deepEqual(X.EXPEDITION_TUNINGS[1].strength, { hpStep: 0.06, biteStep: 0.03 });
  const setups = new Set(
    [SEED, SEED + 1, SEED + 2, SEED + 3].map((seed) => {
      const first = X.planExpedition(seed, 2)!.tableaux[0][0];
      return first.kind === 'battle' ? `${first.battle.run.layout}-${first.battle.run.seed}` : '';
    }),
  );
  assert.ok(setups.size > 1, 'the terrain and the fight change');
  // An expedition begun in version 1 reads back and keeps its own draws.
  const old = { ...X.startExpedition(SEED)!, version: 1 };
  assert.equal(X.readExpeditionState(old)?.version, 1);
  assert.notDeepEqual(X.planExpedition(SEED, 1), X.planExpedition(SEED, 2));
  assert.equal(X.readExpeditionState({ ...old, version: '1' }), null);
  assert.equal(X.readExpeditionState({ ...old, version: 10 }), null);
});

test('version 3 : la version 2, avec les secondes règles de chemin et rien d’autre', () => {
  const runs = (version: 2 | 3) =>
    X.planExpedition(SEED, version)!.tableaux.flatMap((tableau) =>
      tableau.flatMap((step) =>
        step.kind === 'halt'
          ? []
          : step.kind === 'battle'
            ? [step.battle.run]
            : [step.calm.run, step.brave.run],
      ),
    );
  const [second, third] = [runs(2), runs(3)];
  assert.equal(third.length, second.length);
  third.forEach((run, n) => {
    assert.equal(run.paths, 2, 'every battle walks with the second rules');
    assert.equal(Object.hasOwn(second[n], 'paths'), false, 'version 2 keeps the first ones');
    assert.deepEqual({ ...run, paths: undefined }, { ...second[n], paths: undefined });
  });
  // The same halts, the same guardians, the same strength: only the paths differ.
  const strip = (plan: unknown) => JSON.parse(JSON.stringify(plan).replaceAll(',"paths":2', ''));
  assert.deepEqual(
    { ...strip(X.planExpedition(SEED, 3)), version: 2 },
    strip(X.planExpedition(SEED, 2)),
  );
  const { paths: _, ...rest } = X.EXPEDITION_TUNINGS[3];
  assert.deepEqual(rest, X.EXPEDITION_TUNINGS[2]);
  // Expeditions begun in v2 and v3 both keep the paths they began with.
  const begun = X.readExpeditionState({ ...X.startExpedition(SEED)!, version: 2 })!;
  assert.equal(begun.version, 2);
  assert.equal(X.createExpeditionGame(X.expeditionPlanOf(begun), begun)!.pathRules, 1);
  const v3 = X.readExpeditionState({ ...begun, version: 3 })!;
  assert.equal(X.createExpeditionGame(X.expeditionPlanOf(v3), v3)!.pathRules, 2);
});

test('une nouvelle expédition utilise les distances stables et chaque version garde ses combats', () => {
  const fresh = X.readExpeditionState({ ...X.startExpedition(SEED)!, version: 4 })!;
  const previous = X.readExpeditionState({ ...fresh, version: 3 })!;
  const freshPlan = X.expeditionPlanOf(fresh);
  const previousPlan = X.expeditionPlanOf(previous);
  const newGame = X.createExpeditionGame(freshPlan, fresh)!;
  const oldGame = X.createExpeditionGame(previousPlan, previous)!;
  assert.equal(newGame.pathRules, 3);
  assert.equal(oldGame.pathRules, 2);
  const expectedPlan = JSON.parse(
    JSON.stringify(previousPlan).replaceAll(',"paths":2', ',"paths":3'),
  );
  assert.deepEqual(freshPlan, { ...expectedPlan, version: 4 });
  assert.equal(X.createExpeditionGame(previousPlan, fresh), null);
  newGame.status = 'won';
  oldGame.status = 'won';
  assert.equal(X.winBattle(freshPlan, fresh, oldGame), null);
  assert.equal(X.winBattle(previousPlan, previous, newGame), null);
  for (const [layout, state, game, version] of [
    [freshPlan, fresh, newGame, 4],
    [previousPlan, previous, oldGame, 3],
  ] as const) {
    const progress = X.winBattle(layout, state, game);
    assert.ok(progress);
    assert.equal(X.readExpeditionState(JSON.parse(JSON.stringify(progress)))?.version, version);
  }
});

/** Reach the Marais by the normal transitions, starting a fresh camp after its guardian. */
function reachMarsh(start: NonNullable<ReturnType<typeof X.startExpedition>>) {
  const route = X.expeditionPlanOf(start);
  let state = start;
  while (state.tableau === 0 || state.pending) {
    if (state.pending?.kind === 'gift') state = X.skipGift(state)!;
    else if (state.pending?.kind === 'roulotte') state = X.leaveRoulotte(state)!;
    else if (X.expeditionPhase(state) === 'halt') state = X.chooseHalt(route, state, 0)!;
    else {
      const game = X.createExpeditionGame(route, state, 'calm')!;
      game.status = 'won';
      state = X.winBattle(route, state, game, 'calm')!;
    }
  }
  return state;
}

test('seul le premier combat du Marais change et la reprise respecte la version', () => {
  const fresh = X.readExpeditionState({ ...X.startExpedition(SEED)!, version: 5 })!;
  const old = X.readExpeditionState({ ...fresh, version: 4 })!;
  const marsh = X.readExpeditionState(JSON.parse(JSON.stringify(reachMarsh(fresh))))!;
  const oldMarsh = X.readExpeditionState(JSON.parse(JSON.stringify(reachMarsh(old))))!;
  const freshPlan = X.expeditionPlanOf(marsh);
  const oldPlan = X.expeditionPlanOf(oldMarsh);
  for (const [n, chapter] of freshPlan.tableaux.entries()) {
    for (const [s, step] of chapter.entries()) {
      if (n !== 1 || s !== 0) assert.deepEqual(step, oldPlan.tableaux[n][s]);
    }
  }
  const game = X.createExpeditionGame(freshPlan, marsh)!;
  const oldGame = X.createExpeditionGame(oldPlan, oldMarsh)!;
  assert.deepEqual(oldGame.enemyLanes, [0, 1, 2]);
  assert.deepEqual(game.enemyLanes, [1, 2]);
  assert.equal(blocked(528, 180, oldGame.level, oldGame.hypot), false);
  assert.equal(blocked(528, 180, game.level, game.hypot), true);
  assert.equal(oldGame.mission?.caprice, 'trois-ponts-createur-petit');
  assert.equal(game.mission?.caprice, undefined);
  assert.equal(game.mission?.seed, oldGame.mission?.seed);
  const retry = X.createExpeditionGame(freshPlan, marsh)!;
  assert.deepEqual(retry.enemyLanes, game.enemyLanes);
  assert.deepEqual(retry.level, game.level);
});

test('Double Couronne conserve la carte et la reprise de la v5 hors du gardien du Marais', () => {
  const current = X.readExpeditionState({ ...X.startExpedition(SEED)!, version: 6 })!;
  assert.equal(current.version, 6);
  const doubleCrownPlan = X.expeditionPlanOf(current);
  const oldPlan = X.planExpedition(SEED, 5)!;
  for (const [tableau, steps] of doubleCrownPlan.tableaux.entries()) {
    for (const [step, entry] of steps.entries()) {
      const before = oldPlan.tableaux[tableau][step];
      if (tableau === 1 && step === X.STEPS_PER_TABLEAU - 1) {
        assert.ok(entry.kind === 'battle' && before.kind === 'battle');
        assert.equal(entry.battle.doubleCrown, true);
        assert.equal(before.battle.doubleCrown, undefined);
        assert.equal(entry.battle.run.seed, before.battle.run.seed);
        assert.equal(entry.battle.run.layout, before.battle.run.layout);
        assert.equal(entry.battle.run.caprice, undefined);
      } else assert.deepEqual(entry, before);
    }
  }
});

test('les jumeaux ferment ensemble la dernière vague sur deux voies et donnent une victoire', () => {
  const { STEPS_PER_TABLEAU } = X;
  const reached = {
    ...X.startExpedition(SEED)!,
    version: 6,
    tableau: 1,
    step: STEPS_PER_TABLEAU - 1,
    picks: Array(10).fill(0),
    camp: { units: [], gold: 300, base: 100 },
  };
  const current = X.readExpeditionState(JSON.parse(JSON.stringify(reached)))!;
  const older = X.readExpeditionState({ ...reached, version: 5 })!;
  assert.equal(current.version, 6);
  assert.equal(older.version, 5);
  const olderPlan = X.expeditionPlanOf(older);
  const currentPlan = X.expeditionPlanOf(current);
  const single = X.createExpeditionGame(olderPlan, older)!;
  const pair = X.createExpeditionGame(currentPlan, current)!;
  for (const game of [single, pair]) {
    assert.ok(game.startWave());
    game.remaining = 2;
    game.step(1 / 30);
    assert.equal(game.enemies.filter((enemy) => enemy.boss).length, 0);
    game.wave = game.totalWaves - 1;
    game.status = 'preparing';
    game.enemies = [];
    assert.ok(game.startWave());
    game.remaining = 2;
    assert.ok(game.offerFeast(1, 'lure'));
    game.step(1 / 30);
  }
  assert.equal(single.enemies.filter((enemy) => enemy.boss).length, 0);
  single.spawnTimer = 0;
  single.step(1 / 30);
  const oldKing = single.enemies.find((enemy) => enemy.boss)!;
  assert.ok(oldKing);
  assert.equal(oldKing.expeditionTwin, undefined);
  assert.equal(pair.remaining, 0);
  const [first, twin] = pair.enemies.filter((enemy) => enemy.boss);
  assert.ok(first && twin);
  assert.notEqual(first.lane, twin.lane);
  assert.equal(first.expeditionTwin, undefined);
  assert.equal(twin.expeditionTwin, true);
  assert.equal(first.maxHp, twin.maxHp);

  // The same bounty is split and the gift waits for the last threat of the wave.
  const purse = pair.gold;
  first.hp = 0;
  pair.step(1 / 30);
  assert.equal(pair.status, 'fighting');
  assert.equal(X.winBattle(currentPlan, current, pair), null);
  assert.ok(pair.gold > purse);
  twin.hp = 0;
  const egg = pair.eggs[0];
  assert.ok(egg, 'la vague contient encore un œuf');
  const beforeLast = pair.gold;
  pair.step(1 / 30);
  assert.equal(pair.status, 'fighting');
  assert.equal(pair.gold - beforeLast, beforeLast - purse);
  single.gold = 0;
  oldKing.hp = 0;
  single.step(1 / 30);
  assert.equal(pair.gold - purse, single.gold);
  pair.eggs = [];
  pair.step(1 / 30);
  assert.equal(pair.status, 'won');
  assert.equal(X.winBattle(olderPlan, older, pair), null);
  const next = X.winBattle(currentPlan, current, pair);
  assert.equal(next?.tableau, 2);
  assert.equal(next.pending?.kind, 'gift');
  assert.equal(X.winBattle(currentPlan, next, pair), null);
});

test('la version 8 garde les combats de la 7 avec la nouvelle marche des alliés', () => {
  const fresh = X.readExpeditionState({ ...X.startExpedition(SEED)!, version: 8 })!;
  const plan = X.expeditionPlanOf(fresh);
  assert.equal(fresh.version, 8);
  assert.equal(X.createExpeditionGame(plan, fresh)!.pathRules, 4);
  const old = X.readExpeditionState({ ...fresh, version: 7 })!;
  const oldPlan = X.expeditionPlanOf(old);
  assert.equal(X.createExpeditionGame(oldPlan, old)!.pathRules, 3);
  assert.deepEqual(plan, {
    ...JSON.parse(JSON.stringify(oldPlan).replaceAll('"paths":3', '"paths":4')),
    version: 8,
  });
});

test('Serpents Vitaminés remplace seulement les Rafales du troisième combat tranquille', () => {
  const old = X.planExpedition(SEED, 6)!;
  for (const [tableau, steps] of X.planExpedition(SEED, 7)!.tableaux.entries()) {
    for (const [step, entry] of steps.entries()) {
      const before = old.tableaux[tableau][step];
      if (tableau === 0 && step === 3) {
        assert.ok(entry.kind === 'fork' && before.kind === 'fork');
        assert.deepEqual(entry.brave, before.brave);
        const { caprice, ...run } = before.calm.run;
        assert.equal(caprice, 'course-petit');
        assert.deepEqual(entry.calm, { ...before.calm, run, vitamins: true });
      } else assert.deepEqual(entry, before);
    }
  }
});

test('les vitamines accélèrent les serpents et renforcent aussi ceux sortis des œufs', () => {
  const atFork = {
    ...X.startExpedition(SEED)!,
    step: 3,
    picks: [0, 0],
    camp: { units: [], gold: 300, base: 100 },
  };
  const saved = X.readExpeditionState(JSON.parse(JSON.stringify(atFork)))!;
  assert.equal(saved.version, 9);
  const game = X.createExpeditionGame(plan, saved, 'calm')!;
  const retry = X.createExpeditionGame(X.expeditionPlanOf(saved), saved, 'calm')!;
  assert.equal(game.stage!.vitamins, true);
  assert.equal(X.createExpeditionGame(plan, saved, 'brave')!.stage?.vitamins, undefined);
  const old = X.readExpeditionState({ ...saved, version: 6 })!;
  const rafales = X.createExpeditionGame(X.expeditionPlanOf(old), old, 'calm')!;
  assert.equal(rafales.mission!.caprice, 'course-petit');
  assert.equal(rafales.stage?.vitamins, undefined);

  const { vitamins, ...stage } = game.stage!;
  const ordinary = new Game(game.initialSeed!, undefined, game.mission!, 2, stage);
  assert.deepEqual(game.caprice, { ...ordinary.caprice, hp: 1.1, speed: 1.18 });
  ordinary.units = [];
  const distances = [];
  for (const battle of [game, ordinary, retry]) {
    assert.ok(battle.startWave());
    battle.eggs[0].hatchIn = 0.001;
    battle.step(1 / 30);
    const first = battle.enemies[0];
    const { x, y } = first;
    battle.step(1 / 30);
    distances.push(Math.hypot(first.x - x, first.y - y));
  }
  assert.equal(game.remaining, ordinary.remaining);
  assert.equal(game.spawnTimer, ordinary.spawnTimer);
  assert.deepEqual(game.eggs, ordinary.eggs);
  assert.equal(game.enemies.length, 3, 'une entrée et deux éclosions');
  for (const [i, snake] of game.enemies.entries())
    assert.ok(Math.abs(snake.maxHp / ordinary.enemies[i].maxHp - 1.1) < 1e-9);
  assert.ok(Math.abs(distances[0] / distances[1] - 1.18) < 1e-9);
  assert.deepEqual(game.enemies, retry.enemies);
  assert.equal(distances[0], distances[2]);
  ordinary.status = 'won';
  assert.equal(X.winBattle(plan, saved, ordinary, 'calm'), null);
});

test('la crue bloque la traversée du haut pendant deux vagues puis rend le pont praticable', () => {
  const marsh = reachMarsh(X.startExpedition(SEED)!);
  const game = X.createExpeditionGame(X.expeditionPlanOf(marsh), marsh)!;
  // Walk from the opposite bank to the camp, with the same movement as an autonomous ally.
  const ally = game.units[0];
  ally.x = 444;
  ally.y = 180;
  for (let frame = 0; frame < 300; frame++) {
    moveUnit(game, ally, { x: 684, y: 180 }, 120, 0.05);
    if (ally.x > 480 && ally.x < 576) assert.ok(Math.abs(ally.y - 180) > 36);
  }
  assert.ok(ally.x >= 640, 'l’allié atteint le camp par un pont ouvert');
  game.units = [];
  for (const wave of [1, 2, 3]) {
    assert.equal(blocked(528, 180, game.level, game.hypot), wave < 3);
    assert.equal(blocked(528, 324, game.level, game.hypot), false);
    assert.deepEqual(waveThreats(game, wave).lanes, wave < 3 ? [1, 2] : [0, 1, 2]);
    assert.ok(game.startWave());
    if (wave < 3) assert.ok(game.eggs.every((egg) => egg.lane !== 0));
    const honeyAccepted = game.offerFeast(0);
    assert.equal(honeyAccepted, wave === 3);
    const crossed = new Set<number>();
    let crossedUpper = false;
    for (let frame = 0; frame < 1800 && game.status === 'fighting'; frame++) {
      game.step(0.05);
      for (const snake of game.enemies) {
        if (snake.x <= 480 || snake.x >= 576) continue;
        if (wave < 3) assert.ok(Math.abs(snake.y - 180) > 36, 'pas de serpent dans la crue');
        if (Math.abs(snake.y - 180) <= 36) crossedUpper = true;
        crossed.add(snake.id);
      }
      // Remove entrants only after their whole crossing to leave the crystal intact.
      for (const snake of game.enemies) if (snake.x >= 612) snake.hp = 0;
    }
    assert.ok(crossed.size > 0, 'des serpents ont vraiment traversé');
    assert.equal(crossedUpper, wave === 3);
    assert.equal(game.status, wave < 3 ? 'preparing' : 'won');
  }
});

test('chaque défi fixe joue vraiment là où il est placé', async () => {
  const { capriceById } = await import('../src/caprices.ts');
  for (const version of [2, 3] as const) {
    const tuning = X.EXPEDITION_TUNINGS[version];
    tuning.tableaux.forEach((table, t) => {
      const places = [
        ['first', [table.first]],
        ['calm', table.calm],
        ['brave', table.brave],
        ['guardian', [table.guardian]],
      ] as const;
      for (const [where, draws] of places) {
        const list = (Array.isArray(draws) ? draws : [draws]) as readonly object[];
        if (where === 'calm' || where === 'brave') assert.equal(list.length, 3, `${t} ${where}`);
        for (const draw of list) {
          const id = (draw as { defi?: string }).defi;
          const caprice = capriceById(id);
          assert.ok(caprice, `${version}:${t} ${where} ${id}`);
          // The allies of the camp carried along take the places a limit of kinds counts.
          assert.ok(!tuning.excluded.includes(caprice.id), `${t} ${where} ${id}: kinds`);
          assert.equal(caprice.rules.kinds, 0, `${t} ${where} ${id}: kinds`);
          // A camp carried along brings its own purse: a smaller purse only plays at a first.
          if (where !== 'first')
            assert.equal(caprice.rules.budget, 1, `${t} ${where} ${id}: purse`);
        }
      }
    });
  }
});

test('sous « La tirelire », un allié offert se pose même quand la bourse est sous la banque', async () => {
  const { capriceById } = await import('../src/caprices.ts');
  // The guardian of the second tableau keeps coins in the bank; the bag holds an ally.
  const state = {
    ...X.startExpedition(SEED)!,
    version: 5 as const,
    tableau: 1,
    step: 6,
    bag: ['renfort-ninja' as const],
    camp: { units: [], gold: 30, base: 100 },
  };
  const game = X.createExpeditionGame(X.expeditionPlanOf(state), state)!;
  const reserve = capriceById(game.mission!.caprice)!.rules.reserve;
  assert.ok(
    reserve > 0 && game.gold < reserve,
    `the purse (${game.gold}) is under the bank (${reserve})`,
  );
  const gold = game.gold;
  // A paid ally is still refused: the bank keeps its coins.
  assert.equal(game.recruit('club', 900, 420), false);
  assert.equal(game.recruitCost('ninja'), 0);
  const spot = [
    [900, 420],
    [930, 520],
    [930, 110],
    [1000, 300],
  ].find(([x, y]) => game.recruit('ninja', x, y));
  assert.ok(spot, 'the ally offered is placed');
  assert.equal(game.gold, gold, 'no coin is spent');
  assert.equal(game.units.filter((u) => u.kind === 'ninja').length, 1);
  // Its gift is used: a second ninja has its price again, and the bank refuses it.
  assert.ok(game.recruitCost('ninja') > 0);
  assert.equal(game.recruit('ninja', 700, 520), false);
});
