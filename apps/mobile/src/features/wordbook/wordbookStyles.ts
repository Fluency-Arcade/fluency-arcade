import { StyleSheet } from "react-native";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** The Wordbook's screens' frame (the Wordbook and its Progress page): BACK in its bar over the area's title strip. */
export const wordbookStyles = StyleSheet.create({
  page: { gap: 16, paddingBottom: 8 },
  bar: { flexDirection: "row", marginRight: 8 },
  back: { minWidth: 44, paddingHorizontal: 12 },
  // The area's title on a strip in the Wordbook's teal, as the web's top bar names it.
  title: {
    marginRight: 8,
    paddingVertical: 8,
    fontFamily: fonts.pixelBold,
    fontSize: 18,
    letterSpacing: 5,
    color: colors.ink,
    textAlign: "center",
    backgroundColor: colors.player,
    borderWidth: BORDER,
    borderColor: colors.player,
    boxShadow: pixelShadow(6),
  },
});
