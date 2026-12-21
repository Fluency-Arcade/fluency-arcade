"use client";

import {
  pickResult,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";
import { useTranslations } from "next-intl";

import s from "./script.module.css";

/** A drill's rounds as squares: teal right, red wrong, gold the one shown, light still to come. */
export function RoundSquares({
  state,
}: {
  state: Extract<ScriptLessonState, { step: "drill" | "toneDrill" }>;
}) {
  const t = useTranslations();

  const squareClass = (i: number) => {
    const result = pickResult(state, i);

    if (result) {
      return result === "right" ? s.sqRight : s.sqWrong;
    }

    // Once this round is judged, the next one's square is already gold (board ko-D-wrong).
    const now = state.round + (state.picks.length > state.round ? 1 : 0);

    return i === now ? s.sqNow : "";
  };

  return (
    <span
      className={s.squares}
      role="img"
      aria-label={t("script.progress", {
        n: state.round + 1,
        of: state.rounds.length,
      })}
    >
      {state.rounds.map((_, i) => (
        // The rounds are fixed while the drill is shown.
        <span key={i} className={squareClass(i)} />
      ))}
    </span>
  );
}
