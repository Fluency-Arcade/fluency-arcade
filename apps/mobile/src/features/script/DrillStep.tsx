import {
  answerOf,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslations } from "use-intl";

import { LangText } from "@/components/LangText";
import { BORDER, colors, fonts, pixelShadow } from "@/theme/theme";

import { lessonStyles } from "./lessonStyles";
import { RoundSquares } from "./RoundSquares";
import { SpeakerMark } from "./SpeakerMark";

export type DrillState = Extract<ScriptLessonState, { step: "drill" }>;

/** The drilled letter's width (round 71's slider, not scaled). */
const BIG = 128;

/**
 * A group's drill (the web's `DrillStep`): its rounds as squares, the
 * letter big (said on tap), and four answers two by two, picked by a tap:
 * sounds, or meanings for characters (#1045), whose pinyin then shows under
 * the character once picked. Once picked, a right pick shows teal; a wrong
 * one red, with the right one teal, and the rest faded.
 */
export function DrillStep({
  state,
  language,
  canSay,
  onSay,
  onAnswer,
}: {
  state: DrillState;
  language: LanguageInfo;
  canSay: boolean;
  onSay: (text: string) => void;
  onAnswer: (answer: string) => void;
}) {
  const t = useTranslations();
  const round = state.rounds.at(state.round);
  const pick = state.picks.at(state.round);

  if (!round) {
    return null;
  }

  const characters = round.letter.meaning != null;
  /** How an answer shows once the round is picked: the right one, the wrong pick, or faded. */
  const markOf = (option: string) => {
    if (pick == null) {
      return null;
    }

    if (option === answerOf(round.letter)) {
      return "right";
    }

    return option === pick ? "wrong" : "dim";
  };

  return (
    <>
      <View style={lessonStyles.panel}>
        <RoundSquares state={state} />
        <BigLetter
          letter={round.letter}
          picked={pick != null}
          language={language}
          canSay={canSay}
          onSay={onSay}
        />
      </View>
      <View
        accessibilityLabel={t(characters ? "script.meanings" : "script.sounds")}
        style={styles.picks}
      >
        {round.options.map((option) => {
          const mark = markOf(option);

          return (
            <Pressable
              key={`${String(state.round)}:${option}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: pick != null }}
              disabled={pick != null}
              onPress={() => onAnswer(option)}
              style={({ pressed }) => [
                styles.pick,
                mark && styles[mark],
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.pickText,
                  characters && styles.meaning,
                  mark === "wrong" && styles.wrongText,
                ]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

/** The drilled letter, big, said on tap where it can be heard; a character's pinyin shows under it once picked (its line kept from the start, so nothing moves). */
function BigLetter({
  letter,
  picked,
  language,
  canSay,
  onSay,
}: {
  letter: ScriptLetter;
  picked: boolean;
  language: LanguageInfo;
  canSay: boolean;
  onSay: (text: string) => void;
}) {
  const t = useTranslations();
  const shown = (
    <>
      <LangText
        t={{ text: letter.letter, lang: language.code, dir: language.dir }}
        style={styles.bigLetter}
      />
      {letter.meaning != null && (
        <LangText
          t={{ text: letter.sound, lang: language.code, dir: language.dir }}
          style={[styles.reveal, !picked && styles.unseen]}
        />
      )}
    </>
  );

  return canSay ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("script.sayLetter", { letter: letter.letter })}
      onPress={() => onSay(letter.say)}
      style={styles.big}
    >
      <SpeakerMark size={96} />
      {shown}
    </Pressable>
  ) : (
    <View style={styles.big}>{shown}</View>
  );
}

const styles = StyleSheet.create({
  squares: { flexDirection: "row", gap: 5 },
  square: {
    width: 16,
    height: 16,
    backgroundColor: colors.track,
    borderWidth: 2,
    borderColor: colors.line,
  },
  squareRight: {
    backgroundColor: colors.player,
    borderColor: colors.playerInk,
  },
  squareWrong: { backgroundColor: colors.rival, borderColor: colors.wrongInk },
  squareNow: { backgroundColor: colors.accent, borderColor: colors.ink },
  big: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    width: BIG,
    paddingVertical: 12,
    backgroundColor: colors.board,
    borderWidth: BORDER,
    borderColor: colors.accent,
    boxShadow: pixelShadow(6, colors.accent),
  },
  bigLetter: { fontSize: BIG * 0.8, color: colors.ink },
  reveal: { fontSize: 22, color: colors.muted },
  unseen: { opacity: 0 },
  // Two by two, as the web's on a phone.
  picks: {
    alignSelf: "stretch",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginRight: 8,
  },
  pick: {
    flexGrow: 1,
    flexBasis: "40%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 64,
    paddingHorizontal: 8,
    backgroundColor: colors.white,
    borderWidth: BORDER,
    borderColor: colors.ink,
    boxShadow: pixelShadow(4, colors.ink),
  },
  right: { backgroundColor: colors.playerPale, borderColor: colors.playerInk },
  wrong: { backgroundColor: colors.wrongPale, borderColor: colors.wrongInk },
  dim: { opacity: 0.45 },
  pressed: { transform: [{ translateX: 2 }, { translateY: 2 }] },
  pickText: {
    fontFamily: fonts.pixelBold,
    fontSize: 20,
    letterSpacing: 1,
    color: colors.ink,
    textAlign: "center",
  },
  wrongText: { color: colors.wrongInk },
  // A character's meaning is a base-language word: the words font, as on MEET.
  meaning: { fontFamily: fonts.words, letterSpacing: 0 },
});
