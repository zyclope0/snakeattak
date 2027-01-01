import {
  CLAY_SHELL,
  CLAY_SHELL_ASPECT,
  shellAnchor,
  shellGeometry,
  drawCapriceShell,
} from './capriceShell.ts';
import { Figurines } from './figurines.ts';
import type { PreparedFrame, Rim } from './figurines.ts';
import { isFlying, flightLift } from '../flying.ts';
import Phaser from 'phaser';
import { blowFacing, characterMotion } from './characterMotion.ts';
import type { CharacterAction } from './characterMotion.ts';
import { poseArt } from './attackPose.ts';
import { feastPoint, stickySpeed } from '../tactics.ts';
import { actorSize, spriteFlip } from './actorLayout.ts';
import {
  ALLY_ART,
  enemyArt,
  KING_ART,
  EGG_ART,
  HONEY_ART,
  HONEY_STICKY_ART,
  UMBRELLA_CLOSED_ART,
  RHINO_COIL_ART,
  attackArt,
  SHEET,
} from '../art.ts';
import type { Egg, Entity, Game } from '../game.ts';
import type { Rising } from '../engine/zombie.ts';
import { enemySpeed } from '../enemies.ts';
import type { Kind } from '../data.ts';
import type { Arrival, Presentation } from './presentation.ts';
import { ACTION_SECONDS, PLACED_SECONDS, visualPose } from './presentation.ts';
import { FramePool } from './framePool.ts';
import { onSceneExit } from './sceneExit.ts';
import { inRiver } from '../navigation.ts';
import { eggDepth, standingDepth } from './boardDepth.ts';
import * as DEPTH from './boardLayers.ts';
import * as BOARD_COLOR from './palette.ts';
type Graphics = Phaser.GameObjects.Graphics;
/** Warm paper white, softer than a pure white flash. */
const FLASH = 0xfff4dc;
/**
 * The colours of a camp: red-orange for living threats, dark green for allies. `rimWidth` is
 * the thickness of the rim in board units, `rimAlpha` its opacity: a threat must stand out at
 * a glance; an ally only needs a quiet line that lifts it off the ground. The ground ring
 * carries the camp colour too: the rim itself can stay thin.
 */
type Camp = {
  rim: number;
  rimWidth: number;
  rimAlpha: number;
  ring: number;
  ringWidth: number;
  ringAlpha: number;
};
const ENEMY_CAMP: Camp = {
    rim: BOARD_COLOR.serpentRim,
    rimWidth: 1.7,
    rimAlpha: 0.94,
    ring: 0xc9603c,
    ringWidth: 2,
    ringAlpha: 0.8,
  },
  ALLY_CAMP: Camp = {
    rim: 0x233d36,
    rimWidth: 1.1,
    rimAlpha: 0.82,
    ring: 0xe5efdb,
    ringWidth: 1.5,
    ringAlpha: 0.5,
  };
/** A thin shadow outside the orange rim keeps overlapping snakes distinct. */
const ENEMY_KEYLINE = { color: 0x4c352d, width: 1.45 };
/** Where a figure stands in its frame: between its feet. */
/** How far a swimming spinosaurus sinks into the river. */
const SWIM_SINK = 12;
const FOOT_X = 0.5,
  FOOT_Y = 0.82;
