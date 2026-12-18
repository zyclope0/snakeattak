import { activeEnemyLanes } from './tutorial.ts';
import { freshRewards, rewardOffer, REWARDS, freeRecruit, extraHoneySeconds } from './rewards.ts';
import { endlessStats, endlessWave, playedWave, readEndlessRules } from './endless.ts';
import { BOON_RULES, boonLevel, boonOffer, placeNeeded } from './boons.ts';
import type { BoonId, BoonRules, Boons, LastingBoon } from './boons.ts';
import { campKey, chooseBoon, emptyLedger, restoreGifts, skipCard, takeCard } from './gameGifts.ts';
import { receiveCarriedCamp } from './campArrival.ts';
import type { ArrivingCamp } from './campArrival.ts';
import type { EndlessRules } from './endless.ts';
import { DIFFICULTY_FACTORS, isDifficulty, type Difficulty } from './difficulty.ts';
import type { Milestone, RewardState, RewardId } from './rewards.ts';
import { freshCampaign, chapterIndex, chapterStars } from './campaignRules.ts';
import type { CampaignState } from './campaignRules.ts';
import { makeBalanceTuning } from './balanceTuning.ts';
import type { BalanceTuning } from './balanceTuning.ts';
import { isPlacementFree } from './placement.ts';
import { waveBriefing } from './waves.ts';
import { FEAST_DURATION } from './tactics.ts';
import type { Feast, FeastFlavor } from './tactics.ts';
import { LANES } from './ai.ts';
import { kinds, TOTAL_WAVES, waveStats, unlockWave } from './data.ts';
import type { Kind } from './data.ts';
import {
  CRYSTAL_MAX,
  DEFAULT_SEED,
  ENCOURAGEMENT_SECONDS,
  HERO_TRAINING_COST,
  HERO_TRAINING_FROM,
  REPAIR_AMOUNT,
  REPAIR_COST,
  START_GOLD,
  WAVES_PER_CHAPTER,
} from './gameConstants.ts';
import { floodedMissionLevel, levelForWave, missionLevel } from './levels.ts';
import { bridgeFlooded } from './expeditionFlood.ts';
import type { PathRules, Point } from './navigation.ts';
import { stableHypot, type Hypot } from './geometry.ts';
import { missionById, missionWave, readMissionRun } from './missions.ts';
import type { MissionRun } from './missions.ts';
import {
  allyExists,
  balanceRecruitPrice,
  isBalanceRevision,
  lateEggRule,
  WALK_HP,
} from './balanceRevision.ts';
import type { BalanceRevision, LateEggRule } from './balanceRevision.ts';
import { capriceBudget, capriceRules } from './caprices.ts';
import type { CapriceRules } from './caprices.ts';
import { openStage, readStageRules, VITAMIN_RULES } from './voyageRules.ts';
import type { StageRules } from './voyageRules.ts';
import type { Entity, Egg, Effect } from './engine/state.ts';
import { addAlly, distance } from './engine/state.ts';
import { normalizeCamp as normalizeCampRule } from './engine/camp.ts';
import { spawnNext, hatchEggs, layWaveEggs, layLateEgg } from './engine/spawning.ts';
import { tickBosses } from './engine/court.ts';
import { updateAllies, separateAllies } from './engine/allies.ts';
import { updateConfusion, updateEnemies } from './engine/enemyTurn.ts';
import { collectFallen, resolveWave } from './engine/outcome.ts';
import { raiseZombies, tendZombies } from './engine/zombie.ts';
import type { Rising } from './engine/zombie.ts';
import * as TEXT from './texts/fr/battle.ts';
import { fill } from './texts/fill.ts';
export type { Entity, Egg, Effect } from './engine/state.ts';

/** Longest simulated step: a slow frame is cut short rather than leaping over a fight. */
export const MAX_STEP = 0.05;

/**
 * How a battle of its own kind ends, for the result screen: its title, the line on the board,
 * the sentence under the title, the numbers on the board, and the button that plays it again.
 */
