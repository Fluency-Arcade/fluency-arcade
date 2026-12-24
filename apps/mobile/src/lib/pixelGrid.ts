/**
 * Where the `i`th edge of a grid of `px`-point art pixels falls, rounded to
 * the nearest device pixel at `ratio` device pixels per point (React
 * Native's `PixelRatio.roundToNearestPixel`). Each row or column runs from
 * its edge to the next, so neighbours share an edge: no seam or overlap on a
 * fractional density, and the whole stays within half a device pixel of its
 * size. Plain function with no React; loadable by `node --test`.
 */
export const pixelEdge = (i: number, px: number, ratio: number) =>
  Math.round(i * px * ratio) / ratio;
