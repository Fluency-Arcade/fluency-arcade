import { SCRIPT_LESSON } from "@fluency-arcade/core/config/game";
import {
  FIRST_STEP,
  scriptGroups,
  scriptLesson,
  type ScriptLessonAction,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import type { ScriptLetter } from "@fluency-arcade/core/packs/types";
import { useEffect, useReducer } from "react";

import { useSpeech } from "@/features/sound/useSpeech";

const NOTHING = () => {};

/**
 * The script lesson's state from group 1 (nothing is saved, #995), the
 * letters said in the pack's voice, and the beat after a drill pick:
 * right or wrong shows, a wrong pick says the letter, then the next round.
 * `canSay` is false while no voice for the language is known: the
 * letters stay silent.
 */
export function useScriptLesson(
  letters: readonly ScriptLetter[],
  lang: string,
) {
  const groups = scriptGroups(letters);
  const [state, dispatch] = useReducer(
    (s: ScriptLessonState, a: ScriptLessonAction) => scriptLesson(groups, s, a),
    FIRST_STEP,
  );
  const speech = useSpeech(lang);
  const judged = state.step === "drill" && state.picks.length > state.round;
  const rightPick =
    state.step === "drill" &&
    state.picks.at(state.round) === state.rounds.at(state.round)?.letter.sound;

  useEffect(() => {
    if (!judged) {
      return;
    }

    const id = setTimeout(
      () => dispatch({ type: "next" }),
      rightPick ? SCRIPT_LESSON.rightBeatMs : SCRIPT_LESSON.wrongBeatMs,
    );

    return () => clearTimeout(id);
  }, [judged, rightPick]);

  const say = (letter: ScriptLetter) => {
    if (speech.canSay) {
      speech.say(letter.say, NOTHING);
    }
  };

  const answer = (sound: string) => {
    if (state.step !== "drill" || judged) {
      return;
    }

    const letter = state.rounds.at(state.round)?.letter;

    dispatch({ type: "answer", sound });

    if (letter && sound !== letter.sound) {
      say(letter);
    }
  };

  return {
    state,
    groups,
    canSay: speech.canSay,
    say,
    answer,
    practise: () => dispatch({ type: "practise", seed: String(Math.random()) }),
    again: () => dispatch({ type: "again" }),
  };
}
