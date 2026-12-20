import type { StudySet } from "@fluency-arcade/core/features/study/studySets";
import { StyleSheet, View } from "react-native";

import { PixelArt } from "@/components/ui/PixelArt";
import type { AppExercise } from "@/features/study/studyDrill";
import { colors } from "@/theme/theme";

/** A deck's two cards, 8 × 7: the one behind, then the one in front. */
const BACK_ROWS = ["00111111", "00111111", "00111111", "00111111", "00111111"];
const FRONT_ROWS = ["111111", "111111", "111111", "111111", "111111"];
/** NEW WORDS' mark on its front card. */
const NEW_ROWS = ["000000", "001100"];

/** The 3 × 5 chevron of WORDBOOK and the scene's STUDY step: it opens another screen. */
export const CHEVRON_ROWS = ["100", "010", "001", "010", "100"] as const;

/** Each study exercise's 8 × 7 glyph, the web's `ExerciseGlyph` (board Ex67CMenuPhone). */
export const EXERCISE_ROWS = {
  flashcards: [
    "00111111",
    "00100001",
    "11111101",
    "10000101",
    "10110111",
    "10000100",
    "11111100",
  ],
  "word-strike": [
    "11111111",
    "10101011",
    "11111111",
    "11010101",
    "11111111",
    "10111101",
    "11111111",
  ],
  "multiple-choice": [
    "11100111",
    "10100111",
    "11100111",
    "00000000",
    "11100111",
    "10100101",
    "11100111",
  ],
  "matching-pairs": [
    "11000011",
    "11000011",
    "00100100",
    "00011000",
    "00100100",
    "11000011",
    "11000011",
  ],
} as const satisfies Record<AppExercise, readonly string[]>;

/** The 5 × 3 ▾ beside STUDY that opens a deck's exercise list. */
export const CARET_ROWS = ["11111", "01110", "00100"] as const;

/** Each set's front card, as the web's `DeckIcon` colours it. */
const FRONT = {
  due: colors.accent,
  new: colors.player,
  trouble: colors.rival,
  learning: colors.accentPale,
  justMet: colors.track,
  solid: colors.playerPale,
  scene: colors.rival,
  missed: colors.rival,
} as const satisfies Record<StudySet, string>;

/** A deck's pixel cards, the web's `DeckIcon`: lit in its set's colour, or muted. Decorative. */
export function DeckArt({ set, lit }: { set: StudySet; lit: boolean }) {
  const px = 4;

  return (
    <View style={styles.art}>
      <PixelArt
        rows={BACK_ROWS}
        px={px}
        color={lit ? colors.ink : colors.tile}
      />
      <View style={[styles.front, { top: 2 * px }]}>
        <PixelArt
          rows={FRONT_ROWS}
          px={px}
          color={lit ? FRONT[set] : colors.muted}
        />
        {set === "new" && (
          <View style={styles.front}>
            <PixelArt rows={NEW_ROWS} px={px} color={colors.ink} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { width: 32, height: 28 },
  front: { position: "absolute", left: 0, top: 0 },
});
