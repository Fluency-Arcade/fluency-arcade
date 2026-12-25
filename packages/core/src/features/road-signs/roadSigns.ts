/**
 * A Road signs run's reducer (#1318): a solo duel (its hearts, stages,
 * combo and score are `duelReducer`'s) whose word rides past on a sign and
 * is gone before its four answers show, with HARD's two signs answered in
 * order. Pure, like the duel's (ADR 0002); relative imports keep it
 * loadable by `node --test`.
 */
import { ROAD_SIGNS } from "../../config/roadSigns.ts";
import {
  type DuelAction,
  duelReducer,
  type DuelState,
  initialDuel,
} from "../../game/duel.ts";
import type { Difficulty, Reason, Round } from "../../game/types.ts";
import { signTime } from "./signTime.ts";

export interface RoadSignsState extends DuelState {
  /** The difficulty the run was started at; the ready screen's chip until then. */
  difficulty: Difficulty;
  /** This round's signs in the order they pass: one, or HARD's two. */
  signs: readonly Round[];
  /** Which of the round's signs is up, or being answered. `round` is that sign's. */
  turn: number;
  /** "sign" while the signs pass and nothing can be answered; "answer" once they have gone. */
  step: "sign" | "answer";
  /** How long this round's signs stood, in ms. */
  signMs: number;
  /** Whether this round already broke a heart: HARD's second miss breaks none. */
  hurt: boolean;
  /** The shortest sign time of a sign read right this run; null with none. */
  fastestMs: number | null;
}

export type RoadSignsAction =
  | DuelAction
  /** GO: the first round's signs, at the ready screen's difficulty. */
  | { type: "go"; signs: readonly Round[]; difficulty: Difficulty; at: number }
  /** The sign that was up has gone: the next one rides in, or the answers show. */
  | { type: "passed"; at: number }
  | { type: "pick"; option: string; at: number }
  /** HARD, after the first sign's outcome: the second sign's answers. */
  | { type: "answerNext"; at: number }
  /** After a round's last outcome: the next round's signs. */
  | { type: "deal"; signs: readonly Round[]; at: number };

/** What a round on its first sign adds to the duel's state. */
const onFirstSign = (signs: readonly Round[]) => ({
  signs,
  turn: 0,
  step: "sign" as const,
  hurt: false,
  // The answer's fuse waits while a sign is up, as Listening's waits for its word.
  promptSpoken: false,
});

/**
 * A run on its ready screen. It is kept as a Word Strike duel
 * (`roadSignsRecord`); `best` is the account's in this pack under
 * `road-signs`, null for a guest.
 */
export const initialRoadSigns = (
  sample: Round,
  best: number | null,
): RoadSignsState => ({
  ...initialDuel(sample, { minigame: "word-strike" }),
  ...onFirstSign([sample]),
  promptSpoken: true,
  best,
  difficulty: "normal",
  signMs: signTime(1, "normal"),
  fuseMs: ROAD_SIGNS.answerMs.normal,
  fastestMs: null,
});

/** Whether the round has a sign still to answer after this outcome (HARD's second), unless the run is over. */
export const moreToAnswer = (
  state: Pick<RoadSignsState, "phase" | "outcome" | "turn" | "signs">,
): boolean =>
  state.phase === "resolving" &&
  !state.outcome?.gameOver &&
  state.turn + 1 < state.signs.length;

/** The sign being answered resolved as the duel resolves it; a round's second miss breaks no heart. */
function resolved(
  state: RoadSignsState,
  reason: Reason,
  given: string | undefined,
  at: number,
): RoadSignsState {
  const miss = reason !== "correct";
  const spared = miss && state.hurt;
  // The duel takes a heart for every miss: a spared one is lent first.
  const from = spared
    ? { ...state, hearts: { ...state.hearts, you: state.hearts.you + 1 } }
    : state;
  const duel = duelReducer(from, {
    type: "resolve",
    loser: miss ? "you" : "rival",
    reason,
    given,
    at,
  });

  return {
    ...state,
    ...duel,
    hurt: state.hurt || miss,
    hurtKey: spared ? 0 : duel.hurtKey,
    fastestMs: miss
      ? state.fastestMs
      : Math.min(state.fastestMs ?? state.signMs, state.signMs),
  };
}

