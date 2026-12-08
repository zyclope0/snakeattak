// Camps reached by the rules, for the pictures of the game (share image, Play listing): allies
// bought with the coins won, waves fought by the real engine, nothing set by hand.
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.webp') || url.includes('.mp3'))
      return { format: 'module', source: 'export default "x";', shortCircuit: true };
    return nextLoad(url, context);
  },
});
const { Game } = await import('../../src/game.ts');
const { encodeCheckpoint } = await import('../../src/checkpoints.ts');
const { CURRENT_BALANCE_REVISION } = await import('../../src/balanceRevision.ts');
const { LANES } = await import('../../src/ai.ts');
const { kinds } = await import('../../src/data.ts');
const X = await import('../../src/expedition.ts');
const { playStage } = await import('../lab/players.ts');

/**
 * The classic camp before `target`, or null when this start loses on the way. With `keepCoins`,
 * the coins of the last wave are still to spend.
 */
function campBefore(seed, target, keepCoins) {
  const game = new Game(seed, undefined, undefined, CURRENT_BALANCE_REVISION);
  const big = Object.keys(kinds)
    .filter((kind) => !['hero', 'wall'].includes(kind))
    .sort((a, b) => kinds[b].cost - kinds[a].cost);
  let lane = 0;
  const buy = (kind) => {
    if (!game.isUnlocked(kind) || game.gold < game.recruitCost(kind)) return false;
    const rear = kinds[kind].range >= 100;
    for (let turn = 0; turn < 3; turn++, lane = (lane + 1) % 3)
      for (const x of rear ? [900, 852, 804, 756] : [660, 708, 756, 804])
        for (const offset of [0, -48, 48])
          if (game.recruit(kind, x, LANES[lane] + offset)) return ((lane = (lane + 1) % 3), true);
    return false;
  };
  for (let wave = 1; wave < target; wave++) {
    for (let bought = 0; bought < 30 && big.some(buy); bought++);
    for (let i = 0; i < 90; i++) game.step(1 / 30);
    if (game.rewards?.pending != null && !game.chooseReward((game.rewardOffer ?? [])[0]))
      game.skipReward?.();
    if (!game.startWave()) return null;
    const started = game.time;
    while (game.status === 'fighting' && game.time - started < 300) game.step(1 / 30);
    if (game.status === 'fighting' || game.status === 'lost') return null;
  }
  if (!keepCoins) for (let bought = 0; bought < 30 && big.some(buy); bought++);
  return game.wave === target - 1 || game.wave === target ? encodeCheckpoint(game) : null;
}

/** The first of forty starts that reaches the classic wave `target`. */
export function classicCamp(target, { firstSeed = 20261117, keepCoins = false } = {}) {
  for (let seed = firstSeed; seed < firstSeed + 40; seed++) {
    const camp = campBefore(seed, target, keepCoins);
    if (camp) return { seed, camp };
  }
  throw Error(`No start reached wave ${target}`);
}

/** Plays one expedition on the quiet paths up to its first flooded battle; null when it loses. */
function expeditionBeforeFlood(seed) {
  const plan = X.planExpedition(seed);
  let state = X.startExpedition(seed);
  while (state?.status === 'travelling') {
    const phase = X.expeditionPhase(state);
    if (phase === 'gift') state = X.chooseGift(state, X.giftOffer(state)[0]) ?? X.skipGift(state);
    else if (phase === 'roulotte') state = X.leaveRoulotte(state);
    else if (phase === 'halt') state = X.chooseHalt(plan, state, 0);
    else {
      const path = phase === 'fork' ? 'calm' : undefined;
      if (X.nextBattle(plan, state, path)?.flood) return state;
      const game = X.createExpeditionGame(plan, state, path);
      if (playStage(game, 'expert').status !== 'won') return null;
      state = X.winBattle(plan, state, game, path);
    }
  }
  return null;
}

/** An expedition log standing before Les Ponts Mouillés, every battle before it won. */
export function floodedExpedition(firstSeed = 4242) {
  for (let seed = firstSeed; seed < firstSeed + 40; seed++) {
    const state = expeditionBeforeFlood(seed);
    if (state)
      return {
        seed,
        log: JSON.stringify({ version: 1, best: X.battlesWon(state), current: state }),
      };
  }
  throw Error('No expedition reached the flooded bridges');
}
