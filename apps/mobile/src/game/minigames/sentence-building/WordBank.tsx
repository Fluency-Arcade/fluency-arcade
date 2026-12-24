import type { Round } from "@fluency-arcade/core/game/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/**
 * The words still to place, each placed by a tap. A placed word leaves a
 * space of its own width, so nothing moves. `tight` is Dance-off's (#1251):
 * smaller tiles, so the longest sentence's fit under the floor.
 */
export function WordBank({
  round,
  placed,
  live,
  onPlace,
  tight = false,
}: {
  round: Round;
  placed: readonly number[];
  live: boolean;
  onPlace: (tile: number) => void;
  tight?: boolean;
}) {
  const t = useTranslations();
  const { code, dir } = round.answerLang;

  return (
    <View
      accessibilityLabel={t("sentence.tileRow")}
      style={[styles.bank, tight && styles.tightBank, { direction: dir }]}
    >
      {/* Index keys: a round's tiles are fixed while it is shown. */}
      {round.options?.map((word, i) =>
        placed.includes(i) ? (
          <View
            key={i}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[styles.chip, tight && styles.tightChip, styles.space]}
          >
            <Text
              style={[styles.text, tight && styles.tightText, styles.spaceText]}
            >
              {word}
            </Text>
          </View>
        ) : (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLanguage={code}
            accessibilityState={{ disabled: !live }}
            disabled={!live}
            onPress={() => onPlace(i)}
            style={({ pressed }) => [
              styles.chip,
              tight && styles.tightChip,
              styles.tile,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.text, tight && styles.tightText]}>{word}</Text>
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bank: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
    // Room for the tiles' shadows.
    paddingRight: 4,
    paddingBottom: 4,
  },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: BORDER,
    borderColor: colors.ink,
  },
  tile: {
    backgroundColor: colors.white,
    boxShadow: pixelShadow(4, colors.ink),
  },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  space: { borderColor: colors.line },
  text: {
    fontFamily: fonts.words,
    fontSize: 21,
    lineHeight: 26,
    color: colors.ink,
  },
  tightBank: { gap: 6 },
  tightChip: { paddingHorizontal: 8 },
  tightText: { fontSize: 18, lineHeight: 24 },
  // Not a transparent colour: Android draws that as black.
  spaceText: { opacity: 0 },
});
