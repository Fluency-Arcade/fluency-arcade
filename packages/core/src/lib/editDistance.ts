/**
 * How far apart two texts look: the fewest letters changed, added or dropped
 * to turn one into the other (Levenshtein distance), over their code points
 * (`Array.from(text)`), so a Hangul syllable, a kana or a hanzi is one
 * letter. Written out rather than taken from a library: it is a dozen lines,
 * and core must run on Hermes. Relative imports keep it loadable by
 * `node --test`.
 */
export function editDistance(
  from: readonly string[],
  to: readonly string[],
): number {
  // The distances from a start of `from` to each start of `to` after its
  // first letter: the row before and the row being filled, swapped after each
  // letter of `from`.
  let row = to.map((_, j) => j + 1);
  let next = new Array<number>(to.length);

  for (let i = 0; i < from.length; i++) {
    // The distances from `from`'s first i letters, then its first i + 1, to nothing.
    let corner = i;
    let left = i + 1;

    for (let j = 0; j < to.length; j++) {
      const swap = corner + (from[i] === to[j] ? 0 : 1);
      const step = (row[j] < left ? row[j] : left) + 1;

      left = swap < step ? swap : step;
      corner = row[j];
      next[j] = left;
    }

    [row, next] = [next, row];
  }

  return row.at(-1) ?? from.length;
}
