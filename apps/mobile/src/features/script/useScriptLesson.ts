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
import { voiceFor } from "@fluency-arcade/core/features/sound/voices";
import type {
  LanguageInfo,
  ScriptLetter,
} from "@fluency-arcade/core/packs/types";
import { useEffect, useEffectEvent, useReducer } from "react";

import { useDeviceVoices } from "@/game/minigames/listening/useDeviceVoices";
import { sayLine } from "@/game/minigames/listening/useSpokenWord";

const NOTHING = () => {};

/**
 * The script lesson's state from its first step (nothing is saved, #995),
 * the letters said in the device's voice for the language, and the beat
 * after a drill pick: right or wrong shows, a wrong pick says the letter (or
 * the syllable) again, then the next round, as the web's `useScriptLesson`.
 * Each tone drill round plays its syllable as it opens (#1053). `canSay` is
 * false with no voice for the language: the letters stay silent, and
 * PRACTISE on TONES skips the tone drill. Suspends until the device's voices
 * are known, so PRACTISE never waits for them as the web's does.
 */
export function useScriptLesson(
  letters: readonly ScriptLetter[],
  tones: boolean,
  syllables: readonly ToneSyllable[],
  language: LanguageInfo,
) {
  const voice = voiceFor(
    useDeviceVoices(),
    language.code,
    language.voices ?? [],
  );
  const course: ScriptCourse = {
    groups: scriptGroups(letters),
    tones,
    syllables: voice ? syllables : [],
  };
  const [state, dispatch] = useReducer(
    (s: ScriptLessonState, a: ScriptLessonAction) => scriptLesson(course, s, a),
    course,
    firstStep,
  );
  const result = pickResult(state);
  const syllable =
    state.step === "toneDrill" ? state.rounds.at(state.round) : undefined;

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
    if (voice) {
      sayLine(text, language.code, voice, NOTHING);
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
    canSay: voice != null,
    say,
    answer,
    practise: () => dispatch({ type: "practise", seed: String(Math.random()) }),
    again: () => dispatch({ type: "again" }),
  };
}
