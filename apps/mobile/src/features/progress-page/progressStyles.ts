import { StyleSheet } from "react-native";

import { colors, fonts, pixelShadow } from "@/theme/theme";

/** SPEED's bars, lighter than the other lanes' (`charts.module.css`). */
export const SPEED_BAR = "#9a8fb0";

/** A good change chip's ground (`charts.module.css`). */
const GOOD_PALE = "#e1f7f3";

/** The dates' line under a chart's bars. */
export const DATES_H = 14;

/**
 * The Progress page's shared parts (round 73, option B, phone boards;
 * copied from `apps/web/src/features/progress-page/progress.module.css`
 * and `charts.module.css` at their phone step): the white card, its name,
 * the change chips, the dates under a chart and the loading blocks.
 */
export const progressStyles = StyleSheet.create({
  card: {
    gap: 12,
    marginRight: 8,
    padding: 12,
    backgroundColor: colors.board,
    borderWidth: 3,
    borderColor: colors.ink,
    boxShadow: pixelShadow(6),
  },
  name: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    lineHeight: 16,
    letterSpacing: 3,
    color: colors.ink,
  },
  // Under a ring's figure: SOLID's OF n, a tier's solid share.
  under: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.5,
    color: colors.muted,
  },
  chip: {
    justifyContent: "center",
    height: 22,
    paddingHorizontal: 6,
  },
  chipText: {
    fontFamily: fonts.pixelBold,
    fontSize: 13,
    letterSpacing: 1,
  },
  good: { backgroundColor: GOOD_PALE },
  goodText: { color: colors.goodInk },
  bad: { backgroundColor: colors.wrongPale },
  badText: { color: colors.wrongInk },
  flat: { backgroundColor: colors.track },
  flatText: { color: colors.muted },
  // As tall as its lines: one, or two in a medal too narrow for one.
  tag: {
    height: "auto",
    minHeight: 22,
    maxWidth: "100%",
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: colors.accent,
  },
  tagText: {
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 2,
    textAlign: "center",
    color: colors.ink,
  },
  chipBlock: { width: 64, height: 22 },
  dates: {
    flexDirection: "row",
    justifyContent: "space-between",
    height: DATES_H,
  },
  dateText: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: DATES_H,
    letterSpacing: 1,
    color: colors.muted,
  },
  block: { backgroundColor: colors.track },
  // Read out, not shown: the blocks are what a sighted player sees.
  status: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
