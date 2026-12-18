/**
 * The three levels of the classic and endless adventures (decision of the parent, 18 December
 * 2026): Facile is the game as it was, Normal and Difficile make every snake sturdier. Only
 * the snakes change: coins, crystal, waves and rules stay those of the game's revision.
 */
export const DIFFICULTIES = [0, 1, 2] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export const isDifficulty = (value: unknown): value is Difficulty =>
  value === 0 || value === 1 || value === 2;

/** What each level multiplies: the life of a snake and its bite. Measured, see the bilan. */
export const DIFFICULTY_FACTORS: Readonly<
  Record<Difficulty, Readonly<{ hp: number; bite: number }>>
> = {
  0: { hp: 1, bite: 1 },
  1: { hp: 1.45, bite: 1.05 },
  2: { hp: 1.6, bite: 1.2 },
};
