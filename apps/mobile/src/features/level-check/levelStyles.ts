import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** The parts every step of the level check shares, at the web's phone sizes (`level.module.css`). */
export const levelStyles = StyleSheet.create({
  // A step's scrolled column.
  main: { gap: 14, paddingTop: 22, paddingBottom: 16 },
  heading: {
    fontFamily: fonts.pixelBold,
    fontSize: 15,
    letterSpacing: 3,
    color: colors.ink,
  },
  // A heading on the dark grid, above the step.
  screenHeading: { color: colors.board, textAlign: "center" },
  // A step's light panel, with room on the right for its shadow.
  panel: {
    gap: 12,
    padding: 16,
    marginRight: 8,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  panelHead: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
  },
  line: {
    fontFamily: fonts.words,
    fontSize: 16,
    lineHeight: 22,
    color: colors.softInk,
  },
  go: { minHeight: 52, paddingHorizontal: 24 },
  goLabel: { fontSize: 18 },
});
