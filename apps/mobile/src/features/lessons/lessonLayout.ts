import { StyleSheet } from "react-native";

import { lessonStyles } from "@/features/script/lessonStyles";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** A panel's and an answer's shadow, on the right. */
export const SHADOW = 8;

/** A word's row on MEET 5 WORDS at its least: a word and its meaning on a line each. */
export const ROW_HEIGHT = 76;

/** The parts a word lesson's steps share, at the web's phone sizes (`lessons.module.css`). */
export const lessonLayout = StyleSheet.create({
  scroll: { flex: 1, marginTop: 6 },
  // Clear of the title strip's shadow.
  body: { flexGrow: 1, gap: 12, paddingTop: 12, paddingBottom: 12 },
  // The heading and PLAY ALL share the row, each on two lines where its text is long.
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minHeight: 44,
    marginRight: SHADOW,
  },
  heading: {
    flex: 1,
    fontFamily: fonts.pixelBold,
    fontSize: 14,
    letterSpacing: 2,
    color: colors.board,
  },
  list: {
    // Room for the panel's shadow.
    marginRight: SHADOW,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(8),
  },
  // The step's buttons, under what scrolls, with room for their shadow.
  foot: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    paddingTop: 10,
    paddingRight: SHADOW,
    paddingBottom: 4,
  },
  // The drill's card takes the room its answers leave (#1305).
  board: { ...lessonStyles.panel, flexGrow: 1 },
});
