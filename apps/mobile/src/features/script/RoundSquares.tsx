import {
  pickResult,
  type ScriptLessonState,
} from "@fluency-arcade/core/features/script/scriptLesson";

import { Squares } from "./Squares";

/** The script lesson's drill rounds as squares. */
export function RoundSquares({
  state,
}: {
  state: Extract<ScriptLessonState, { step: "drill" | "toneDrill" }>;
}) {
  // Once this round is judged, the next one's square is already gold (board ko-D-wrong).
  const now = state.round + (state.picks.length > state.round ? 1 : 0);

  return (
    <Squares
      marks={state.rounds.map(
        (_, i) => pickResult(state, i) ?? (i === now ? "now" : "later"),
      )}
      round={state.round}
    />
  );
}
