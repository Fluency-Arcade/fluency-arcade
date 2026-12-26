import { StyleSheet } from "react-native";

import { SLOP_44_ROOM } from "@/lib/tapSlop";
import { BORDER, colors, fonts } from "@/theme/theme";

/**
 * The account page's board and its controls (round 47, option A, board
 * AcPageAPagePhone; `accountPage.module.css`): an outlined ink button on the
 * white board (CHANGE, LINK, UNLINK), and the red failure box.
 */
export const accountStyles = StyleSheet.create({
  outlined: {
    minHeight: 44,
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
  // A dialog's buttons wrap on a narrow phone, as the web's `.dialogActions`.
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 12,
    ...SLOP_44_ROOM,
  },
});
