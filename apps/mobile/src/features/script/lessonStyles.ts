import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** The screen's margins on both sides (`Screen`'s), which a row of tiles fits between. */
export const SCREEN_SIDES = 32;

/** The light panel's padding at the sides. */
export const PANEL_PAD = 14;

/** The parts the lesson's steps share, at the web's phone sizes (`script.module.css`). */
export const lessonStyles = StyleSheet.create({
  heading: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 3,
    color: colors.board,
    textAlign: "center",
  },
  practise: { minHeight: 52, paddingHorizontal: 24 },
  practiseLabel: { fontSize: 18 },
  // The drill's and the end's light panel, with room on the right for its shadow.
  panel: {
    alignSelf: "stretch",
    alignItems: "center",
    gap: 16,
    marginRight: 8,
    paddingVertical: 18,
    paddingHorizontal: PANEL_PAD,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
});
