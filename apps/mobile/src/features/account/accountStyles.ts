import { StyleSheet } from "react-native";

import { BORDER, colors, fonts } from "@/theme/theme";

/**
 * The account page's board and its controls (round 47, option A, board
 * AcPageAPagePhone; `accountPage.module.css`): an outlined ink button on the
 * white board (CHANGE, LINK, UNLINK), and the red failure box.
 */
export const accountStyles = StyleSheet.create({
  outlined: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderColor: colors.ink,
    backgroundColor: colors.white,
  },
  outlinedLabel: {
    fontFamily: fonts.pixel,
    fontSize: 13,
    letterSpacing: 1,
    color: colors.ink,
  },
  failure: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.words,
    fontSize: 15,
    lineHeight: 20,
    color: colors.badInk,
    backgroundColor: colors.wrongPale,
    borderWidth: BORDER,
    borderColor: colors.badInk,
  },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 12 },
});