/** Visual seconds a snake takes to come out of its den or its egg. */
const EMERGE_SECONDS = 0.35;
/** Where and how large a figure is drawn in this frame. */
type Stance = {
  x: number;
  y: number;
  width: number;
  height: number;
  alpha: number;
  depth: number;
  angle: number;
  flip: boolean;
  flying: boolean;
  /** Height of its hop, negative upwards: the shadow shrinks under it. */
  hop: number;
  /** How fresh its last wound is, from 1 down to 0. */
  hurt: number;
};
/** The resting image of a fighter; an umbrella snake closes its umbrella when it stops. */
function idleArt(unit: Entity) {
  if (unit.kind !== 'snake') return ALLY_ART[unit.kind as Kind];
  // A ring of the hidden boss is no snake figure: its own layer draws the body.
  if (unit.chainRing) return undefined;
  if (unit.boss) return KING_ART;
  if (unit.variant === 'umbrella' && unit.state !== 'move') return UMBRELLA_CLOSED_ART;
  // The only warning of a rhinoceros charge: it coils up, and stays so while it charges.
  if (unit.rush) return RHINO_COIL_ART;
  return enemyArt(unit);
}
/** Coiled up before the charge; the charge pose while it runs, once its sheet is loaded. */
function rushArt(coiled: boolean, loaded: (texture: string) => boolean) {
  const charge = coiled ? undefined : attackArt(RHINO_COIL_ART);
  return charge && loaded(charge.texture) ? charge : RHINO_COIL_ART;
}
/** A clockwork snake at half health or less has lost a gear. */
function isCracked(unit: Entity): boolean {
  return unit.variant === 'clockwork' && unit.hp <= unit.maxHp * 0.5;
}
/** A spring snake on the move is flattened or stretched by the beat of its speed. */
function springStretch(unit: Entity, time: number, reduced: boolean): number {
  if (unit.variant !== 'spring' || unit.state !== 'move' || reduced) return 0;
  return enemySpeed('spring', time) > 1 ? -0.06 : 0.06;
}
/** An ally placed `landed` seconds ago pops up to its size, a little beyond, and settles. */
function placedPop(landed: number | undefined): number {
  return landed === undefined
    ? 1
    : 0.55 + 0.45 * Phaser.Math.Easing.Back.Out(landed / PLACED_SECONDS);
}
/** From 0 to 1 while the snake `id` comes out of its den or its egg; 1 once it is out. */
function emergence(arrivals: readonly Arrival[], id: number): number {
  for (const arrival of arrivals)
    if (arrival.id === id) return Math.min(1, arrival.age / EMERGE_SECONDS);
  return 1;
}
/** A fresh wound, a lost gear and sticky honey each tint the body; white leaves it as drawn. */
function bodyTint(unit: Entity, game: Game, hurt: number): number {
  if (hurt > 0.55) return 0xffdfbc;
  if (isCracked(unit)) return 0xf3d6a0;
  if (unit.hypnotisedBy !== undefined) return BOARD_COLOR.hypnosis;
  if (unit.kind === 'snake' && stickySpeed(unit, game.feast, game.level) < 1) return 0xdcefc1;
  return 0xffffff;
}
/** A diamond of the given half-width, with its points at `top`, `middle` and `bottom`. */
function fillDiamond(
  g: Graphics,
  x: number,
  top: number,
  middle: number,
  bottom: number,
  half: number,
) {
  g.beginPath();
  g.moveTo(x, top);
  g.lineTo(x + half, middle);
  g.lineTo(x, bottom);
  g.lineTo(x - half, middle);
  g.lineTo(x, top);
  g.fillPath();
}
/** What a blow leaves in the air for an instant: a stomp, a raised shield, a slash. */
function drawBlowMark(unit: Entity, action: CharacterAction, ink: Graphics, reduced: boolean) {
  if (unit.kind === 'dino') {
    const t = Math.min(1, action.age / 0.5);
    ink.lineStyle(2, 0xdadfa0, (1 - t) * 0.65);
    ink.strokeEllipse(
      unit.x,
      unit.y + 16,
      38 + (reduced ? 0 : t * 45),
      16 + (reduced ? 0 : t * 20),
    );
  }
  if (action.kind === 'block' && unit.kind === 'shield') {
    ink.lineStyle(3, 0xb7e4ed, (1 - action.age / ACTION_SECONDS) * 0.9);
    ink.strokeEllipse(unit.x, unit.y - 15, 40, 56);
  }
  if (unit.kind === 'ninja' && action.age < 0.25) {
    ink.lineStyle(3, 0xd5c4e5, (1 - action.age / 0.25) * 0.7);
    ink.lineBetween(unit.x + unit.facing * 12, unit.y - 24, unit.x + unit.facing * 35, unit.y - 8);
  }
}
/** The gear a cracked clockwork snake has lost. */
function drawLostGear(unit: Entity, ink: Graphics) {
  ink.lineStyle(2, 0xe0ae57, 0.8);
  ink.strokeCircle(unit.x + 23, unit.y - 17, 6);
  ink.lineBetween(unit.x + 20, unit.y - 20, unit.x + 26, unit.y - 14);
}
/**
 * A bitten ally wears the tooth marks of the zombie snake: a pale tag with two black fangs. It
 * stands on the other side of the head from the question mark of the rattlesnake.
 */
