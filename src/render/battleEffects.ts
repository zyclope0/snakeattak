import type Phaser from 'phaser';
import { battleOver, type Game } from '../game.ts';
import { addCanvasText, setCanvasText } from '../i18n/phaser.ts';
import * as TEXT from '../texts/fr/board.ts';
import { fill } from '../texts/fill.ts';
import * as DEPTH from './boardLayers.ts';
import { BOARD_WIDTH, BOARD_HEIGHT, readableBoardSize } from './boardResolution.ts';
import { BODY_FONT } from './fonts.ts';
import type { Presentation } from './presentation.ts';
import { victoryCopy, defeatCopy } from './resultCopy.ts';
import { EffectTrails } from './effectTrails.ts';

const CONFETTI = [0xeacd79, 0xb9d795, 0xf0b08c, 0xa8d6de, 0xf6ecd0];
/** Burst length; the calm falling confetti takes over afterwards. */
const CONFETTI_BURST = 2.4;

/** The visual effects loaded after the first camp is ready. */
export function createBattleEffects(scene: Phaser.Scene) {
  return { trails: new EffectTrails(scene), drawOutcome: createBattleOutcome(scene) };
}

/** The accessible HTML result owns the heading and actions. This adds the canvas finish. */
function createBattleOutcome(scene: Phaser.Scene) {
  const shade = scene.add.rectangle(
    BOARD_WIDTH / 2,
    BOARD_HEIGHT / 2,
    BOARD_WIDTH,
    BOARD_HEIGHT,
    0x082a23,
    0.82,
  );
  const centredLine = (y: number, fontSize: string, color: string) =>
    addCanvasText(scene.add, 550, y, '', {
      fontFamily: BODY_FONT,
      fontSize,
      color,
      align: 'center',
      wordWrap: { width: 1040 },
    }).setOrigin(0.5);
  const subtitle = centredLine(300, '21px', '#deebd0');
  const stats = centredLine(358, '18px', '#d9e9c7');
  const celebration = scene.add.graphics();
  const overlay = scene.add
    .container(0, 0, [shade, celebration, subtitle, stats])
    .setDepth(DEPTH.resultOverlay)
    .setVisible(false);
  let textSize = 0;
  let fittedWidth = 0;
  return (game: Game, presentation: Presentation, reduced: boolean) => {
    const end = battleOver(game);
    overlay.setVisible(end);
    stats.setVisible(end);
    celebration.clear();
    if (!end) return;
    // The board is drawn at about half size on a phone: keep 13 CSS px at least.
    const size = readableBoardSize(scene, 18, 13.5);
    if (textSize !== size || fittedWidth !== scene.scale.width) {
      textSize = size;
      fittedWidth = scene.scale.width;
      subtitle.setFontSize(Math.max(21, size));
      stats.setFontSize(size);
    }
    setCanvasText(
      subtitle,
      game.status === 'won' ? victoryCopy(game).subtitle : defeatCopy(game).subtitle,
    );
    setCanvasText(
      stats,
      game.ending?.stats ??
        fill(TEXT.nSerpentsRepoussesNAllies, game.kills, game.units.length, Math.ceil(game.base)),
    ).setY(300 + subtitle.height / 2 + 16 + stats.height / 2);
    if (game.status === 'won')
      drawCelebration(celebration, presentation.victoryAge, presentation.clock, reduced);
  };
}

/**
 * The paper of a victory won `victoryAge` visual seconds ago: a burst from both lower corners,
 * then a calm fall. With reduced motion the paper appears at once and stays still.
 */
function drawCelebration(
  g: Phaser.GameObjects.Graphics,
  victoryAge: number,
  clock: number,
  reduced: boolean,
) {
  const burst = reduced ? Infinity : victoryAge;
  if (burst < CONFETTI_BURST) drawConfettiBurst(g, burst);
  else drawFallingConfetti(g, Math.min(1, burst - CONFETTI_BURST), clock, reduced);
}

/** Thirty-two papers falling at one speed; `rise` fades them in after the burst. */
function drawFallingConfetti(
  g: Phaser.GameObjects.Graphics,
  rise: number,
  clock: number,
  reduced: boolean,
) {
  for (let i = 0; i < 32; i++) {
    const x = (i * 173 + 42) % BOARD_WIDTH,
      y = reduced ? 80 + ((i * 37) % 450) : (i * 71 + clock * 42) % 580;
    g.fillStyle(i % 2 ? 0xeacd79 : 0xb9d795, 0.7 * rise);
    g.fillRect(x, y, 5, 9);
  }
}

/** Closed-form paper burst from both lower corners: no state, no allocation. */
function drawConfettiBurst(g: Phaser.GameObjects.Graphics, age: number) {
  const fade = Math.min(1, (CONFETTI_BURST - age) / 0.5);
  if (fade <= 0) return;
  for (let i = 0; i < 36; i++) {
    const left = i % 2 === 0,
      a = (i * 0.618034) % 1,
      b = (i * 0.754878 + 0.3) % 1;
    const vx = (left ? 1 : -1) * (90 + a * 380),
      vy = 620 + b * 380,
      t = Math.max(0, age - (i % 3) * 0.05);
    const x = (left ? 140 : 960) + vx * t * (1 - t * 0.14),
      y = 628 - vy * t + 470 * t * t;
    if (y > 624) continue;
    const flip = Math.cos(t * 7 + i);
    g.fillStyle(CONFETTI[i % CONFETTI.length], 0.92 * fade);
    g.fillRect(x - (1.5 + Math.abs(flip) * 4), y - 6, 3 + Math.abs(flip) * 8, 12);
  }
}
