/**
 * The arcade games' shared combo pitch (#942): a right answer's sound climbs
 * a step for each right answer in a row, then stays on the top step. The
 * sound bank raises each game's coin by these steps, and each game's sounds
 * pick the step with `comboStep`.
 */

/** How many semitones each step of a combo raises the coin: the first plain, then up a tone, a third and a fifth. */
export const COMBO_SEMITONES = [0, 2, 4, 7] as const;

/** A combo's step of `steps` (the coin raised by each of `COMBO_SEMITONES`): the first for the first right answer, staying on the last. */
export function comboStep<T>(steps: readonly [T, ...T[]], combo: number): T {
  const step = Math.min(Math.max(combo, 1), steps.length) - 1;

  return steps[step] ?? steps[0];
}
