import type { WordbiesState } from "@fluency-arcade/core/features/wordbies/wordbies";
import type { WordbiesMode } from "@fluency-arcade/core/features/wordbies/wordbiesMode";
import type { AnswerLang } from "@fluency-arcade/core/game/types";
import { StyleSheet, View } from "react-native";

import { BORDER, colors } from "@/theme/theme";

import { WordbiesInput } from "./WordbiesInput";
import { PicksRoom, WordbiesPicks } from "./WordbiesPicks";

/**
 * The answer strip under the scene, by how the run is played (#1253):
 * EASY's four picks, or the input. On the ready screen the input sits over
 * the four, unseen, so the strip keeps one height at every difficulty; a
 * typed run gives that room back to the graveyard, where the open keyboard
 * leaves least, as the web's on a phone.
 */
export function WordbiesAnswer({
  mode,
  state,
  answerLang,
  read,
  onAnswer,
}: {
  mode: WordbiesMode;
  state: WordbiesState;
  answerLang: AnswerLang;
  /** Whether picks carry a reading (`choicesRead`), so blank ones keep its line. */
  read: boolean;
  onAnswer: (given: string) => void;
}) {
  const { phase } = state;
  const room = phase === "idle";

  return (
    <View style={styles.strip}>
      {mode.answerBy === "pick" ? (
        <WordbiesPicks
          state={state}
          answerLang={answerLang}
          read={read}
          onAnswer={onAnswer}
        />
      ) : (
        <View>
          {room && <PicksRoom answerLang={answerLang} read={read} />}
          {/* The same slot with or without the room, so GO keeps the input and its focus. */}
          <View style={room && styles.overRoom}>
            <WordbiesInput
              phase={phase}
              answerLang={answerLang}
              wrongKey={state.wrongKey}
              answered={state.score + state.wrongKey}
              onAnswer={onAnswer}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.strip,
    borderTopWidth: BORDER,
    borderColor: colors.ink,
  },
  overRoom: { position: "absolute", inset: 0, justifyContent: "center" },
});
