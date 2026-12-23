import {
  type ChoiceMark,
  choiceMark,
} from "@fluency-arcade/core/game/minigames/shared/choiceMark";
import { Pressable, StyleSheet, View } from "react-native";

import { LangText } from "@/components/LangText";
import type { ControlsProps } from "@/game/controlsProps";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

/** Marks after the round: the pick right or wrong, and the answer shown. */
const MARK_COLOR: Record<ChoiceMark, string> = {
  right: colors.player,
  wrong: colors.rival,
  reveal: colors.accent,
};

/**
 * The picking layout the choice minigames share: the round's options side by
 * side (two by two when there are four), or one per row in a `column` (the
 * daily quiz's), picked by a tap. `compact` is a ticket's (Ticket office's
 * EASY, #1248): shorter, in the pixel font, as the web's ticket picks;
 * `oneRow` puts four side by side at the ticket's boxes' size (its blank
 * ready ticket, so stepping the difficulty moves nothing).
 */
export function ChoiceControls({
  round,
  phase,
  outcome,
  onSubmit,
  column = false,
  compact = false,
  oneRow = false,
}: ControlsProps & { column?: boolean; compact?: boolean; oneRow?: boolean }) {
  const live = phase === "playing";
  // Before the first round the choices stay blank so they don't give the sample away.
  const waiting = phase === "idle" || phase === "countdown";
  const { code, dir } = round.answerLang;
  const options = round.options ?? [];

  return (
    <View style={[styles.row, oneRow && styles.noWrap]}>
      {options.map((option) => {
        const mark = choiceMark(option, round, outcome);
        const reading = waiting ? undefined : round.readings?.[option];

        return (
          <Pressable
            key={`${round.promptId}-${option}`}
            accessibilityRole="button"
            accessibilityState={{ disabled: !live }}
            disabled={!live}
            onPress={() => onSubmit(option)}
            style={({ pressed }) => [
              styles.choice,
              options.length === 4 && styles.oneOfFour,
              column && styles.oneRow,
              compact && styles.compact,
              oneRow && styles.fourInRow,
              mark && { backgroundColor: MARK_COLOR[mark] },
              pressed && styles.pressed,
            ]}
          >
            <LangText
              t={{ text: waiting ? " " : option, lang: code, dir, reading }}
              numberOfLines={reading == null ? 1 : 2}
              adjustsFontSizeToFit
              style={[styles.text, compact && styles.compactText]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  choice: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    paddingHorizontal: 6,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.ink),
  },
  // Two to a row: wider than a third of it, so the third option wraps.
  oneOfFour: { flexBasis: "40%" },
  oneRow: { flexBasis: "100%", minHeight: 48 },
  compact: { minHeight: 48 },
  noWrap: { flexWrap: "nowrap" },
  // The ticket's boxes' size (`AnswerBoxes`, 46 by 56): blank, they have no text to set their width.
  fourInRow: {
    flexGrow: 0,
    flexBasis: "auto",
    width: 50,
    height: 56,
    minHeight: 0,
  },
  compactText: { fontFamily: fonts.pixelBold, fontSize: 22 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  text: { fontSize: 24, color: colors.ink, textAlign: "center" },
});
