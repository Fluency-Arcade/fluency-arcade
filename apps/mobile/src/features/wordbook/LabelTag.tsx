import type { Label } from "@fluency-arcade/core/features/wordbook/itemLabel";
import { StyleSheet, Text } from "react-native";
import { useTranslations } from "use-intl";

import { colors, fonts } from "@/theme/theme";

const TAG = {
  due: { backgroundColor: colors.wrongInk, color: colors.board },
  learning: { backgroundColor: colors.accent, color: colors.ink },
  new: { backgroundColor: colors.line, color: colors.ink },
  solid: { backgroundColor: colors.playerPale, color: colors.ink },
} as const;

/** A label's tag, in its colours: an opened row's and the word stats page's. */
export function LabelTag({ label }: { label: Label }) {
  const t = useTranslations();

  return (
    <Text style={[styles.tag, TAG[label]]}>
      {t(`wordbook.labels.${label}`)}
    </Text>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    borderWidth: 2,
    borderColor: colors.ink,
  },
});
