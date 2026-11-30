export type Hypot = (dx: number, dy: number) => number;

/** A length on the board, with the same operations on every engine. */
export function stableHypot(dx: number, dy: number): number {
  const scale = Math.max(Math.abs(dx), Math.abs(dy));
  if (scale === 0 || !Number.isFinite(scale)) return scale;
  const x = dx / scale;
  const y = dy / scale;
  return Math.sqrt(x * x + y * y) * scale;
}
