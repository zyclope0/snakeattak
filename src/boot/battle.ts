import { bindBoardResize } from '../render/boardResize.ts';
import { watchBoard } from '../failureWatch.ts';
import { BattleScene } from '../render/BattleScene.ts';
import { BOARD_WIDTH, BOARD_HEIGHT, bindBoardResolution } from '../render/boardResolution.ts';
import { visualSettings } from '../render/visualSettings.ts';
import Phaser from 'phaser';
import { byId } from '../ui/dom.ts';
import { FRAME_RATE_TARGET } from '../render/frameRate.ts';

/**
 * The board: Phaser and its battle scene, the canvas fitted to the screen, the window shown
 * when a frame stops it, and the advertising of the website beside it.
 */
export function mountBattle(
  attach: (game: Phaser.Game, invalidate: () => void) => void,
  stopped: (detail: string) => void,
  ...sceneArguments: ConstructorParameters<typeof BattleScene>
): Promise<BattleScene> {
  const scene = new BattleScene(...sceneArguments);
  const phaser = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    // The board in world units; `bindBoardResolution` enlarges the canvas to the screen's pixels.
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
    backgroundColor: '#6a8b59',
    scene: [scene],
    render: { antialias: true },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    audio: { noAudio: true },
    // A limit, so that Phaser steps through its limited path; `limitFrames` sets it to the screen.
    fps: { limit: FRAME_RATE_TARGET },
  });
  // Every frame is drawn until the screen is measured (Phaser 3.90 reads `_limitRate`).
  (phaser.loop as unknown as { _limitRate: number })._limitRate = 0;
  void import('../render/frameLimit.ts').then(({ limitFrames }) => limitFrames(phaser.loop));
  const invalidateBoard = bindBoardResize(phaser, byId('game'));
  // A frame that throws stops the board for good: the child is told, and offered to start again.
  const { loop } = phaser;
  // The home supplies the window: the day the board stops, nothing has to be fetched.
  watchBoard({ frame: () => loop.frame, running: () => loop.running }, stopped);
  if (import.meta.env.MODE === 'ads-preview') {
    let destroyed = false;
    let release: (() => void) | undefined;
    phaser.events.once('destroy', () => {
      destroyed = true;
      release?.();
    });
    void import('../ui/webAds/preview.ts').then(({ bindWebAdPreview }) => {
      if (!destroyed) release = bindWebAdPreview({ onBoardMoved: invalidateBoard });
    });
  }
  bindBoardResolution(phaser, () => visualSettings.light);
  attach(phaser, invalidateBoard);
  // Classic Snake uses the scene's textures and events while the home is still showing.
  if (phaser.isRunning) return Promise.resolve(scene);
  return new Promise((resolve) =>
    phaser.events.once(Phaser.Core.Events.READY, () => resolve(scene)),
  );
}
