/**
 * The Progress page's rings (round 73, option B): a share drawn as an arc
 * over a track cut into 40 segments, in SVG `stroke-dasharray`s both apps
 * draw (inline SVG on the web, `react-native-svg` in the mobile app).
 */

/** Segments a ring's track is cut into, as the board draws it. */
const SEGMENTS = 40;

/** The white gap between segments, in px. */
const TICK = 1.5;

/** Where an arc stops short of its end, so a full ring still reads as one arc. */
const ARC_GAP = 2;

/** The gap between a ring and the one inside it, in px. */
const RING_GAP = 2;

/** One circle of a ring: its radius and stroke width, its arc's dashes (null: no arc) and the segment gaps' dashes. */
export type RingCircle = {
  r: number;
  width: number;
  arc: string | null;
  ticks: string;
};

/**
 * The circles of a `size`px ring whose stroke is `thick` of its size (at
 * least 6px): one per share 0 to 1, the first outermost and each next
 * inside it. A share that is null or not above 0 draws no arc.
 */
export function ringCircles(
  size: number,
  thick: number,
  shares: readonly (number | null)[],
): RingCircle[] {
  const width = Math.max(6, size * thick);
  const outer = (size - width) / 2 - 1;

  return shares.map((share, i) => {
    const r = outer - i * (width + RING_GAP);
    const c = 2 * Math.PI * r;

    return {
      r,
      width,
      arc:
        share === null || share <= 0
          ? null
          : `${String(Math.max(0, c * Math.min(1, share) - ARC_GAP))} ${String(c)}`,
      ticks: `${String(TICK)} ${String(c / SEGMENTS - TICK)}`,
    };
  });
}

/** A breakdown card's too-slow pips lit, of five: one for every 4 points too slow, as the board draws them. */
export const slowPips = (points: number) => Math.min(5, Math.round(points / 4));

const DAY_MS = 86_400_000;

/** The day of the first week `now` is in, 1 to 7, counting from the first round `since`; 0 before it. */
export function firstWeekDay(since: Date | null, now: Date) {
  if (since === null) {
    return 0;
  }

  return Math.min(
    7,
    Math.floor((now.getTime() - since.getTime()) / DAY_MS) + 1,
  );
}
