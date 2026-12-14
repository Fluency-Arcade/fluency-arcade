import type { Outcome, Round } from "../../types.ts";

/** How a choice was judged once the round resolved; none while it is open. */
export type ChoiceMark = "right" | "wrong" | "reveal";

/**
 * How an option is marked once the round resolved: the pick right or wrong,
 * and the right answer revealed beside a wrong pick.
 */
export function choiceMark(
  option: string,
  round: Round,
  outcome: Outcome | null,
): ChoiceMark | undefined {
  if (!outcome) {
    return undefined;
  }

  if (option === outcome.given) {
    return option === round.reveal.text ? "right" : "wrong";
  }

  if (option === round.reveal.text) {
    return "reveal";
  }

  return undefined;
}
