/**
 * Where Ticket office's platform puts things on a phone (round 63, option A
 * final, `Tk63AF*Phone`), in art pixels, as the web's `ticketOffice.module.css`
 * places them at its phone step. Plain values with no React.
 */
import type { TravellerFace } from "@fluency-arcade/core/game/minigames/numbers/ticketOffice";

import { ART } from "../../../lib/pixelSteps.ts";

/** Art rows between the front row's feet (the ground line) and the scene's bottom; game over's shorter strip has fewer. */
export const FLOOR = { open: 56, closed: 4 } as const;

/** Game over's strip of the closed kiosk, in art rows. */
export const CLOSED_HEIGHT = 100;

/** The whole world's art, hung from the ground line: 220 rows above it. */
export const WORLD = { width: 400, height: 300, above: 220 } as const;

/** The art the ground box holds above the ground line, and below it (the rope row). */
export const GROUND = { above: WORLD.above, below: 60 } as const;

/** One traveller's cell of the sheet, and the sheet's columns. */
export const CELL = { width: 32, height: 40, columns: 8 } as const;

/** Points from art pixels. */
export const pt = (art: number) => art * ART;

/**
 * A part's box in the ground box, from the web's `top` (art rows from the
 * ground line, negative above it), `left` and size.
 */
export const placed = (
  top: number,
  left: number,
  width: number,
  height: number,
) => ({
  position: "absolute" as const,
  top: pt(GROUND.above + top),
  left: pt(left),
  width: pt(width),
  height: pt(height),
});

/** A traveller's box standing `feet` art rows over the ground line (negative, nearer), `left` from the platform's edge. */
export const standing = (left: number, feet = 0) => ({
  position: "absolute" as const,
  bottom: pt(GROUND.below + feet),
  left: pt(left),
  width: pt(CELL.width),
  height: pt(CELL.height),
});

/**
 * Where the queue stands, nearest the kiosk first: the first two in row 1,
 * up to five more doubling back along the rope in row 2, a step nearer.
 */
export const QUEUE_SPOTS = [
  { x: 134, row: 1 },
  { x: 168, row: 1 },
  { x: 146, row: 2 },
  { x: 112, row: 2 },
  { x: 78, row: 2 },
  { x: 44, row: 2 },
  { x: 10, row: 2 },
] as const;

/** How far row 2 stands nearer than row 1, in art rows. */
export const BACK_ROW_FEET = -44;

/** A step up the queue, in art pixels: row 1 steps left, row 2 (running the other way) right. */
export const QUEUE_STEP = 34;

/** At the kiosk's window, and where the last traveller leaves from. */
export const WINDOW_X = 98;

/**
 * Each face's frames of the sheet, played in turn over `ms` (one frame
 * holds), and how a face moves: served hops, cross fumes. The web's
 * `.talk`, `.walk`, `.tap`, `.cross` and `.happy`.
 */
export const FACES: Record<
  TravellerFace | "walk" | "stomp",
  {
    frames: readonly number[];
    ms?: number;
    /** Played this many times, then held on the first frame (or the last offset). */
    times?: number;
    x?: readonly number[];
    y?: readonly number[];
  }
> = {
  stand: { frames: [0] },
  talk: { frames: [1, 0], ms: 360 },
  walk: { frames: [2, 3], ms: 280 },
  // Game over's last traveller walks off four steps, then stands mid-stride.
  stomp: { frames: [3, 2], ms: 280, times: 4 },
  wait: { frames: [4] },
  tap: { frames: [7, 4], ms: 400 },
  cross: { frames: [5], ms: 240, times: 3, x: [-1, 1] },
  happy: { frames: [6], ms: 300, times: 2, y: [-3, 0] },
};

/** The traveller at the window's speech bubble: its bottom over their head, and its left. */
export const BUBBLE = { feet: 43, left: 96, maxWidth: 108 } as const;

/**
 * The speech bubble while the keyboard is up on a short phone
 * (#1173): beside the traveller at the window instead of over their head,
 * its bottom `feet` art rows over the ground box's bottom (the ground line
 * is 60 up), from `left` to the window, less its tail's `tail` points.
 */
export const BUBBLE_SIDE = { feet: 60, left: 4, tail: 12 } as const;

/** Art rows a scene keeps over the ground line for the traveller at the window and their bubble before the ground drops. */
const ROOM_OVER_GROUND = 100;

/**
 * The ground line's height over the scene's bottom, in art rows, in an
 * open scene `height` points tall: the board's in a tall scene, lower in a
 * short one (the number pad up), cropping the queue's rope row before the
 * traveller at the window and their bubble.
 */
export const openFloor = (height: number): number =>
  Math.min(
    FLOOR.open,
    Math.max(FLOOR.closed, Math.round(height / ART) - ROOM_OVER_GROUND),
  );

/** The smallest the speech bubble is drawn, as the web's short phone scene draws it. */
const LEAST_BUBBLE = 0.5;

/**
 * How big the speech bubble (`bubble` points tall, 0 until measured) is
 * drawn so it fits between the traveller's head and the top of a scene
 * `height` points tall with the ground `floor` art rows up: full size when
 * it fits, smaller when not, never under half.
 */
export function bubbleScale(
  height: number,
  floor: number,
  bubble: number,
): number {
  const room = height - pt(floor + BUBBLE.feet);

  return bubble > 0 ? Math.min(1, Math.max(LEAST_BUBBLE, room / bubble)) : 1;
}

/** Where a served traveller's points rise, from the ground line. */
export const POINTS = { top: -36, left: 64 } as const;

/**
 * How big the ticket's boxes (`natural` points wide) are drawn in a body
 * `room` points wide: full size when they fit, smaller on a narrow phone, as
 * the web's size step shrinks them. Full size until both are measured.
 */
export const fitScale = (room: number, natural: number): number =>
  room > 0 && natural > room ? room / natural : 1;

/**
 * How wide the bubble may grow in a scene `width` points wide: a written
 * round's words reach the scene's right edge, less 4 art pixels, but never
 * narrower than a heard round's bubble (the board's 108), and never wider
 * than the scene less 4 art pixels each side. A heard one's until measured.
 */
export function bubbleMaxWidth(width: number, written: boolean): number {
  const heard = pt(BUBBLE.maxWidth);

  if (!written || width <= 0) {
    return heard;
  }

  return Math.min(Math.max(heard, width - pt(BUBBLE.left + 4)), width - pt(8));
}

/**
 * Where the bubble's left edge sits in a scene `width` points wide when it
 * is drawn `drawn` points wide: by the traveller's head when it fits; on a
 * narrow phone further left, so it ends 4 art pixels from the right edge,
 * but never past the scene's left. By the head until both are measured.
 */
export const bubbleLeft = (width: number, drawn: number): number =>
  width > 0 && drawn > 0
    ? Math.max(0, Math.min(pt(BUBBLE.left), width - pt(4) - drawn))
    : pt(BUBBLE.left);
