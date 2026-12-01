import type Phaser from 'phaser';
import type { EnemyKind } from '../enemies.ts';

export const CLAY_SHELL = { texture: 'carapace-argile', frame: '__BASE' };
export const CLAY_SHELL_ASPECT = 4 / 7;

type ShellAnchor = { x: number; y: number; width: number };
const ON_COILS: ShellAnchor = { x: 0.3, y: 0.685, width: 0.44 };
// The centre of the shell and its width, as fractions of the unflipped art cell.
const anchors: Partial<Record<EnemyKind, ShellAnchor>> = {
  normal: ON_COILS,
  runner: { x: 0.67, y: 0.615, width: 0.49 },
  armored: { x: 0.315, y: 0.68, width: 0.45 },
  spitter: { x: 0.665, y: 0.68, width: 0.43 },
  clockwork: { x: 0.31, y: 0.715, width: 0.31 },
  umbrella: { x: 0.645, y: 0.755, width: 0.32 },
  rattlesnake: { x: 0.52, y: 0.797, width: 0.37 },
  flying: { x: 0.447, y: 0.745, width: 0.31 },
};
const CLOSED_UMBRELLA: ShellAnchor = { x: 0.63, y: 0.75, width: 0.33 };

export function shellAnchor(variant: EnemyKind, closedUmbrella: boolean): ShellAnchor {
  return closedUmbrella ? CLOSED_UMBRELLA : (anchors[variant] ?? ON_COILS);
}

/** Visual geometry only: never writes an entity or its collision radius. */
export function shellGeometry(size: number, shell: boolean) {
  const scale = shell ? 1.18 : 1;
  return { size: size * scale, width: size * scale * 0.53, height: size * scale * 0.37 };
}
export function drawCapriceShell(g: Phaser.GameObjects.Graphics, width: number, height: number) {
  // A small terracotta dome until the textured piece arrives.
  g.fillStyle(0x563329);
  g.fillEllipse(0, 0.16 * height, width, 0.68 * height);
  g.fillStyle(0xbf8e58);
  g.fillEllipse(0, 0.27 * height, 0.91 * width, 0.37 * height);
  g.fillStyle(0x9d603c);
  g.fillEllipse(0, -0.08 * height, 0.9 * width, 0.82 * height);
  g.fillStyle(0xbb8254);
  g.fillEllipse(-0.09 * width, -0.25 * height, 0.41 * width, 0.36 * height);
  g.lineStyle(Math.max(1, 0.045 * width), 0x68402d);
  g.lineBetween(-0.17 * width, -0.33 * height, -0.24 * width, 0.19 * height);
  g.lineBetween(0.12 * width, -0.36 * height, 0.22 * width, 0.22 * height);
}
