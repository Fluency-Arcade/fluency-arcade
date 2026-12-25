/**
 * How a word lesson's drill is kept for an account (#1299): as a solo duel
 * of Multiple choice, the game it is played as, so its answers reach word
 * history and the Wordbook the way a study drill's practice duel does. It
 * has no best score.
 */
import { HISTORY_LIMITS } from "../../config/game.ts";
import { type LessonState, optionText, pickResult } from "./lessonDrill.ts";

/**
 * A finished drill as an app sends it to word history (ADR 0008): one round
 * per pick, a round that came back included, each on its word in the way it
 * was asked (target to base for meanings, base to target for words), picked,
 * with the time it really took. No score and no stages: the lesson has none.
 * Null before the first pick. A round left open longer than the server
 * takes is cut to that limit.
 */
export function lessonRecordOf(id: string, packId: string, state: LessonState) {
  if (state.step === "meet" || state.picks.length === 0) {
    return null;
  }

  const within = (ms: number) =>
    Math.round(Math.min(ms, HISTORY_LIMITS.maxDurationMs));

  return {
    id,
    packId,
    minigameId: "multiple-choice" as const,
    direction: null,
    mode: "solo" as const,
    answerBy: "pick" as const,
    score: 0,
    stageReached: 1,
    durationMs: within(state.picks.at(-1)?.atMs ?? 0),
    rounds: state.picks.flatMap((pick, i) => {
      const round = state.rounds.at(i);
      const picked = round?.options.find((o) => o.id === pick.wordId);

      return round && picked
        ? [
            {
              itemId: round.word.id,
              promptId: round.word.id,
              promptKind: round.kind,
              outcome:
                pickResult(state, i) === "right"
                  ? ("correct" as const)
                  : ("wrong" as const),
              given: optionText(round, picked).slice(
                0,
                HISTORY_LIMITS.maxGivenLength,
              ),
              answerMs: Math.round(
                Math.min(pick.answerMs, HISTORY_LIMITS.maxAnswerMs),
              ),
              stage: 1,
              atMs: within(pick.atMs),
            },
          ]
        : [];
    }),
  };
}
