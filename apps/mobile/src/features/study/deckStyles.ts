import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** A deck on the shelf, the web's `study.module.css` at its phone step. */
export const deckStyles = StyleSheet.create({
  deck: {
    gap: 10,
    padding: 20,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.player,
    boxShadow: pixelShadow(8, colors.player),
  },
  /** The lit deck: the one to study first. */
  on: { borderColor: colors.accent, boxShadow: pixelShadow(8, colors.accent) },
  /** Nothing to study in it: a dashed frame. */
  dim: { borderStyle: "dashed", borderColor: colors.muted, boxShadow: "none" },
  name: { flexDirection: "row", alignItems: "center", gap: 12 },
  nameText: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 4,
    color: colors.ink,
  },
  /** The count and its words, one row tall whether or not it has arrived. */
  count: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: 12,
    minHeight: 48,
  },
  countNumber: {
    fontFamily: fonts.pixelBold,
    fontSize: 44,
    lineHeight: 48,
    color: colors.ink,
  },
  none: { color: colors.muted },
  /** A count still being read: a bar where the number goes. */
  waiting: { width: 120, height: 40, backgroundColor: colors.skeletonInk },
  words: {
    flexShrink: 1,
    fontFamily: fonts.words,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  small: {
    minHeight: 16,
    fontFamily: fonts.pixel,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.muted,
  },
  /** STUDY and the ▾ beside it, one split button. */
  split: { flexDirection: "row", alignSelf: "flex-start" },
  splitPart: { minHeight: 52 },
  button: { paddingHorizontal: 22 },
  /** The ▾, its border over STUDY's. */
  more: { width: 44, paddingHorizontal: 0, marginLeft: -BORDER },
  /** A deck's STUDY that isn't its lit one: outlined in ink on the board. */
  outlined: { backgroundColor: colors.white, borderColor: colors.ink },
  buttonLabel: { fontSize: 18 },
});
