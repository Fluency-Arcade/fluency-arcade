import { lookOf } from "@fluency-arcade/core/features/wordbook/gameLooks";
import { PixelRatio, StyleSheet, View } from "react-native";

import { PixelArt } from "@/components/ui/PixelArt";
import { colors } from "@/theme/theme";

/** The games' colours (round 72 v2's four, then two more), in the page's order of games: the web's `.look0` to `.look5`. */
const COLOURS = [
  colors.playerInk,
  "#7a4fd0",
  "#d98a00",
  "#2f6fd6",
  "#c2357f",
  "#7a5a2b",
];

/**
 * The games' markers in the same order, the web's in 8 × 8 pixels: a
 * circle, a square, a diamond, a triangle, a down triangle and a hexagon.
 * `1` is the edge, `2` the inside.
 */
const SHAPES = [
  [
    "00111100",
    "01222210",
    "12222221",
    "12222221",
    "12222221",
    "12222221",
    "01222210",
    "00111100",
  ],
  [
    "11111111",
    "12222221",
    "12222221",
    "12222221",
    "12222221",
    "12222221",
    "12222221",
    "11111111",
  ],
  [
    "00011000",
    "00122100",
    "01222210",
    "12222221",
    "12222221",
    "01222210",
    "00122100",
    "00011000",
  ],
  [
    "00011000",
    "00122100",
    "00122100",
    "01222210",
    "01222210",
    "12222221",
    "12222221",
    "11111111",
  ],
  [
    "11111111",
    "12222221",
    "12222221",
    "01222210",
    "01222210",
    "00122100",
    "00122100",
    "00011000",
  ],
  [
    "00111100",
    "01222210",
    "01222210",
    "12222221",
    "12222221",
    "01222210",
    "01222210",
    "00111100",
  ],
] as const;

/** An art pixel: 2pt, rounded to whole device pixels, so the rows meet with no seam between them on any screen density. */
const PX = PixelRatio.roundToNearestPixel(2);

/** A marker's side in points: 8 art pixels. */
export const MARKER = 8 * PX;

/** The art's rows with only the pixels `keep` names (`"1"` the edge, `"2"` the inside) filled. */
const only = (rows: readonly string[], keep: string) =>
  rows.map((row) => row.replace(/./g, (c) => (keep.includes(c) ? "1" : "0")));

/** A game's colour (`look` is its place in the page's games). */
export const gameColour = (look: number) =>
  COLOURS.at(lookOf(look).colour) ?? colors.ink;

/** A game's marker: white inside on its lines, filled on its chip (`filled`), faded on a chip that is off. */
export function GameMarker({
  look,
  filled = false,
  faded = false,
}: {
  look: number;
  filled?: boolean;
  faded?: boolean;
}) {
  const rows = SHAPES.at(lookOf(look).shape) ?? SHAPES[0];
  const colour = gameColour(look);

  return (
    <View style={[styles.marker, faded && styles.faded]}>
      <PixelArt rows={only(rows, filled ? "12" : "1")} px={PX} color={colour} />
      {!filled && (
        <View style={StyleSheet.absoluteFill}>
          <PixelArt rows={only(rows, "2")} px={PX} color={colors.white} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  marker: { width: MARKER, height: MARKER },
  faded: { opacity: 0.35 },
});
