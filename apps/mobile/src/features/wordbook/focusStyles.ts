import { StyleSheet } from "react-native";

import { colors, fonts, pixelShadow } from "@/theme/theme";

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
  // Five rows tall whatever it holds, taller only for rows whose word or figures wrap.
  troubleBox: {
    minHeight: 5 * TROUBLE_ROW + 14,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  troubleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: TROUBLE_ROW,
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderBottomWidth: 2,
    borderColor: colors.track,
  },
  // The fifth row sits on the box's own border.
  lastRow: { borderBottomWidth: 0 },
  troubleWord: { flex: 1, gap: 1, minWidth: 0 },
  // WEAKEST TOPIC and TRIPS YOU UP: the name and its SOLID words beside PLAY, as tall as a two-line name.
  weakRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 60,
  },
  // TRIPS YOU UP's row: two lines of name and two of figures, as the
  // longest in every interface language take on a 320dp phone.
  tripsRow: { minHeight: 2 * 20 + 4 + 2 * 15 },
  // MIXED UP's row: room for three lines of the two words, as the web's
  // phone row keeps (`.pairRow`), and its figure line; a longer pair grows it.
  pairRow: { minHeight: 3 * 20 + 4 + 15 },
  weakTopic: { flexShrink: 1, gap: 4, minWidth: 0 },
  // Up to two lines, which the row keeps room for, so a long name fits on a 320dp phone.
  weakName: {
    fontFamily: fonts.pixelBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 1,
    color: colors.ink,
  },
  weakSolid: {
    fontFamily: fonts.pixel,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 1,
    color: colors.muted,
  },
  // The board's smaller actions (STUDY, PLAY): 44 high, white with an ink edge and shadow as ALL PROGRESS is, so PRACTISE is the one gold button (round 77).
  action: {
    alignSelf: "flex-start",
    height: 44,
    paddingHorizontal: 22,
    paddingVertical: 0,
    backgroundColor: colors.board,
    boxShadow: pixelShadow(4, colors.ink),
  },
  actionLabel: { fontSize: 16 },
});
