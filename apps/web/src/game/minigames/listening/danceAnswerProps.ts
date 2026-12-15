import type { Outcome, Phase, Round } from "@fluency-arcade/core/game/types";

/** What each of Dance-off's ways to answer takes (#839). */
export interface DanceAnswerProps {
  round: Round;
  /** Which round this is, so each one starts empty. */
  roundNo: number;
  phase: Phase;
  outcome: Outcome | null;
  onSubmit: (answer: string) => void;
}

/** Whether the round is answered with what was said means (ANSWER IN set to the base language, #839), not what was said. */
export const hearsMeaning = (round: Round): boolean =>
  round.answerLang.code !== round.prompt.lang;
