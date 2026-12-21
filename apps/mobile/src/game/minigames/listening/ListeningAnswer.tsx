import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { useTranslations } from "use-intl";

import { answerInput, PLAIN_TEXT } from "@/game/minigames/shared/answerInput";
import { colors, fonts } from "@/theme/theme";

/**
 * Listening's answer (#804): the box the player types what they heard
 * into, in the language, sent with the keyboard's return key, and the line
 * under it saying spaces and full stops don't count. Once the round is over
 * it turns teal, or pink with what was typed struck through after a miss
 * (LATE: left grey, as it was never sent). It stays mounted from the first round to the last, so
 * the keyboard stays up between rounds; each round starts it empty.
 */
export function ListeningAnswer({
  round,
  roundNo,
  phase,
  outcome,
  onSubmit,
}: {
  round: Round;
  /** The round's number: a new one empties the box. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
}) {
  const t = useTranslations();
  const [typed, setTyped] = useState({ roundNo, text: "" });
  const text = typed.roundNo === roundNo ? typed.text : "";
  const live = phase === "playing";
  const { code, dir } = round.answerLang;
  // The web's: teal when right, pink and struck through when missed, and
  // pink with the text left grey and unstruck when late, as it was never sent.
  const result =
    outcome && !live
      ? outcome.loser === "rival"
        ? styles.right
        : [styles.missed, outcome.reason === "timeout" && styles.late]
      : null;

  // The keyboard's own text: a fast typist's return can land before the last letter is in state.
  const submit = (answer: string) => {
    if (live && answer.trim()) {
      onSubmit(answer.trim());
    }
  };

  const type = (next: string) => {
    if (live) {
      setTyped({ roundNo, text: next });
    }
  };

  return (
    <View>
      <TextInput
        accessibilityLabel={t("listening.answerLabel")}
        accessibilityLanguage={code}
        value={text}
        // Never read-only: Android won't open the keyboard for an input that
        // turns editable as it takes focus, so typing between rounds is dropped.
        onChangeText={type}
        onSubmitEditing={(e) => submit(e.nativeEvent.text)}
        // Return sends the answer and the keyboard stays up for the next round.
        submitBehavior="submit"
        placeholder={t("listening.answerLabel")}
        placeholderTextColor={colors.muted}
        autoFocus
        {...PLAIN_TEXT}
        style={[answerInput, result, { writingDirection: dir }]}
      />
      <Text style={styles.spacing}>{t("story.spacing")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  right: {
    color: colors.playerInk,
    backgroundColor: colors.playerPale,
    borderColor: colors.playerInk,
  },
  missed: {
    color: colors.wrongInk,
    textDecorationLine: "line-through",
    backgroundColor: colors.wrongPale,
    borderColor: colors.wrongInk,
  },
  late: { color: colors.muted, textDecorationLine: "none" },
  // Story mode's Hard note under its typed line.
  spacing: {
    marginTop: 8,
    fontFamily: fonts.pixelBold,
    fontSize: 12,
    letterSpacing: 2,
    color: colors.muted,
    textAlign: "center",
  },
});
