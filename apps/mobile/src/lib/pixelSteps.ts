/**
 * How the app draws pixel art: the size of one art pixel and the stepped,
 * never eased motion of sprite sheets and walks (CSS's `steps()` on the
 * web). Plain values and functions with no React; loadable by `node --test`.
 */

/** One art pixel of the sprites and the scene, in points: the sheets in `assets/brand/wordbies/` are drawn at this size. */
export const ART = 2;

/** Animated's timing eases by default; walks and sprite frames move evenly, their steps come from `heldRange`. */
export const LINEAR = (t: number) => t;

/**
 * An Animated interpolation over 0 to 1 that holds each of `values` for an
 * equal share, jumping between them (CSS's `steps(1, end)` keyframes): the
 * pixel style never eases.
 */
export function heldRange(values: readonly number[]): {
  inputRange: number[];
  outputRange: number[];
} {
  const n = values.length;

  return {
    inputRange: values.flatMap((_, i) => [i / n, (i + 1) / n]),
    outputRange: values.flatMap((v) => [v, v]),
  };
}

/**
 * An Animated interpolation over 0 to 1 that moves from `from` to `to` in
 * `steps` equal jumps, holding each until the next. The last step holds to
 * the end, never reaching `to`, so a sprite sheet's frames stop at its last.
 */
export const stepRange = (steps: number, from: number, to: number) =>
  heldRange(
    Array.from({ length: steps }, (_, i) => from + ((to - from) * i) / steps),
  );

/**
 * One of the web's CSS keyframe animations, for an Animated clock running 0
 * to 1: `at` is its keyframes' offsets (0 to 1, as the CSS's percentages,
 * first 0 and last 1) and `steps` its `steps(n, end)`, which splits each span
 * between two keyframes into `n` equal jumps. Time with `easing` and read
 * the values with `{ inputRange, outputRange }`, one output per offset: the
 * easing lands on the start of each step, so the values hold between jumps
 * and end on the last keyframe.
 */
export function keyframes(
  at: readonly number[],
  steps = 1,
): { inputRange: number[]; easing: (t: number) => number } {
  return {
    inputRange: [...at],
    easing: (t) => {
      const i = at.findLastIndex((offset) => offset <= t);

      if (i >= at.length - 1) {
        return at[at.length - 1];
      }

      const [from, to] = [at[i], at[i + 1]];

      return (
        from +
        ((to - from) * Math.floor((steps * (t - from)) / (to - from))) / steps
      );
    },
  };
}

/**
 * Where each of `frames` sits on a sheet laid out `perRow` frames to a row
 * (a long sheet split into rows, as a GPU caps a texture's width): its
 * column and row, for the `outputRange` of a sheet's x and y.
 */
export function gridCells(
  frames: readonly number[],
  perRow: number,
): { columns: number[]; rows: number[] } {
  return {
    columns: frames.map((frame) => frame % perRow),
    rows: frames.map((frame) => Math.floor(frame / perRow)),
  };
}
