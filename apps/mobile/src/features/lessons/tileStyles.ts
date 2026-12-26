import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

const PADDING = 10;

/** A tile's edges and padding, both sides. */
export const TILE_BOX = 2 * (BORDER + PADDING);

/** The most a tile's text grows with the phone's own text size: more, and a topic's longest word breaks in a 320dp phone's tile. */
export const TILE_TEXT_SCALE = 1.1;

/** The topics screen's tiles, a topic's and the script lesson's: the web's at its phone step (`.tile` in `lessons.module.css`). */
export const tileStyles = StyleSheet.create({
  tile: {
    gap: 8,
    paddingHorizontal: PADDING,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.tile,
    borderWidth: BORDER,
    borderColor: colors.player,
    boxShadow: pixelShadow(6, colors.player),
  },
  // Pressed in: the tile moves onto its shadow.
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    color: colors.board,
  },
});
