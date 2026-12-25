import { StyleSheet } from "react-native";

import { BORDER, colors, fonts } from "@/theme/theme";

/** An answer is typed as it is: nothing capitalised, corrected or filled in. */
export const PLAIN_TEXT = {
  autoCapitalize: "none",
  autoCorrect: false,
  spellCheck: false,
  autoComplete: "off",
  returnKeyType: "go",
} as const;

/** The typed answer's box, Word Strike's; its height is the answer controls' (#1306). */
export const answerInput = StyleSheet.create({
  input: {
    paddingHorizontal: 14,
    paddingVertical: 0,
    fontFamily: fonts.words,
    fontSize: 22,
    color: colors.ink,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
}).input;
