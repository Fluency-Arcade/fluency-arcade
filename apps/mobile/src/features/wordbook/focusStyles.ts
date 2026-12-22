import { StyleSheet } from "react-native";

import { colors, pixelShadow } from "@/theme/theme";

/** One trouble word's row height (`boards.module.css`, phone). */
const TROUBLE_ROW = 48;

/**
 * FOCUS TODAY's parts that keep one size in every state and while they
 * load (board Wb56FPhone), shared by the board and its skeleton so nothing
 * jumps when the Wordbook arrives.
 */
export const focusStyles = StyleSheet.create({
  // DUE TODAY: its heading, PRACTISE and its shadow.
  due: { gap: 6, minHeight: 102 },
  part: { gap: 6 },
  // PRACTISE and its shadow, while it loads.
  dueBlock: { height: 80, backgroundColor: colors.track },
  // Five rows tall whatever it holds.
  troubleBox: {
    height: 5 * TROUBLE_ROW + 14,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  troubleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    height: TROUBLE_ROW,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderColor: colors.track,
  },
  // The fifth row sits on the box's own border.
  lastRow: { borderBottomWidth: 0 },
  troubleWord: { flex: 1, gap: 1, minWidth: 0 },
  // WEAKEST TOPIC: the name and its SOLID words beside PLAY, as tall as a two-line name.
  weakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 60,
  },
  weakTopic: { flexShrink: 1, gap: 4, minWidth: 0 },
  // The board's smaller gold action (PLAY): 44 high, ink shadow.
  action: {
    alignSelf: "flex-start",
    height: 44,
    paddingHorizontal: 22,
    paddingVertical: 0,
    boxShadow: pixelShadow(4, colors.ink),
  },
  actionLabel: { fontSize: 16 },
});
