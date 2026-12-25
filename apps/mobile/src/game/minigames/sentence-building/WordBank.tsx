import type { Round } from "@fluency-arcade/core/game/types";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { useAnswerSizes } from "@/lib/useAnswerSizes";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/**
 * The words still to place, each placed by a tap, as tall as an icon button
 * with the answer controls' gap (#1306). A placed word leaves a space of its
 * own width, so nothing moves. `font` is Dance-off's (#1251): the words'
 * size, set to fit, with their side padding trimmed, so the longest
 * sentence's fit under the floor. `children` (Sentence building's CHECK)
 * close the last row, wrapping only when it is full (the web's #1305).
 */
export function WordBank({
  round,
  placed,
  live,
  onPlace,
  font,
  children,
}: {
  round: Round;
  placed: readonly number[];
  live: boolean;
  onPlace: (tile: number) => void;
  font?: number;
  children?: ReactNode;
}) {
  const t = useTranslations();
  const { tap, gap } = useAnswerSizes();
  const { code, dir } = round.answerLang;
  const chip = [
    styles.chip,
    { minHeight: tap },
    font !== undefined && styles.tightChip,
  ];
  const text = [
    styles.text,
    font !== undefined && {
      fontSize: font,
      lineHeight: Math.round(font * 1.3),
    },
  ];

  return (
    <View
      accessibilityLabel={t("sentence.tileRow")}
      style={[
        styles.bank,
        // From the row's start, so CHECK can take the last row's end.
        {
          gap,
          direction: dir,
          justifyContent: children ? "flex-start" : "center",
        },
      ]}
    >
      {/* Index keys: a round's tiles are fixed while it is shown. */}
      {round.options?.map((word, i) =>
        placed.includes(i) ? (
          <View
            key={i}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[chip, styles.space]}
          >
            <Text style={[text, styles.spaceText]}>{word}</Text>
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
              chip,
              styles.tile,
              pressed && styles.pressed,
            ]}
          >
            <Text style={text}>{word}</Text>
          </Pressable>
        ),
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bank: {
    flexDirection: "row",
    flexWrap: "wrap",
    // Room for the tiles' shadows.
    paddingRight: 4,
    paddingBottom: 4,
  },
  chip: {
    justifyContent: "center",
    paddingHorizontal: 10,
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
  tightChip: { paddingHorizontal: 6 },
  // Not a transparent colour: Android draws that as black.
  spaceText: { opacity: 0 },
});
