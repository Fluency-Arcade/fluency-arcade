import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** SPEED's bars and their key, lighter than the other charts' (`progress.module.css`). */
export const SPEED_BAR = "#9c8fb0";

/** The plots' height at phone width (`--plot-h`). */
export const PLOT_H = 104;

/**
 * The Progress page's shared parts (round 53, option D, phone boards; copied
 * from `apps/web/src/features/progress-page/progress.module.css` at its
 * phone step): the white chart card, its name, figures and caption, the
 * keys and the loading blocks.
 */
export const progressStyles = StyleSheet.create({
  card: {
    gap: 10,
    marginRight: 8,
    padding: 16,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 3,
    color: colors.ink,
  },
  figures: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 10,
    rowGap: 4,
  },
  value: {
    fontFamily: fonts.pixelBold,
    fontSize: 24,
    lineHeight: 26,
    color: colors.ink,
  },
  tag: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 1,
    color: colors.ink,
  },
  good: { color: colors.goodInk },
  bad: { color: colors.wrongInk },
  muted: { color: colors.muted },
  key: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4 },
  keyItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  keyText: {
    fontFamily: fonts.pixel,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.softInk,
  },
  caption: {
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  meaning: { color: colors.softInk },
  block: { backgroundColor: colors.track },
});
