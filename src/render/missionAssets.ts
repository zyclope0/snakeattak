import { setText as setDisplayText } from '../i18n/dom.ts';
import type Phaser from 'phaser';
import type { Game } from '../game.ts';
import type { Kind } from '../data.ts';
import { kinds } from '../data.ts';
import clayShellUrl from '../assets/illustrated/carapace-argile.webp';
import {
  ALLY_ART,
  ART_SHEETS,
  ATTACK_SHEETS,
  ENEMY_ART,
  enemyArt,
  RISEN_ART,
  GROUND_ART,
  SCENERY_ART,
  KING_ART,
  SHEET,
} from '../art.ts';
import { stageTheme } from './stageLayout.ts';
import { onSceneExit } from './sceneExit.ts';
import { attackSheetsFor } from './attackPose.ts';
import * as TEXT from '../texts/fr/board.ts';
import { fill } from '../texts/fill.ts';
import { waveThreats } from '../ui/threatPreview.ts';
import { setBoardLoading } from '../ui/dom.ts';
import { CLAY_SHELL } from './capriceShell.ts';
/** Select from the rules without advancing them or consuming their random stream. */
function texturesForGame(game: Game): Set<string> {
  const textures = new Set([
    SHEET.alliesFront,
    SHEET.strongholds,
    SHEET.threeBridgesProps,
    SHEET.enemiesMechanical, // Eggs share this sheet.
    SHEET.enemiesOrganic, // Eggs hatch ordinary snakes.
    SHEET.honeyAndUmbrella, // The two honey pots.
    stageTheme(game.level).ground,
  ]);
  const scenery = stageTheme(game.level).scenery;
  if (scenery) textures.add(scenery);
  for (const kind of Object.keys(kinds) as Kind[])
    if (game.isUnlocked(kind)) textures.add(ALLY_ART[kind].texture);
  for (const key of fightingTextures(game)) textures.add(key);
  return textures;
}
/** Sheets of the fighters on the board and of the wave that is fighting or about to come. */
function fightingTextures(game: Game): Set<string> {
  const textures = new Set<string>();
  for (const unit of game.units) textures.add(ALLY_ART[unit.kind as Kind].texture);
  for (const enemy of game.enemies)
    textures.add(enemy.boss ? KING_ART.texture : enemyArt(enemy).texture);
  if (!game.foretold) return textures;
  const local = Math.max(
    1,
    Math.min(game.totalWaves, game.wave + (game.status === 'preparing' ? 1 : 0)),
  );
  // The den signs use this same projection, including flyers and the king's court.
  for (const { kind } of waveThreats(game, local).entries) {
    textures.add(kind === 'king' ? KING_ART.texture : ENEMY_ART[kind].texture);
    // Any ally it bites may get up as a snake in the middle of the wave.
    if (kind === 'zombie') for (const art of Object.values(RISEN_ART)) textures.add(art.texture);
  }
  return textures;
}
const IMAGE_MISSING = TEXT.uneImageNAPasPuArriverReessaie;
const OPTIONAL = new Set(ATTACK_SHEETS.map((sheet) => sheet.key));
/** One Phaser loader, no speculative downloads, and a retryable HTML progress panel. */
export class MissionAssets {
  private failed = new Set<string>();
  private label = document.getElementById('loading-status');
  private retry = document.getElementById('loading-retry');
  private board = document.getElementById('game');
  private current?: Game;
  private loadStarted: number | null = null;
  /** False while only an optional attack sheet is still arriving: no panel for it. */
  private waiting = false;
  private drawn = false;
  /** Attack sheets on their way, two at most: the most urgent ones are not slowed by the rest. */
  private posesArriving = new Set<string>();
  /** Per sheet: how many times it was asked, and not before when it may be asked again. */
  private posesAsked = new Map<string, { tries: number; retryAt: number }>();
  private clayAsked = false;
  private closed = false;
  private exists = (key: string) => this.scene.textures.exists(key);
  constructor(private scene: Phaser.Scene) {
    const progress = (value: number) => {
      if (this.waiting && !this.failed.size)
        this.show(fill(TEXT.preparationDuTerrainN, Math.round(value * 100)));
    };
    const error = (file: Phaser.Loader.File) => {
      if (OPTIONAL.has(file.key)) return; // The fighter keeps its idle image.
      this.failed.add(file.key);
      this.show(IMAGE_MISSING, true);
    };
    const render = (renderer: Phaser.Game['renderer']) => {
      if (!this.drawn) return;
      this.drawn = false;
      if (!('contextLost' in renderer && renderer.contextLost)) this.hide();
    };
    scene.load.on('progress', progress);
    scene.load.on('loaderror', error);
    scene.events.on('render', render);
    if (this.retry)
      this.retry.onclick = () => {
        this.failed.clear();
        if (this.current) this.ready(this.current);
      };
    onSceneExit(scene.events, () => {
      this.closed = true;
      scene.load.off('progress', progress);
      scene.load.off('loaderror', error);
      scene.events.off('render', render);
      if (this.retry) this.retry.onclick = null;
      this.hide();
    });
  }
  preload(game: Game) {
    this.current = game;
    this.loadClayShell(game);
    this.queue(texturesForGame(game));
    this.waiting = true;
    this.show(TEXT.preparationDuTerrain);
  }
  ready(game: Game): boolean {
    this.drawn = false;
    if (game !== this.current) this.loadClayShell(game);
    this.current = game;
    const wanted = texturesForGame(game);
    const missing = new Set([...wanted].filter((key) => !this.scene.textures.exists(key)));
    if (!missing.size) {
      this.waiting = false;
      // Only now: an optional pose never takes bandwidth from an image the mission waits for.
      this.poses(game, wanted);
      return true;
    }
    this.waiting = true;
    if ([...missing].some((key) => this.failed.has(key))) {
      this.show(IMAGE_MISSING, true);
      return false;
    }
    if (!this.scene.load.isLoading()) {
      this.failed.clear();
      this.queue(missing);
      this.show(TEXT.preparationDuTerrain);
      this.scene.load.start();
    }
    return false;
  }
  /** The first full board takes the place of the loading panel on the same frame. */
  afterDraw() {
    this.drawn = this.board?.getAttribute('aria-busy') !== 'false';
  }
  private queue(keys: Set<string>) {
    for (const sheet of ART_SHEETS)
      if (keys.has(sheet.key) && !this.scene.textures.exists(sheet.key))
        this.scene.load.spritesheet(sheet.key, sheet.url, {
          frameWidth: sheet.frameWidth,
          frameHeight: sheet.frameHeight,
        });
    for (const ground of [...GROUND_ART, ...SCENERY_ART])
      if (keys.has(ground.key) && !this.scene.textures.exists(ground.key))
        this.scene.load.image(ground.key, ground.url);
  }
  /** A missing or late optional overlay does not delay the mission. */
  private loadClayShell(game: Game) {
    if (!game.caprice.shellEvery || this.clayAsked || this.exists(CLAY_SHELL.texture)) return;
    this.clayAsked = true;
    const image = new Image();
    image.onload = () => {
      if (!this.closed && !this.exists(CLAY_SHELL.texture))
        this.scene.textures.addImage(CLAY_SHELL.texture, image);
    };
    image.onerror = () => {
      this.clayAsked = false;
    };
    image.src = clayShellUrl;
  }
  /**
   * Optional attack poses follow the sheets the mission requires. They never go through the
   * scene loader: a slow or stalled pose must not delay those. The fighters on the board and
   * the coming wave are served first, two files at a time, so the first blows have their
   * image even on a slow line; a file that failed is asked once more, later.
   */
  private poses(game: Game, keys: Set<string>) {
    if (this.posesArriving.size >= 2) return;
    const sheets = attackSheetsFor(keys, this.exists);
    if (!sheets.length) return;
    const now = performance.now();
    for (const sheet of attackSheetsFor(keys, this.exists, fightingTextures(game))) {
      if (this.posesArriving.size >= 2) return;
      const asked = this.posesAsked.get(sheet.key);
      if (this.posesArriving.has(sheet.key) || (asked && (asked.tries >= 2 || now < asked.retryAt)))
        continue;
      this.posesAsked.set(sheet.key, { tries: (asked?.tries ?? 0) + 1, retryAt: now + 10_000 });
      this.posesArriving.add(sheet.key);
      const image = new Image();
      const add = () => {
        this.posesArriving.delete(sheet.key);
        if (this.closed || this.scene.textures.exists(sheet.key)) return;
        this.scene.textures.addSpriteSheet(sheet.key, image, {
          frameWidth: sheet.frameWidth,
          frameHeight: sheet.frameHeight,
        });
      };
      // Decoded off the main thread where the browser can: no hitch in the middle of a wave.
      image.onload = () => {
        if (typeof image.decode === 'function') image.decode().then(add, add);
        else add();
      };
      image.onerror = () => this.posesArriving.delete(sheet.key);
      image.src = sheet.url;
    }
  }
  private show(text: string, failed = false) {
    if (this.loadStarted === null) this.loadStarted = performance.now();
    setBoardLoading(true);
    if (this.label) setDisplayText(this.label, text);
    if (this.retry) this.retry.hidden = !failed;
  }
  private hide() {
    if (this.loadStarted !== null && this.board) {
      this.board.dataset.loadDurationMs = String(performance.now() - this.loadStarted);
      this.loadStarted = null;
    }
    setBoardLoading(false);
  }
}
