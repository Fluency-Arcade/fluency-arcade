import { isAcceptedAnswer } from "../lib/matching.ts";
import type { LanguagePack } from "../packs/types.ts";
import type { DuelAction } from "./duel.ts";
import type { Round, RoundRules } from "./types.ts";

/**
 * Whether an answer is right for the round, in solo and versus alike. A picked
 * option (Gap Guard, Multiple choice, Listening) is right only when it is the
 * right option exactly, the one its tile marks right: the pack's loose
 * matching forgives typing, and Gap Guard's options often differ only by an
 * accent. Anything typed or built is matched by the pack's settings.
 */
export function isRightAnswer(
  pack: LanguagePack,
  round: Round,
  given: string,
): boolean {
  if (round.options?.includes(round.reveal.text)) {
    return given === round.reveal.text;
  }

  return isAcceptedAnswer(
    given,
    round.accepted,
    pack.matching,
    round.answerLang.code,
  );
}

/**
 * The resolve a solo answer makes: right breaks the rival's heart, wrong
 * yours. A minigame that lets the player choose the item (Matching pairs)
 * judges the pair they made, `itemId`.
 */
export function answered(
  pack: LanguagePack,
  minigame: RoundRules,
  shown: Round,
  answer: string,
  itemId?: string,
): DuelAction {
  const round =
    itemId && minigame.pickRound ? minigame.pickRound(shown, itemId) : shown;
  const correct = isRightAnswer(pack, round, answer);

  return {
    type: "resolve",
    round,
    loser: correct ? "rival" : "you",
    reason: correct ? "correct" : "wrong",
    given: answer,
    at: performance.now(),
  };
}