function drawBite(unit: Entity, size: number, ink: Graphics) {
  const x = unit.x - 18,
    y = unit.y - size * 0.68 - 10;
  ink.fillStyle(0x2b3524, 0.96);
  ink.fillRoundedRect(x - 10, y - 10, 20, 20, 6);
  ink.fillStyle(0xd3eda4, 1);
  ink.fillRoundedRect(x - 8, y - 8, 16, 16, 5);
  ink.fillStyle(0x2b3524, 1);
  ink.fillTriangle(x - 6, y - 5, x - 1, y - 5, x - 3.5, y + 5);
  ink.fillTriangle(x + 1, y - 5, x + 6, y - 5, x + 3.5, y + 5);
}
/** A poisoned ally wears one drop for each bandage it still needs, above the tooth marks. */
function drawVenom(unit: Entity, drops: number, size: number, ink: Graphics) {
  const x = unit.x - 18,
    y = unit.y - size * 0.68 - (unit.bitten ? 31 : 10),
    half = drops > 1 ? 11 : 8;
  ink.fillStyle(0x2b3524, 0.96);
  ink.fillRoundedRect(x - half, y - 10, half * 2, 20, 6);
  ink.fillStyle(BOARD_COLOR.venom, 1);
  for (let i = 0; i < drops; i++) {
    const dx = x + (i - (drops - 1) / 2) * 9;
    ink.fillTriangle(dx, y - 7, dx - 3.4, y + 1, dx + 3.4, y + 1);
    ink.fillCircle(dx, y + 2.5, 3.8);
  }
}
/** A hypnotised ally wears the spiral of its snake where the question mark of doubt goes. */
function drawSpiral(unit: Entity, size: number, ink: Graphics) {
  const x = unit.x + 18,
    y = unit.y - size * 0.68 - 10;
  ink.fillStyle(0x3c2c56, 0.96);
  ink.fillCircle(x, y, 12);
  ink.lineStyle(2, BOARD_COLOR.hypnosis, 1);
  ink.beginPath();
  for (let i = 0; i <= 24; i++) {
    const angle = (i / 24) * Math.PI * 4.5,
      reach = 1 + (i / 24) * 8;
    const px = x + Math.cos(angle) * reach,
      py = y + Math.sin(angle) * reach;
    if (i) ink.lineTo(px, py);
    else ink.moveTo(px, py);
  }
  ink.strokePath();
}
/** The clay of a fallen ally turns pale green before it gets up; it shakes at the very end. */
const RISING_TINT = 0xb9d48c;
const RISING_SIZE = 62;
const RISING_SHAKE = 0.8;
export class Actors {
  private figurines: Figurines;
  /** The Canvas renderer cannot tint an image: it shows a prepared pale silhouette instead. */
  private canvas: boolean;
  private pieces: FramePool<string, Phaser.GameObjects.Image>;
  private shells: FramePool<number, Graphics>;
  private shadows: Graphics;
  private loaded = (texture: string) => this.scene.textures.exists(texture);
  /** One stance filled again for every fighter: nothing is allocated per figure. */
  private stance: Stance = {
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    alpha: 1,
    depth: 0,
    angle: 0,
    flip: false,
    flying: false,
    hop: 0,
    hurt: 0,
  };
  constructor(private scene: Phaser.Scene) {
    this.figurines = Figurines.of(scene);
    this.canvas = scene.game.renderer.type === Phaser.CANVAS;
    this.shells = new FramePool({
      maxIdle: 128,
      create: () => scene.add.graphics(),
      activate: (g) => {
        g.setVisible(true).setActive(true).addToDisplayList();
      },
      deactivate: (g) => {
        g.setVisible(false).setActive(false).removeFromDisplayList();
      },
      destroy: (g) => g.destroy(),
    });
    this.shadows = scene.add.graphics().setDepth(DEPTH.groundMarks);
    this.pieces = new FramePool({
      maxIdle: 384,
      create: () => scene.add.image(0, 0, SHEET.alliesFront, 0),
      activate: (image) => {
        // An egg or honey pot can reuse a former tilted/tinted silhouette.
        image
          .addToDisplayList()
          .setActive(true)
          .setVisible(true)
          .setAlpha(1)
          .setRotation(0)
          .setFlip(false, false)
          .clearTint()
          .setOrigin(0.5);
      },
      deactivate: (image) => {
        image.setVisible(false).setActive(false).removeFromDisplayList();
      },
      destroy: (image) => image.destroy(),
    });
    onSceneExit(scene.events, () => {
      this.pieces.clear();
      this.shells.clear();
    });
  }
  private piece(key: string, art: { texture: string; frame: number | string }) {
    const image = this.pieces.acquire(key);
    if (image.texture.key !== art.texture || String(image.frame.name) !== String(art.frame))
      image.setTexture(art.texture, art.frame);
    return image;
  }
  draw(game: Game, presentation: Presentation, ink: Graphics, reduced: boolean) {
    this.pieces.beginFrame();
    this.shells.beginFrame();
    this.shadows.clear();
    for (const unit of game.units) this.drawFighter(unit, game, presentation, ink, reduced);
    for (const unit of game.enemies) this.drawFighter(unit, game, presentation, ink, reduced);
    for (const body of game.rising) this.drawRising(body, presentation.clock, reduced);
    for (const egg of game.eggs) this.drawEgg(egg, game.time, ink, reduced);
    if (game.feast) this.drawHoneyPot(game, game.feast);
    this.pieces.endFrame();
    this.shells.endFrame();
  }
  private drawFighter(
    unit: Entity,
    game: Game,
    presentation: Presentation,
    ink: Graphics,
    reduced: boolean,
  ) {
    const idle = idleArt(unit);
    if (!idle) return;
    const enemy = unit.kind === 'snake',
      camp = enemy ? ENEMY_CAMP : ALLY_CAMP;
    const size = shellGeometry(actorSize(unit.kind, unit.variant, unit.boss), !!unit.shell).size;
    const action = presentation.actions.get(unit.id);
    // Body, rim and flash all use this one frame: the rim always has the shape of
    // the image it surrounds.
    const art = unit.rush
      ? rushArt(unit.rush.coil > 0, this.loaded)
      : poseArt(idle, action, reduced, this.loaded);
    const figurine = this.figurines.figurine(
      art,
      size,
      size,
      camp.rim,
      camp.rimWidth,
      camp.rimAlpha,
      FOOT_X,
      FOOT_Y,
      enemy ? ENEMY_KEYLINE : undefined,
    );
    const stance = this.stanceOf(unit, size, action, game, presentation, reduced);
    // Only a spinosaurus goes into the river: it sinks to the belly, without a shadow.
    const swimming = !enemy && inRiver(unit.x, unit.y);
    if (swimming) stance.y += SWIM_SINK;
    else if (!stance.flying) this.drawShadow(unit, camp, size, stance.hop);
    // One pale flash per blow, 100 ms, never restarted within 0.3 s: no strobe.
    const flash = !reduced && (presentation.flashes.get(unit.id) ?? 1) < 0.1;
    this.drawRim(unit.id, figurine.rim, stance);
    const body = this.drawBody(
      unit.id,
      flash && this.canvas ? this.figurines.fill(art, size, size, FLASH) : figurine.body,
      stance,
    );
    if (flash) body.setTintFill(FLASH);
    else body.setTint(bodyTint(unit, game, stance.hurt));
    if (unit.shell) this.drawShell(unit, stance, idle === UMBRELLA_CLOSED_ART);
    if (swimming) this.drawWater(unit.id, stance, game.time, reduced);
    this.health(
      unit,
      ink,
      unit.boss ? 82 : unit.kind === 'tank' ? 50 : 38,
      unit.boss ? 103 : size * 0.7 + (stance.flying ? flightLift : 0),
    );
    if (unit.hypnotisedBy !== undefined) drawSpiral(unit, size, ink);
    else if (!enemy && unit.confusedFor > 0) this.confusion(unit, size, ink);
    if (unit.bitten) drawBite(unit, size, ink);
    if (unit.venom) drawVenom(unit, unit.venom.heals, size, ink);
    if (action) drawBlowMark(unit, action, ink, reduced);
    if (isCracked(unit)) drawLostGear(unit, ink);
  }
  /**
   * Where the figure of a fighter goes and how its clay is stretched: by its walk and its
   * blow, by a wound, by its entrance. Returns the stance shared by every fighter: read it
   * before the next call.
   */
  private stanceOf(
    unit: Entity,
    size: number,
    action: CharacterAction | undefined,
    game: Game,
    presentation: Presentation,
    reduced: boolean,
  ): Stance {
    const enemy = unit.kind === 'snake',
      flying = isFlying(unit),
      u = visualPose(unit, presentation.clock, presentation.reactions, reduced),
      motion = characterMotion(
        unit,
        presentation.clock,
        action,
        reduced,
        presentation.gaits.get(unit.id),
        flying,
      );
    const hurt = presentation.reactions.get(unit.id)?.hurt ?? 0,
      squash = reduced ? 0 : hurt * 0.14,
      pop = enemy || reduced ? 1 : placedPop(presentation.placed.get(unit.id)),
      spring = springStretch(unit, game.time, reduced),
      emerge = enemy ? emergence(presentation.arrivals, unit.id) : 1,
      entryScale = reduced ? 1 : 0.82 + emerge * 0.18;
    const stance = this.stance;
    stance.width = size * (1 - spring) * entryScale * motion.sx * (1 + squash) * pop;
    stance.height = size * (1 + spring) * entryScale * motion.sy * (1 - squash) * pop;
    stance.x = u.x + motion.dx;
    stance.y = u.y + 18 + motion.dy - (flying ? flightLift : 0);
    stance.alpha = 0.25 + emerge * 0.75;
    stance.depth = standingDepth(unit.y);
    stance.angle = motion.angle;
    // The image keeps the side of the blow until the swing is over.
    stance.flip = spriteFlip(unit.kind, unit.variant, blowFacing(unit.facing, action));
    stance.flying = flying;
    stance.hop = motion.dy;
    stance.hurt = hurt;
    return stance;
  }
  private drawShadow(unit: Entity, camp: Camp, size: number, hop: number) {
    // The shadow stays on the ground and shrinks a little under a hop.
    const air = 1 + Math.min(0, hop) * 0.03;
    this.shadows.fillStyle(0x263f34, 0.18);
    this.shadows.fillEllipse(unit.x + 2, unit.y + 13, size * 0.58 * air, size * 0.17 * air);
    this.shadows.lineStyle(camp.ringWidth, camp.ring, camp.ringAlpha);
    this.shadows.strokeEllipse(unit.x, unit.y + 12, size * 0.55, size * 0.17);
  }
  /**
   * One thin rim behind the body, with the body's own transform: no ghost, no per-actor
   * effect pass.
   */
  private drawRim(id: number, rim: Rim, stance: Stance) {
    this.piece(`edge:${id}`, rim)
      .setOrigin(rim.originX, rim.originY)
      .setPosition(stance.x, stance.y)
      .setDisplaySize(stance.width * rim.scaleX, stance.height * rim.scaleY)
      .setAlpha(stance.alpha)
      .setRotation(stance.angle)
      .setFlipX(stance.flip)
      .setDepth(stance.depth - 0.00002);
  }
  private drawBody(id: number, art: PreparedFrame, stance: Stance) {
    return this.piece(`entity:${id}`, art)
      .setOrigin(FOOT_X, FOOT_Y)
      .setPosition(stance.x, stance.y)
      .setDisplaySize(stance.width, stance.height)
      .setAlpha(stance.alpha)
      .setRotation(stance.angle)
      .setFlipX(stance.flip)
      .setDepth(stance.depth);
  }
  /** The shell of a caprice sits on the back of its snake and follows its every move. */
  private drawShell(unit: Entity, stance: Stance, closedUmbrella: boolean) {
    const { id, variant } = unit;
    const anchor = shellAnchor(variant, closedUmbrella);
    const flip = stance.flip ? -1 : 1;
    const localX = (anchor.x - FOOT_X) * stance.width * flip;
    const localY = (anchor.y - FOOT_Y) * stance.height;
    const cos = Math.cos(stance.angle);
    const sin = Math.sin(stance.angle);
    const x = stance.x + localX * cos - localY * sin;
    const y = stance.y + localX * sin + localY * cos;
    const width = stance.width * anchor.width;
    const height = stance.height * anchor.width * CLAY_SHELL_ASPECT;
    const depth = stance.depth + 0.00001;
    if (this.loaded(CLAY_SHELL.texture)) {
      this.piece(`shell:${id}`, CLAY_SHELL)
        .setOrigin(0.5)
        .setPosition(x, y)
        .setDisplaySize(width, height)
        .setAlpha(stance.alpha)
        .setRotation(stance.angle)
        .setFlipX(stance.flip)
        .setDepth(depth);
      return;
    }
    const shell = this.shells.acquire(id);
    shell
      .clear()
      .setPosition(x, y)
      .setRotation(stance.angle)
      .setScale(flip, 1)
      .setAlpha(stance.alpha)
      .setDepth(depth);
    drawCapriceShell(shell, width, height);
  }
  /**
   * The river in front of a swimming spinosaurus: a band of water over its legs, with two
   * ripples. It uses the pool of the shells (one drawing per fighter): an ally has no shell.
   */
  private drawWater(id: number, stance: Stance, time: number, reduced: boolean) {
    const water = this.shells.acquire(id);
    const ripple = reduced ? 0 : Math.sin(time * 5 + id) * 3;
    water
      .clear()
      .setPosition(stance.x, stance.y)
      .setRotation(0)
      .setScale(1, 1)
      .setAlpha(stance.alpha)
      .setDepth(stance.depth + 0.00001);
    // Over the legs, from the feet to the belly.
    const width = stance.width * 0.95,
      surface = -stance.height * 0.06;
    water.fillStyle(BOARD_COLOR.river, 0.95);
    water.fillEllipse(0, surface, width, stance.height * 0.4);
    water.lineStyle(3, BOARD_COLOR.ripple, 0.9);
    water.strokeEllipse(0, surface - 4, width * 0.75 + ripple, stance.height * 0.14);
    water.strokeEllipse(0, surface, width + ripple, stance.height * 0.3);
  }
  /** An egg, with the ring that closes as it gets ready to hatch; it wobbles near the end. */
  private drawEgg(egg: Egg, time: number, ink: Graphics, reduced: boolean) {
    const progress = 1 - egg.hatchIn / egg.duration,
      wobble = progress > 0.7 && !reduced ? Math.sin(time * 20) * 0.045 : 0;
    this.piece(`egg:${egg.id}`, this.figurines.image(EGG_ART, 54, 61))
      .setOrigin(0.5, 0.8)
      .setPosition(egg.x, egg.y + 14)
      .setDisplaySize(54, 61)
      .setRotation(wobble)
      .setDepth(eggDepth(egg.y));
    ink.lineStyle(2, BOARD_COLOR.parchment, 0.65);
    ink.beginPath();
    ink.arc(egg.x, egg.y + 5, 20, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
    ink.strokePath();
  }
  /** An ally lying where it fell, about to get up as a snake. */
  private drawRising(body: Rising, clock: number, reduced: boolean) {
    const shake = reduced || body.riseIn > RISING_SHAKE ? 0 : Math.sin(clock * 40) * 0.09;
    this.piece(
      `rising:${body.id}`,
      this.figurines.image(ALLY_ART[body.kind], RISING_SIZE, RISING_SIZE),
    )
      .setOrigin(0.5)
      .setPosition(body.x, body.y + 8)
      .setDisplaySize(RISING_SIZE, RISING_SIZE)
      .setRotation(-Math.PI / 2 + shake)
      .setTint(RISING_TINT)
      .setDepth(standingDepth(body.y));
  }
  private drawHoneyPot(game: Game, feast: NonNullable<Game['feast']>) {
    const pot = feastPoint(feast, game.level);
    this.piece(
      'honey',
      this.figurines.image(feast.flavor === 'sticky' ? HONEY_STICKY_ART : HONEY_ART, 55, 55),
    )
      .setOrigin(0.5, 0.8)
      .setPosition(pot.x, pot.y + 6)
      .setDisplaySize(55, 55)
      .setDepth(DEPTH.honeyPot);
  }
  private confusion(u: Entity, size: number, ink: Graphics) {
    const x = u.x + 18,
      y = u.y - size * 0.68 - 10;
    ink.fillStyle(0x3c2c56, 0.96);
    ink.fillRoundedRect(x - 8, y - 10, 17, 22, 6);
    ink.lineStyle(1.5, BOARD_COLOR.confusion, 1);
    ink.strokeRoundedRect(x - 8, y - 10, 17, 22, 6);
    ink.lineStyle(2, BOARD_COLOR.confusion, 1);
    ink.beginPath();
    ink.arc(x, y - 3, 3.5, Math.PI, Math.PI * 2.65);
    ink.strokePath();
    ink.lineBetween(x - 1.5, y + 1, x - 1.5, y + 3);
    ink.fillStyle(BOARD_COLOR.confusion, 1);
    ink.fillCircle(x - 1.5, y + 7, 1.3);
  }
  /** The camp mark under the feet, and the health bar once the fighter is wounded. */
  private health(u: Entity, g: Graphics, width: number, offset: number) {
    g.fillStyle(0x203a35, 0.96);
    if (u.kind === 'snake') {
      g.fillTriangle(u.x - 7, u.y + 24, u.x + 7, u.y + 24, u.x, u.y + 13);
      g.fillStyle(0xffb57d, 1);
      g.fillTriangle(u.x - 4, u.y + 22, u.x + 4, u.y + 22, u.x, u.y + 16);
    } else {
      fillDiamond(g, u.x, u.y + 12, u.y + 19, u.y + 26, 7);
      g.fillStyle(0x91e1f2, 1);
      fillDiamond(g, u.x, u.y + 14, u.y + 19, u.y + 24, 4);
    }
    if (!u.boss && u.hp >= u.maxHp) return;
    g.fillStyle(0x263d2e, 0.82);
    g.fillRoundedRect(u.x - width / 2 - 2, u.y - offset, width + 4, 7, 3);
    g.fillStyle(u.kind === 'snake' ? 0xe4a66b : 0xa7c878);
    g.fillRoundedRect(u.x - width / 2, u.y - offset + 2, width * Math.max(0, u.hp / u.maxHp), 3, 1);
  }
}
