import { StyleSheet } from "react-native";

import { lessonStyles } from "@/features/script/lessonStyles";

/** A panel's and an answer's shadow, on the right. */
export const SHADOW = 8;

/** The parts a word lesson's steps share, at the web's phone sizes (`lessons.module.css`). */
export const lessonLayout = StyleSheet.create({
  scroll: { flex: 1, marginTop: 6 },
  // Clear of the title strip's shadow.
  body: { flexGrow: 1, gap: 12, paddingTop: 12, paddingBottom: 12 },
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