export function roadSignsReducer(
  state: RoadSignsState,
  action: RoadSignsAction,
): RoadSignsState {
  const answering = state.phase === "playing" && state.step === "answer";

  switch (action.type) {
    case "go": {
      const first = action.signs.at(0);
      const { difficulty } = action;

      if (state.phase !== "countdown" || !first) {
        return state;
      }

      return {
        ...state,
        ...duelReducer(state, { type: "start", round: first, at: action.at }),
        ...onFirstSign(action.signs),
        difficulty,
        signMs: signTime(1, difficulty),
        fuseMs: ROAD_SIGNS.answerMs[difficulty],
        hearts: { ...state.hearts, rival: ROAD_SIGNS.stageSigns },
        fastestMs: null,
      };
    }

    case "passed": {
      if (state.phase !== "playing" || state.step !== "sign") {
        return state;
      }

      const next = state.signs.at(state.turn + 1);

      if (next) {
        return { ...state, turn: state.turn + 1, round: next };
      }

      return {
        ...state,
        step: "answer",
        turn: 0,
        round: state.signs[0],
        roundShownAt: action.at,
        promptSpoken: true,
      };
    }

    case "pick": {
      const { round } = state;

      if (!answering || !round.options?.includes(action.option)) {
        return state;
      }

      return resolved(
        state,
        action.option === round.reveal.text ? "correct" : "wrong",
        action.option,
        action.at,
      );
    }

    // The clock's only outcome is the answer time running out.
    case "resolve":
      return answering && action.reason === "timeout"
        ? resolved(state, "timeout", undefined, action.at)
        : state;

    case "answerNext": {
      const next = state.signs.at(state.turn + 1);

      if (!moreToAnswer(state) || !next) {
        return state;
      }

      const duel = duelReducer(state, {
        type: "next",
        round: next,
        at: action.at,
      });

      return {
        ...state,
        ...duel,
        ...stageHearts(state, duel),
        turn: state.turn + 1,
      };
    }

    case "deal": {
      const first = action.signs.at(0);

      if (state.phase !== "resolving" || moreToAnswer(state) || !first) {
        return state;
      }

      const duel = duelReducer(state, {
        type: "next",
        round: first,
        at: action.at,
      });

      if (duel === state) {
        return state;
      }

      return {
        ...state,
        ...duel,
        ...stageHearts(state, duel),
        ...onFirstSign(action.signs),
        signMs: signTime(duel.stage, state.difficulty),
      };
    }

    // A round is dealt as its signs (`go`, `deal`), never as a duel's one prompt.
    case "start":
    case "next":
    case "spoken":
    case "pairDone":
      return state;

    default: {
      const duel = duelReducer(state, action);

      if (duel === state) {
        return state;
      }

      // A new run or the ready screen starts with no signs passed.
      const fresh = action.type === "countdown" || action.type === "ready";

      return fresh
        ? {
            ...state,
            ...duel,
            ...onFirstSign([duel.round]),
            promptSpoken: true,
            fuseMs: state.fuseMs,
            fastestMs: null,
          }
        : { ...state, ...duel };
    }
  }
}

/**
 * What the duel's next prompt changes back: the answer time is the same at
 * every stage, and a new stage takes `ROAD_SIGNS.stageSigns` signs read
 * right, not a duel's three.
 */
const stageHearts = (state: RoadSignsState, duel: DuelState) => ({
  fuseMs: state.fuseMs,
  hearts:
    duel.stage === state.stage
      ? duel.hearts
      : { ...duel.hearts, rival: ROAD_SIGNS.stageSigns },
});
