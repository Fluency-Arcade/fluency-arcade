/**
 * A picture's paint order (#1292): the order its pixels fill in, the same
 * for every player. Colour by colour as the picture lists them (the outline
 * first, the background last), so it is recognisable from the first few
 * words, and within a colour a shuffle seeded by the topic.
 */
import { seededShuffle } from "../../lib/random.ts";
import type { Topic } from "../../packs/topics.ts";
import {
  PAINT_LETTERS,
  type PaintColour,
  PICTURE_SIZE,
  PICTURES,
} from "./pictures.ts";

/** One pixel of a picture: its place from the top left, and its colour. */
export interface PaintPixel {
  x: number;
  y: number;
  colour: PaintColour;
}

const ACROSS = Array.from({ length: PICTURE_SIZE }, (_, x) => x);

/** Every pixel of the topic's picture, once, in paint order. */
export function paintOrder(topic: Topic): PaintPixel[] {
  const { colours, rows } = PICTURES[topic];

  return colours.flatMap((colour) =>
    seededShuffle(
      rows.flatMap((row, y) =>
        ACROSS.flatMap((x) =>
          row.charAt(x) === PAINT_LETTERS[colour] ? [{ x, y, colour }] : [],
        ),
      ),
      `${topic}:${colour}`,
    ),
  );
}
