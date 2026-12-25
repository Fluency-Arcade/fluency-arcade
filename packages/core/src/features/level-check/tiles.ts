/**
 * A band's tiles (#769, #996): real words and made-up ones, shuffled
 * together, the made-up words dealt so no band of a check repeats another's
 * (#1320). Plain functions, loadable by `node --test`.
 */
import { LEVEL_CHECK } from "../../config/game.ts";
import { seededShuffle, shuffle } from "../../lib/random.ts";
import type { WordItem } from "../../packs/types.ts";

/** One tile of a band: a word of its tier (its id) or a made-up word. */
export interface Tile {
  id: string;
  text: string;
  real: boolean;
}

/**
 * A check's made-up words in the order its bands take them, by `seed`:
 * shuffled once per check, so no band shows another's (#1320).
 */
export const madeUpOrder = (
  madeUp: readonly string[],
  seed: string,
): string[] => seededShuffle(madeUp, `${seed}:madeUp`);

/** The made-up words of `order` the band dealt `index`th (from 0) shows. */
export const bandMadeUp = (order: readonly string[], index: number): string[] =>
  order.slice(
    index * LEVEL_CHECK.madeUpTiles,
    (index + 1) * LEVEL_CHECK.madeUpTiles,
  );

/**
 * Tiles from `words`, by `random`: the first `realTiles` of them (no two
 * with the same text) and the `madeUp` words, shuffled together. A level
 * band and a topic band (#996) both deal this way.
 */
export function dealTiles(
  words: readonly WordItem[],
  madeUp: readonly string[],
  random: () => number,
): Tile[] {
  const real: Tile[] = [];

  for (const w of words) {
    if (real.length === LEVEL_CHECK.realTiles) {
      break;
    }

    if (!real.some((t) => t.text === w.target)) {
      real.push({ id: w.id, text: w.target, real: true });
    }
  }

  const fake = madeUp.map((text) => ({
    id: `madeUp:${text}`,
    text,
    real: false,
  }));

  return shuffle([...real, ...fake], random);
}
