import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** SPEED's bars and their key, lighter than the other charts' (`progress.module.css`). */
export const SPEED_BAR = "#9c8fb0";

/** An opened BREAKDOWN row's charts' ground, round 53's (`breakdown.module.css` before #1091). */
export const CHARTS_PALE = "#f4eef6";

/** The plots' height at phone width (`--plot-h`). */
export const PLOT_H = 104;

/** A figure's line, a tag's line (a change, FIRST WEEK, SPEED's too slow) and the gap between wrapped lines. */
const VALUE_LINE = 26;
const TAG_LINE = 16;
const FIGURES_GAP = 4;

/** The loading blocks' heights, from the lines they stand in for: one figure line, and SPEED's figure over its too slow line. */
export const FIGURES_H = VALUE_LINE;
export const FIGURES_WIDE_H = VALUE_LINE + FIGURES_GAP + TAG_LINE;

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
    rowGap: FIGURES_GAP,
  },
  value: {
    fontFamily: fonts.pixelBold,
    fontSize: 24,
    lineHeight: VALUE_LINE,
    color: colors.ink,
  },
  tag: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: TAG_LINE,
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
