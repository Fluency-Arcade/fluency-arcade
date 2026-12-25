/**
 * A Red pen run's reducer (#1308): a solo duel (its hearts, stages, combo,
 * score and fuse are `duelReducer`'s) whose rounds are answered by tapping
 * the wrong tile or ALL GOOD, with HARD's fix step after a right spot.
 * Pure, like the duel's (ADR 0002); relative imports keep it loadable by
 * `node --test`.
 */
import {
  type DuelAction,
  duelReducer,
  type DuelState,
  initialDuel,
} from "../../game/duel.ts";
import type { Reason, Round, Side } from "../../game/types.ts";
import { ALL_GOOD } from "./redPenRounds.ts";

/** What the player did with the sentence: the tile tapped, by its place, or ALL GOOD. */
export type Tapped = number | "allGood";

export interface RedPenState extends DuelState {
  /** "fix" is HARD's second step: the wrong tile is spotted, and the right option is being picked on the same clock. */
  step: "spot" | "fix";
  /** What the player did this round, kept while its outcome shows; null before, and on a timeout while spotting. */
  tapped: Tapped | null;
}

export type RedPenAction =
  | DuelAction
  | { type: "tap"; index: number; at: number }
  | { type: "allGood"; at: number }
  /** HARD's fix: one of the round's options picked. */
  | { type: "fix"; option: string; at: number };

/**
 * A run on its ready screen. It is kept as a Gap Guard duel
 * (`redPenRecord`); `best` is the account's in this pack under `red-pen`,
 * null for a guest.
 */
export const initialRedPen = (
  sample: Round,
  best: number | null,
): RedPenState => ({
  ...initialDuel(sample, { minigame: "gap-guard" }),
  best,
  step: "spot",
  tapped: null,
});

/** The round resolved as the duel resolves it, with what the player did kept for the board. */
const resolved = (
  state: RedPenState,
  tapped: Tapped,
  [loser, reason]: [Side, Reason],
  given: string,
  at: number,
): RedPenState => ({
  ...duelReducer(state, { type: "resolve", loser, reason, given, at }),
  step: state.step,
  tapped,
});

const RIGHT: [Side, Reason] = ["rival", "correct"];
const MISS: [Side, Reason] = ["you", "wrong"];

export function redPenReducer(
  state: RedPenState,
  action: RedPenAction,
): RedPenState {
  const { pen } = state.round;
  const spotting = state.phase === "playing" && state.step === "spot";

  switch (action.type) {
    case "tap": {
      const given = pen?.tiles.at(action.index);

      if (!spotting || !pen || action.index < 0 || given === undefined) {
        return state;
      }

      if (pen.wrong?.index !== action.index) {
        return resolved(state, action.index, MISS, given, action.at);
      }

      return pen.fix
        ? { ...state, step: "fix", tapped: action.index }
        : resolved(state, action.index, RIGHT, given, action.at);
    }

    case "allGood":
      if (!spotting || !pen?.allGood) {
        return state;
      }

      return resolved(
        state,
        "allGood",
        pen.wrong ? MISS : RIGHT,
        ALL_GOOD,
        action.at,
      );

    case "fix": {
      const { tapped, round } = state;

      if (
        state.phase !== "playing" ||
        state.step !== "fix" ||
        typeof tapped !== "number" ||
        !round.options?.includes(action.option) ||
        // The option ringed on the board is already known to be wrong (#1326).
        action.option === pen?.wrong?.filling
      ) {
        return state;
      }

      // A right fix is kept as the tile spotted; a wrong one as the option picked.
      return round.accepted.includes(action.option)
        ? resolved(state, tapped, RIGHT, pen?.tiles[tapped] ?? "", action.at)
        : resolved(state, tapped, MISS, action.option, action.at);
    }

    default: {
      const duel = duelReducer(state, action);

      if (duel === state) {
        return state;
      }

      // A new sentence, a new run or the ready screen starts on the spot step.
      const fresh =
        action.type === "start" ||
        action.type === "next" ||
        action.type === "countdown" ||
        action.type === "ready";

      return {
        ...duel,
        step: fresh ? "spot" : state.step,
        tapped: fresh ? null : state.tapped,
      };
    }
  }
}
