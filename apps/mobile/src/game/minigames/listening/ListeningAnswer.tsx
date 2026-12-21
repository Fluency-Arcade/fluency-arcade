import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";
import { useState } from "react";
import { StyleSheet, TextInput } from "react-native";
import { useTranslations } from "use-intl";

import { answerInput, PLAIN_TEXT } from "@/game/minigames/shared/answerInput";
import { useTablet } from "@/lib/useTablet";
import { colors } from "@/theme/theme";

/**
 * Listening's answer (#804): the box the player types what they heard
 * into, in the language, sent with the keyboard's return key. Once the round is over
 * it turns teal, or pink with what was typed struck through after a miss
 * (LATE: left grey, as it was never sent). It stays mounted from the first round to the last, so
 * the keyboard stays up between rounds; each round starts it empty. On the
 * ready screen (`ready`) it is shown but shut, so the keyboard waits for
 * START. `folded` (the keyboard up, REPLAY and SLOWER beside it) on a
 * phone: smaller type, as round 74's 320 board, so the whole placeholder
 * fits; a tablet's wide box keeps the full size.
 */
export function ListeningAnswer({
  round,
  roundNo,
  phase,
  outcome,
  onSubmit,
  ready = false,
  folded = false,
}: {
  round: Round;
  /** The round's number: a new one empties the box. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
  ready?: boolean;
  folded?: boolean;
}) {
  const t = useTranslations();
  const tablet = useTablet();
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
      autoFocus={!ready}
      editable={!ready}
      {...PLAIN_TEXT}
      style={[
        answerInput,
        folded && !tablet && styles.folded,
        result,
        { writingDirection: dir },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  folded: { paddingHorizontal: 8, fontSize: 15 },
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
});
