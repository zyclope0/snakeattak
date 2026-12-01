export const FLOODED_BRIDGE_LANE = 0;
export const BRIDGE_REOPENS_WAVE = 3;

/** Use the stage's own wave number, including the one prepared in the camp. */
export const bridgeFlooded = (flood: true | undefined, local: number): boolean =>
  flood === true && local < BRIDGE_REOPENS_WAVE;
