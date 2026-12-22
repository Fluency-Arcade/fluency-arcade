import type { RaceText } from "@fluency-arcade/core/game/minigames/typing-race/raceText";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { colors } from "@/theme/theme";

/** The lines of text on show; finished lines scroll away above them. Above the keyboard the scene gives way first, then the text down to `MIN_LINES`. */
const LINES = 4;
const MIN_LINES = 2;

/** WORDS are set larger than SENTENCES, which have more to fit on a line. */
export const TEXT_SIZE: Record<
  RaceText,
  { fontSize: number; lineHeight: number }
> = {
  words: { fontSize: 28, lineHeight: 44 },
  sentences: { fontSize: 23, lineHeight: 38 },
};

/**
 * The page under the scene: the text's box (`box`: the text, the countdown
 * in its place, or the ready screen's grey blocks), the same height in
 * each, so nothing moves on START or GO; then `children` (the hint's line).
 */
export function RacePage({
  text,
  box,
  label,
  children,
}: {
  text: RaceText;
  box: ReactNode;
  label?: string;
  children?: ReactNode;
}) {
  const { lineHeight } = TEXT_SIZE[text];

  return (
    <View accessibilityLabel={label} style={styles.page}>
      <View
        style={[
          styles.box,
          { height: LINES * lineHeight, minHeight: MIN_LINES * lineHeight },
        ]}
      >
        {box}
      </View>
      {children}
    </View>
  );
}

/** The widths of the grey word blocks, in characters: a run's text before START, unreadable (round 64 way 1, ghost controls). */
const GHOST_WORDS = [
  7, 2, 10, 2, 7, 6, 2, 3, 2, 5, 2, 4, 11, 2, 6, 3, 8, 2, 5, 9, 4, 6, 2, 7,
];

/**
 * Where the run's text goes before START (the web's `RaceGhost`): grey
 * word-shaped blocks, so nothing moves on START but no one can read the
 * text ahead. The hint's empty line is kept under them.
 */
export function RaceGhost({ text }: { text: RaceText }) {
  const { fontSize, lineHeight } = TEXT_SIZE[text];

  return (
    <RacePage
      text={text}
      box={
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.ghost, { columnGap: fontSize / 2 }]}
        >
          {GHOST_WORDS.map((n, i) => (
            <View
              key={i}
              style={{
                width: n * fontSize * 0.45,
                height: fontSize * 0.6,
                marginVertical: (lineHeight - fontSize * 0.6) / 2,
                backgroundColor: colors.line,
              }}
            />
          ))}
        </View>
      }
    >
      <View style={styles.hint} />
    </RacePage>
  );
}

const styles = StyleSheet.create({
  // Its own height, under the scene, which takes the rest.
  page: {
    flexShrink: 1,
    alignItems: "center",
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 4,
  },
  // Shrinks on a short screen, so the text stays above the keyboard.
  box: {
    flexShrink: 1,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
  },
  ghost: {
    flex: 1,
    alignSelf: "stretch",
    overflow: "hidden",
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "flex-start",
  },
  // The hint's line (`RaceBoard`), kept while empty.
  hint: { minHeight: 20 },
});
