import { SCRIPT_LESSON } from "@fluency-arcade/core/config/game";
import {
  firstStep,
  pickResult,
  rightAnswer,
  type ScriptCourse,
  scriptGroups,
  scriptLesson,
  type ScriptLessonAction,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import type { ToneSyllable } from "@fluency-arcade/core/features/script/tones";
import type { ScriptLetter } from "@fluency-arcade/core/packs/types";
import { useEffect, useEffectEvent, useReducer, useRef } from "react";

import { useSpeech } from "@/features/sound/useSpeech";

const NOTHING = () => {};

/**
 * The script lesson's state from its first step (nothing is saved, #995),
 * the letters said in the pack's voice, and the beat after a drill pick:
 * right or wrong shows, a wrong pick says the letter (or the syllable) again,
 * then the next round. Each tone drill round plays its syllable as it opens
 * (#1045). `canSay` is false while no voice for the language is known: the
 * letters stay silent. PRACTISE on TONES skips the tone drill only once the
 * voices are known and none speaks the language: pressed while they aren't
 * known yet, it waits for them, then goes on.
 */
export function useScriptLesson(
  letters: readonly ScriptLetter[],
  tones: boolean,
  syllables: readonly ToneSyllable[],
  lang: string,
) {
  const speech = useSpeech(lang);
  const course: ScriptCourse = {
    groups: scriptGroups(letters),
    tones,
    syllables: speech.canSay ? syllables : [],
  };
  const [state, dispatch] = useReducer(
    (s: ScriptLessonState, a: ScriptLessonAction) => scriptLesson(course, s, a),
    course,
    firstStep,
  );
  const result = pickResult(state);
  const syllable =
    state.step === "toneDrill" ? state.rounds.at(state.round) : undefined;
  const voicesKnown = speech.canSay || speech.voiceless;
  // PRACTISE on TONES pressed before the voices are known.
  const practiseWaiting = useRef(false);
  const practiseNow = () =>
    dispatch({ type: "practise", seed: String(Math.random()) });

  useEffect(() => {
    if (voicesKnown && practiseWaiting.current) {
      practiseWaiting.current = false;
      practiseNow();
    }
  }, [voicesKnown]);

  useEffect(() => {
    if (!result) {
      return;
    }

    const id = setTimeout(
      () => dispatch({ type: "next" }),
      result === "right"
        ? SCRIPT_LESSON.rightBeatMs
        : SCRIPT_LESSON.wrongBeatMs,
    );

    return () => clearTimeout(id);
  }, [result]);

  const say = (text: string) => {
    if (speech.canSay) {
      speech.say(text, NOTHING);
    }
  };

  const sayRound = useEffectEvent(say);

  // A tone drill round's syllable plays as the round opens: it is the question.
  useEffect(() => {
    if (syllable) {
      sayRound(syllable.say);
    }
  }, [syllable]);

  const answer = (picked: string) => {
    const right = rightAnswer(state);

    if (right == null || result != null) {
      return;
    }

    dispatch({ type: "answer", answer: picked });

    if (picked !== right) {
      say(
        state.step === "drill"
          ? (state.rounds.at(state.round)?.letter.say ?? "")
          : (syllable?.say ?? ""),
      );
    }
  };

  return {
    state,
    groups: course.groups,
    canSay: speech.canSay,
    say,
    answer,
    practise: () => {
      if (state.step === "tones" && !voicesKnown) {
        practiseWaiting.current = true;
      } else {
        practiseNow();
      }
    },
    again: () => dispatch({ type: "again" }),
  };
}