export type Ending = {
  title: string;
  subtitle: string;
  summary: string;
  stats: string;
  again: string;
};
/** Won or lost: the game no longer advances and nothing more can be played or bought. */
export const battleOver = (game: Pick<Game, 'status'>): boolean =>
  game.status === 'won' || game.status === 'lost';
/** Coins the player may spend: a caprice can lock part of the purse in the bank. */
function spendableGold(game: Game): number {
  return game.gold - game.caprice.reserve;
}
/** The wave being fought or, in the camp, the wave being prepared. */
function facedWave(game: Game): number {
  return game.wave + (game.status === 'preparing' ? 1 : 0);
}
/**
 * La partie : son état et les commandes du joueur. Les règles de chaque pas de simulation
 * sont dans `src/engine/` et s'exécutent dans l'ordre fixé par `step`. Cet ordre et les
 * tirages de `nextRandom` décident de la partie : les changer casse les anciens codes.
 */
export class Game {
  gold = START_GOLD;
  base = CRYSTAL_MAX;
  wave = 0;
  status: 'preparing' | 'fighting' | 'won' | 'lost' = 'preparing';
  paused = false;
  time = 0;
  eggs: Egg[] = [];
  feast: Feast | null = null;
  feastUsed = false;
  encouragementUsed = false;
  encouragementRemaining = 0;
  honeyTurns = 0;
  rng: number;
  hatched = 0;
  reroutes = 0;
  units: Entity[] = [];
  enemies: Entity[] = [];
  effects: Effect[] = [];
  remaining = 0;
  spawnTimer = 0;
  nextId = 0;
  kills = 0;
  message = TEXT.choisisUnAllie;
  readonly tuning: Readonly<BalanceTuning>;
  readonly rewards: RewardState;
  readonly campaign: CampaignState = freshCampaign();
  readonly mission: MissionRun | null;
  /** Departure metadata only; never use this instead of the evolving combat RNG. */
  #departureSeed: number | null = null;
  get initialSeed() {
    return this.#departureSeed;
  }
  set initialSeed(seed: number | null) {
    this.#departureSeed = seed;
  }
  missionMinBase = CRYSTAL_MAX;
  /** Sortes d'alliés recrutées pendant une mission à caprice « copains ». */
  readonly #capriceKinds = new Set<Kind>();
  get caprice(): CapriceRules {
    return this.#stage?.vitamins ? VITAMIN_RULES : capriceRules(this.mission);
  }
  /**
   * The words a battle of its own kind ends with (Classic Snake, `hiddenBoss.ts`), or null: the
   * words of its mode. Nothing of the battle; never written in a camp.
   */
  get ending(): Ending | null {
    return null;
  }
  /** False for a battle whose snake is no wave's (Classic Snake): no « Dangers » foretells it. */
  get foretold(): boolean {
    return true;
  }
  readonly #balanceRevision: BalanceRevision;
  readonly #hypot: Hypot;
  /** Old departures keep their browser's original calculation. */
  get hypot(): Hypot {
    return this.#hypot;
  }
  distance(a: Point, b: Point): number {
    return distance(a, b, this.hypot);
  }
  get balanceRevision(): BalanceRevision {
    return this.#balanceRevision;
  }
  /**
   * The eggs of a wave that drags on, or null in a game that has none. Private with its two
   * counters: a camp is saved between waves, so nothing of them is ever written, and the
   * fingerprints of older games do not see them.
   */
  readonly #lateEggs: LateEggRule | null;
  #waveSeconds = 0;
  #lateEggsLaid = 0;
  get lateEggs(): LateEggRule | null {
    return this.#lateEggs;
  }
  /** How many eggs the current wave has received for lasting; the board announces each one. */
  get lateEggsLaid(): number {
    return this.#lateEggsLaid;
  }
  /** Bitten allies about to get up as snakes. Private: older games' fingerprints never see it. */
  #rising: Rising[] = [];
  get rising(): Rising[] {
    return this.#rising;
  }
  set rising(bodies: Rising[]) {
    this.#rising = bodies;
  }
  /** Stage of a voyage this game plays; null for every other game. Never saved in a camp. */
  readonly #stage: StageRules | null;
  get stage(): StageRules | null {
    return this.#stage;
  }
  /** The level chosen at the departure: 0 (Facile, every game before the levels), 1 or 2. */
  readonly #difficulty: Difficulty;
  get difficulty(): Difficulty {
    return this.#difficulty;
  }
  /** Rules of the endless adventure, or null for every other game. */
  readonly #endless: EndlessRules | null;
  get endless(): EndlessRules | null {
    return this.#endless;
  }
  /**
   * Kings beaten in the endless adventure: the rounds already played. Zero elsewhere. Private
   * behind accessors, so that it is not part of the state other games are fingerprinted by.
   */
  #kings = 0;
  /** The lasting gifts, and the camps of the endless adventure whose card is answered. */
  readonly #gifts = emptyLedger();
  get kings(): number {
    return this.#kings;
  }
  set kings(count: number) {
    if (!this.#endless && count !== 0) throw new RangeError(TEXT.revisionInvalide);
    this.#kings = count;
  }
  constructor(
    seed = DEFAULT_SEED,
    tuning?: Partial<BalanceTuning>,
    mission?: MissionRun,
    balance?: BalanceRevision,
    stage?: StageRules,
    endless?: EndlessRules,
    difficulty: Difficulty = 0,
  ) {
    this.mission = mission === undefined ? null : readMissionRun(mission);
    if (mission !== undefined && !this.mission) throw new RangeError(TEXT.expeditionInvalide);
    this.#stage = stage === undefined ? null : readStageRules(stage);
    // A stage is an expedition of the second balance revision, nothing older.
    if (stage !== undefined && (!this.#stage || this.mission?.balance !== 2))
      throw new RangeError(TEXT.expeditionInvalide);
    if (this.#stage?.flood && (this.mission?.missionId !== 'trois-ponts' || this.mission.caprice))
      throw new RangeError(TEXT.expeditionInvalide);
    if (this.#stage?.doubleCrown && this.mission?.caprice)
      throw new RangeError(TEXT.expeditionInvalide);
    if (this.#stage?.vitamins && (this.mission?.missionId !== 'course' || this.mission.caprice))
      throw new RangeError(TEXT.expeditionInvalide);
    const revision = this.mission?.balance ?? 1;
    // An expedition names its own revision; the third one only exists in the great adventure.
    if (
      (balance !== undefined && !isBalanceRevision(balance)) ||
      (this.mission && balance !== undefined && balance !== revision)
    )
      throw new RangeError(TEXT.revisionInvalide);
    this.#balanceRevision = balance ?? revision;
    this.#hypot =
      this.#balanceRevision >= 8 || (this.mission?.paths ?? 1) >= 3 ? stableHypot : Math.hypot;
    this.#lateEggs = this.mission ? null : lateEggRule(this.#balanceRevision);
    // The endless adventure is the great adventure of its own revision, played on.
    this.#endless = endless === undefined ? null : readEndlessRules(endless);
    if (
      endless !== undefined &&
      (!this.#endless || this.mission || this.#balanceRevision !== this.#endless.balance)
    )
      throw new RangeError(TEXT.revisionInvalide);
    // The levels only exist in the classic adventure (and the endless one) of revision 10 on.
    if (
      !isDifficulty(difficulty) ||
      (difficulty !== 0 && (this.mission || this.#stage || this.#balanceRevision < 10))
    )
      throw new RangeError(TEXT.revisionInvalide);
    this.#difficulty = difficulty;
    if (this.mission) {
      seed = this.mission.seed;
      this.gold = capriceBudget(
        missionById(this.mission.missionId)!.budget,
        capriceRules(this.mission),
      );
    }
    this.tuning = makeBalanceTuning(tuning);
    this.rng = seed >>> 0;
    this.initialSeed = this.rng;
    this.rewards = freshRewards(seed);
    if (this.#stage) openStage(this, this.#stage);
    addAlly(this, 'club', 756, 180);
    addAlly(this, 'club', 756, 468);
    addAlly(this, 'hero', 828, 324);
  }
  get totalWaves() {
    return this.mission ? missionById(this.mission.missionId)!.waves.length : TOTAL_WAVES;
  }
  /** One-based number of the wave being played, or of the next one while preparing. */
  private get localWave() {
    return Math.max(1, Math.min(this.totalWaves, facedWave(this)));
  }
  get difficultyWave() {
    const local = this.localWave;
    return this.mission
      ? missionById(this.mission.missionId)!.waves[local - 1]
      : playedWave(this.#endless, this.kings, local);
  }
  /**
   * The wave whose snakes come: the wave itself, except in the endless adventure of version
   * 2 after the first king (`playedWave`). The map and the gifts keep the wave itself.
   */
  get snakeWave(): number {
    return this.mission ? this.wave : playedWave(this.#endless, this.kings, this.wave);
  }
  get briefing() {
    return this.mission
      ? missionWave(this.mission, this.localWave).pattern
      : waveBriefing(this.difficultyWave);
  }
  get enemyLanes(): readonly number[] {
    return activeEnemyLanes(this.mission, this.localWave, this.#stage?.flood);
  }
  get missionStars(): number {
    return this.mission && this.status === 'won' ? chapterStars(this.missionMinBase) : 0;
  }
  /**
   * The rules the walkers plan their paths with: the second ones for a mission begun with
   * them. The maps of the great adventure have no rock between two neighbouring cells: it
   * keeps the first ones up to its eighth revision, and takes the fourth from the ninth on.
   */
  get pathRules(): PathRules {
    return this.mission?.paths ?? (this.#balanceRevision >= 9 ? 4 : 1);
  }
  get level() {
    if (this.mission)
      return this.#stage?.flood && bridgeFlooded(this.#stage.flood, this.localWave)
        ? floodedMissionLevel(this.mission.layout)
        : missionLevel(this.mission.layout);
    return levelForWave(facedWave(this));
  }
  /** Used at chapter boundaries and when restoring an older camp. Keeps live identities. */
  normalizeCamp() {
    normalizeCampRule(this);
  }
  get rewardOffer(): RewardId[] {
    return this.rewards.pending === null || this.#endless
      ? []
      : rewardOffer(this.rewards.seed, this.rewards.pending);
  }
  /** The three gifts of the endless adventure offered now; empty in every other game. */
  get boonOffer(): BoonId[] {
    return this.rewards.pending === null || !this.#endless
      ? []
      : boonOffer(
          this.rewards.seed,
          this.kings,
          this.rewards.pending,
          this.#gifts.boons,
          this.boonRules,
        );
  }
  /** The lasting gifts of the endless adventure, with their level; empty elsewhere. */
  get boons(): Readonly<Boons> {
    return this.#gifts.boons;
  }
  /** The gift table of this endless adventure; version 1's for every other game. */
  get boonRules(): BoonRules {
    return BOON_RULES[this.#endless?.version ?? 1];
  }
  /** What a lasting gift gives now: its level times its step. Zero when not taken. */
  boonGain(id: LastingBoon): number {
    return this.boonLevel(id) * this.boonRules.steps[id];
  }
  /** Level of a lasting gift: zero when it is not taken, and in every other game. */
  boonLevel(id: LastingBoon): number {
    return boonLevel(this.#gifts.boons, id);
  }
  /** Puts back the gifts of a saved endless camp (`restoreGifts`); false on any doubt. */
  restoreEndless(raw: unknown): boolean {
    return !!this.#endless && restoreGifts(this, this.#gifts, raw);
  }
  /**
   * Whether taking this gift first asks which gift gives its place: a new lasting gift of the
   * endless adventure while the five places are taken.
   */
  boonNeedsPlace(id: string): boolean {
    return !!this.#endless && placeNeeded(this.#gifts.boons, id, this.boonRules);
  }
  /** « La Grande Expédition »: the camp of the previous mission comes along (`campArrival.ts`). */
  receiveCamp(camp: ArrivingCamp): boolean {
    return receiveCarriedCamp(this, this.#gifts, camp);
  }
  /**
   * The numbers of a wave as this game meets them: stronger for each king beaten in the
   * endless adventure, as « La Grande Expédition » goes on (`StageRules.strength`), and
   * against the allies of the fourth path rules (`WALK_HP`). Every other game gets them
   * exactly as they are.
   */
  strengthen<T extends { hp: number; damage: number; reward: number }>(stats: T): T {
    if (this.difficulty) {
      const level = DIFFICULTY_FACTORS[this.difficulty];
      stats = { ...stats, hp: stats.hp * level.hp, damage: stats.damage * level.bite };
    }
    if (this.pathRules === 4) {
      const mode = this.#stage ? 'expedition' : this.mission ? 'mission' : 'adventure';
      stats = { ...stats, hp: stats.hp * WALK_HP[mode] };
    }
    if (this.#endless) return endlessStats(stats, this.#endless, this.kings);
    const strength = this.#stage?.strength;
    if (!strength) return stats;
    return { ...stats, hp: stats.hp * strength.hp, damage: stats.damage * strength.bite };
  }
  /** Whether the card of this camp was already answered, in this round. */
  offerAnswered(milestone: Milestone): boolean {
    if (this.#endless) return this.#gifts.answered.has(campKey(this.kings, milestone));
    return this.rewards.choices.some((c) => c.milestone === milestone);
  }
  get feastDuration() {
    return FEAST_DURATION + extraHoneySeconds(this.rewards) + this.boonGain('miel');
  }
  /** Whether the hero may train here: by the wave reached, or by the rank of the mission. */
  get heroTrainingOpen(): boolean {
    const reached = this.mission ? missionById(this.mission.missionId)!.unlockRank : this.wave;
    return reached >= HERO_TRAINING_FROM;
  }
  trainHero(path: 'force' | 'guard'): boolean {
    if (
      this.paused ||
      this.status !== 'preparing' ||
      !this.heroTrainingOpen ||
      spendableGold(this) < HERO_TRAINING_COST ||
      this.campaign.training !== 'none' ||
      (path !== 'force' && path !== 'guard') ||
      !this.units.some((u) => u.kind === 'hero' && u.hp > 0)
    )
      return false;
    this.gold -= HERO_TRAINING_COST;
    this.campaign.training = path;
    this.message = path === 'force' ? TEXT.leHerosEntraineSaForce : TEXT.leHerosEntraineSaGarde;
    return true;
  }
  encourage(): boolean {
    if (
      this.paused ||
      this.status !== 'fighting' ||
      this.encouragementUsed ||
      !this.units.some((u) => u.hp > 0 && kinds[u.kind as Kind].damage > 0)
    )
      return false;
    this.encouragementUsed = true;
    this.encouragementRemaining = ENCOURAGEMENT_SECONDS;
    this.message = TEXT.courageLesAlliesFrappentPlusVite;
    return true;
  }
  recruitCost(kind: Kind) {
    if (freeRecruit(this.rewards, kind)) return 0;
    const price = balanceRecruitPrice(kind, this.balanceRevision);
    const market = this.boonLevel('marche');
    return market ? Math.round(price * (1 - this.boonGain('marche'))) : price;
  }
  /**
   * Takes the card or gift `id` among those offered. In the endless adventure, `replace`
   * names the lasting gift a new one takes the place of when the five places are full.
   */
  chooseReward(id: string, replace?: string): boolean {
    if (this.#endless) return chooseBoon(this, this.#gifts, id, replace);
    const milestone = this.rewards.pending;
    if (
      this.paused ||
      this.status !== 'preparing' ||
      milestone === null ||
      !this.rewardOffer.includes(id as RewardId)
    )
      return false;
    const key = id as RewardId;
    takeCard(this, milestone, key);
    this.rewards.pending = null;
    this.message = fill(TEXT.nExclamationN, REWARDS[key].title, REWARDS[key].detail);
    return true;
  }
  skipReward(): boolean {
    const milestone = this.rewards.pending;
    if (this.paused || this.status !== 'preparing' || milestone === null) return false;
    skipCard(this, this.#gifts, milestone);
    this.rewards.pending = null;
    return true;
  }
  offerFeast(lane: number, flavor: FeastFlavor = 'lure'): boolean {
    if (
      this.paused ||
      this.status !== 'fighting' ||
      this.feastUsed ||
      this.caprice.noHoney ||
      (flavor !== 'lure' && flavor !== 'sticky') ||
      !Number.isInteger(lane) ||
      lane < 0 ||
      lane >= LANES.length ||
      !this.enemyLanes.includes(lane)
    )
      return false;
    this.feast = { lane, remaining: this.feastDuration, flavor };
    this.feastUsed = true;
    this.message =
      flavor === 'sticky'
        ? TEXT.leMielColleAuxEcaillesLesSerpents
        : TEXT.leGouterEstServiLesSerpents;
    return true;
  }
  /** False for an ally of a later revision: this game has never heard of it. */
  knowsAlly(kind: Kind): boolean {
    return Object.hasOwn(kinds, kind) && allyExists(kind, this.balanceRevision);
  }
  isUnlocked(kind: Kind) {
    return (
      typeof kind === 'string' &&
      this.knowsAlly(kind) &&
      this.#unlockedUpTo() >= (unlockWave[kind] ?? 1)
    );
  }
  /**
   * How far the allies are open: the rank of a mission, the wave faced in the great adventure.
   * In the endless adventure, an ally once open stays open: after a king, every one is.
   */
  #unlockedUpTo(): number {
    if (this.mission) return missionById(this.mission.missionId)!.unlockRank;
    return this.kings > 0 ? TOTAL_WAVES : facedWave(this);
  }
  /** Sortes d'alliés retenues pour un caprice « copains » (vide sinon). */
  get capriceKindsChosen(): readonly Kind[] {
    return [...this.#capriceKinds];
  }
  /**
   * Fixe les sortes d'alliés d'un caprice « copains » avant le premier recrutement
   * (écran de préparation) ou à la restauration d'une sauvegarde. Sans choix, les
   * premières sortes recrutées sont retenues.
   */
  chooseCapriceKinds(list: readonly Kind[]): boolean {
    const limit = this.caprice.kinds;
    if (
      !limit ||
      this.status !== 'preparing' ||
      this.#capriceKinds.size ||
      !Array.isArray(list) ||
      list.length < 1 ||
      list.length > limit ||
      new Set(list).size !== list.length ||
      list.some(
        (kind) =>
          kind === 'hero' ||
          !this.isUnlocked(kind) ||
          (this.caprice.noHealers && (kind === 'medic' || kind === 'nurse')),
      )
    )
      return false;
    for (const kind of list) this.#capriceKinds.add(kind);
    return true;
  }
  capriceAllows(kind: Kind): boolean {
    const rules = this.caprice;
    if (rules.noHealers && (kind === 'medic' || kind === 'nurse')) return false;
    return !rules.kinds || this.#capriceKinds.has(kind) || this.#capriceKinds.size < rules.kinds;
  }
  canRecruit(kind: Kind, x: number, y: number): boolean {
    return (
      !this.paused &&
      this.capriceAllows(kind) &&
      !battleOver(this) &&
      kind !== 'hero' &&
      this.isUnlocked(kind) &&
      // An ally offered costs nothing: the coins a caprice keeps in the bank never stop it.
      (this.recruitCost(kind) === 0 || spendableGold(this) >= this.recruitCost(kind)) &&
      isPlacementFree(this.units, x, y, this.level, this.hypot)
    );
  }
  recruit(kind: Kind, x: number, y: number): boolean {
    if (!this.canRecruit(kind, x, y)) return false;
    const voucher = freeRecruit(this.rewards, kind);
    this.gold -= this.recruitCost(kind);
    if (voucher) voucher.used = true;
    addAlly(this, kind, x, y);
    if (this.caprice.kinds) this.#capriceKinds.add(kind);
    this.message = fill(TEXT.nRejointLeCamp, kinds[kind].name);
    return true;
  }
  startWave() {
    if (
      this.paused ||
      this.status !== 'preparing' ||
      this.wave >= this.totalWaves ||
      this.rewards.pending !== null
    )
      return false;
    this.normalizeCamp();
    this.wave++;
    if (!this.mission && (this.wave - 1) % WAVES_PER_CHAPTER === 0)
      this.campaign.chapterMin[chapterIndex(this.wave)] = this.base;
    const plan = this.mission
      ? missionWave(this.mission, this.wave, true, this.#stage?.flood)
      : null;
    this.remaining = (plan?.stats ?? waveStats(this.snakeWave)).count;
    this.spawnTimer = 0;
    this.#waveSeconds = 0;
    this.#lateEggsLaid = 0;
    this.status = 'fighting';
    this.feast = null;
    this.feastUsed = false;
    this.encouragementUsed = false;
    this.encouragementRemaining = 0;
    this.honeyTurns = 0;
    this.eggs = layWaveEggs(this, plan);
    this.message =
      !this.mission && this.wave === TOTAL_WAVES
        ? this.#endless
          ? TEXT.kingSnakeRevient
          : TEXT.laDerniereVagueKingSnakeApproche
        : fill(
            TEXT.vagueNDefendsLeCamp,
            this.#endless ? endlessWave(this.kings, this.wave) : this.wave,
          );
    return true;
  }
  repair() {
    if (this.mission) this.missionMinBase = Math.min(this.missionMinBase, this.base);
    if (
      this.paused ||
      battleOver(this) ||
      spendableGold(this) < REPAIR_COST ||
      this.base >= CRYSTAL_MAX
    )
      return false;
    this.gold -= REPAIR_COST;
    this.base = Math.min(CRYSTAL_MAX, this.base + REPAIR_AMOUNT);
    return true;
  }
  /** A wave that lasts brings one more egg, then another, up to the rule's limit. */
  #layLateEggs(dt: number) {
    const rule = this.#lateEggs;
    if (!rule || this.status !== 'fighting') return;
    this.#waveSeconds += dt;
    if (
      this.#lateEggsLaid >= rule.most ||
      this.#waveSeconds < rule.after + this.#lateEggsLaid * rule.every
    )
      return;
    this.eggs.push(layLateEgg(this, rule, this.#lateEggsLaid++));
    this.message = TEXT.laVagueDureUnNouvelOeufEstApparu;
  }
  step(dt: number) {
    if (this.paused || battleOver(this) || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(MAX_STEP, dt);
    if (this.mission) this.missionMinBase = Math.min(this.missionMinBase, this.base);
    this.time += dt;
    if (this.feast) {
      this.feast.remaining -= dt;
      if (this.feast.remaining <= 1e-9) this.feast = null;
    }
    this.effects = this.effects.filter((e) => (e.life -= dt) > 0);
    this.units = this.units.filter((u) => u.hp > 0);
    spawnNext(this, dt);
    hatchEggs(this, dt);
    this.#layLateEggs(dt);
    tickBosses(this, dt);
    updateConfusion(this, dt);
    updateAllies(this, dt);
    const rankStats = this.strengthen(
      waveStats(this.mission ? this.difficultyWave : this.snakeWave || 1),
    );
    const stats = {
      ...rankStats,
      speed: rankStats.speed * this.caprice.speed,
      damage: rankStats.damage * this.caprice.bite,
    };
    updateEnemies(this, dt, stats);
    collectFallen(this);
    raiseZombies(this, dt);
    tendZombies(this, dt);
    separateAllies(this, dt);
    resolveWave(this, dt, stats);
  }
}
