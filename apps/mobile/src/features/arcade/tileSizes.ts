import { nameLetters } from "@fluency-arcade/core/features/arcade/nameLetters";

import { TABLET_WIDTH } from "../../theme/theme.ts";

/** An ARCADE tile's border and its padding, each side, and the room between tiles: the web's (`arcade.module.css`, at its phone step). */
export const TILE = { border: 3, padding: 8, gap: 10 } as const;

/** The scenes' size in art pixels. */
const SCENE = { width: 128, height: 72 } as const;

/** `Screen`'s margins, both sides. */
const SIDES = 32;

/** Under this much room the longest difficulty doesn't fit beside BEST in every interface language (the web's). */
const BESIDE_ROOM = 140;

/** Under this much room the longest best doesn't fit on one line with its label in every interface language. */
const BEST_ROOM = 116;

/** The most a tile's text grows with the phone's own text size: more, and the longest difficulty breaks in a 320-point phone's tile. */
export const TILE_TEXT_MAX_SCALE = 1.3;

/** A game's name: its size, the smallest it shrinks to, its letter spacing, and a letter's width as a part of its size. */
export const NAME = { size: 15, min: 11, track: 1, letter: 0.6 } as const;

/**
 * The ARCADE list's sizes on a screen `width` points wide with `scale`
 * device pixels a point (#1331): two tiles across on a phone, three on a
 * tablet, in whole device pixels so a row never wraps early. `art` is the
 * biggest picture inside a tile's `room` whose art pixels are each a whole
 * number of device pixels. `stacked` puts BEST under the difficulty, its
 * number and label on one line if `bestInline`. `fontScale` is how much the
 * tiles' text grows.
 */
export function tileSizes({
  width,
  scale,
  fontScale: phoneFontScale,
}: {
  width: number;
  scale: number;
  /** The phone's own text size. */
  fontScale: number;
}) {
  const fontScale = Math.min(phoneFontScale, TILE_TEXT_MAX_SCALE);
  const across = width >= TABLET_WIDTH ? 3 : 2;
  const share = (width - SIDES - (across - 1) * TILE.gap) / across;
  const tile = Math.floor(share * scale) / scale;
  const room = tile - 2 * (TILE.border + TILE.padding);
  const px = Math.max(1, Math.floor((room * scale) / SCENE.width)) / scale;
  const stacked = room < BESIDE_ROOM * fontScale;

  return {
    tile,
    room,
    art: { width: SCENE.width * px, height: SCENE.height * px },
    fontScale,
    trackScale: phoneFontScale,
    stacked,
    bestInline: stacked && room >= BEST_ROOM * fontScale,
  };
}

export type TileSizes = ReturnType<typeof tileSizes>;

/**
 * The size a game's name is set at: full, or as small as its longest word
 * needs to stay in one piece in a tile's `room`, never drawn under
 * `NAME.min`. Its letter spacing grows by `trackScale`, the phone's whole
 * text size: React Native on Android doesn't hold it to a text's
 * `maxFontSizeMultiplier`.
 */
export function nameSize(
  name: string,
  {
    room,
    fontScale,
    trackScale,
  }: Pick<TileSizes, "room" | "fontScale" | "trackScale">,
): number {
  // 2 points short of the room, as the web's, so rounding never breaks it.
  const letter = (room - 2) / nameLetters(name) - NAME.track * trackScale;
  const fits = letter / NAME.letter / fontScale;

  return Math.min(NAME.size, Math.max(NAME.min / fontScale, fits));
}
