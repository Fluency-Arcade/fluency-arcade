/**
 * Pure duel state machine shared by every minigame.
 *
 * Outcomes are expressed as "whose heart broke" rather than "was the answer
 * right" (ADR 0002).
 */
import { fuseForStage, RULES } from "../config/game.ts";
import {
  gauntletFuse,
  gauntletHearts,
  type GauntletRun,
  newRun,
} from "../features/gauntlet/gauntlet.ts";
import type { AnimatingPair } from "./matchBoard.ts";
import type { RoundMinigameId } from "./minigames/shared/ids.ts";
import { resolveRound } from "./resolveRound.ts";
import type {
  Miss,
  Outcome,
  Phase,
  PlayedRound,
  Reason,
  Round,
  Side,
} from "./types.ts";

export interface DuelState {
  phase: Phase;
  stage: number;
  score: number;
  combo: number;
  /** The account's best score; null for a guest, who has none (ADR 0008). */
  best: number | null;
  newBest: boolean;
  /** A practice duel: only missed items, and no best score is kept or shown. */
  practice: boolean;
  /** A daily challenge: how many items it asks. The duel ends once all are asked, and keeps no best score. Null otherwise. */
  dailyTotal: number | null;
  /**
   * A story game (#594): how many YOU lines its scene has. It plays them in
   * order and ends after the last or out of hearts, and keeps no best score.
   * Null otherwise.
   */
  storyLines: number | null;
  /** A Gauntlet run: a random minigame each round, the score its rounds survived. Null for any other duel. */
  gauntlet: GauntletRun | null;
  /** A solo duel's minigame, whose fuse it plays at (`FUSE`). Null for a Gauntlet run, whose rounds bring their own. */
  minigame: RoundMinigameId | null;
  /**
   * Ids of items whose last outcome for this duel's prompt kind was a miss,
   * still open for a comeback this duel. Null for a guest, who gets none.
   */
  lastMissed: string[] | null;
  hearts: Record<Side, number>;
  maxHearts: number;
  fuseMs: number;
  round: Round;
  /** The latest outcome. On a Matching pairs board that goes on, it stays while playing until its pair stops animating. */
  outcome: Outcome | null;
  /** Matching pairs: the pairs still animating, oldest first. Their tiles can't be picked. */
  animating: AnimatingPair[];
  /** `fxKey` of the heart of yours whose break is still showing; 0 for none. A later right pair doesn't cut it short. */
  hurtKey: number;
  /** Increments on every outcome; components key effects on it. */
  fxKey: number;
  /** Beats left in the countdown; 0 shows GO. */
  count: number;
  /** Every round played this duel, oldest first: the round log, and the review list's source. */
  rounds: PlayedRound[];
  /** Controller clock (ms) when the first prompt showed, and when the current one did. */
  startedAt: number;
  roundShownAt: number;
  /** Listening: whether the round's word has been spoken once; its fuse waits until then. True for every other round. */
  promptSpoken: boolean;
}

/**
 * Timed actions carry `at`, the controller's clock in ms (performance.now in
 * solo), so the reducer stays pure.
 */

export type DuelAction =
  | { type: "loadBest"; best: number | null }
  | { type: "loadLastMissed"; itemIds: string[] | null }
  | { type: "countdown" }
  | { type: "tick" }
  /** The fuse comes from a solo duel's game and stage, or a Gauntlet round's game and number. `game`: Gauntlet, the minigame that dealt the round. */
  | {
      type: "start";
      round: Round;
      at: number;
      game?: RoundMinigameId;
    }
  /**
   * `round` is Matching pairs' round for the pair the player chose. A pairing
   * leaves a board that goes on playing.
   */
  | {
      type: "resolve";
      loser: Side;
      reason: Reason;
      given?: string;
      at: number;
      round?: Round;
    }
  /** Matching pairs: this animating pair is over. */
  | { type: "pairDone"; key: number }
  | { type: "gameOver" }
  /** Listening: the round's word has been spoken for the first time, so its fuse starts. */
  | { type: "spoken" }
  /** Gauntlet: the round's start band has shown, so the round and its fuse start; its answer time counts from `at`. */
  | { type: "introDone"; at: number }
  | {
      type: "next";
      round: Round;
      at: number;
      game?: RoundMinigameId;
    };

/** A score as the HUD and the best plates show it: four digits, zero-padded. */
export const padScore = (score: number) => String(score).padStart(4, "0");

/** The rounds the player lost, for the review list at game over. */
export function missesOf(rounds: PlayedRound[]): Miss[] {
  return rounds.filter((r): r is Miss => r.reason !== "correct");
}

/** Whether a daily challenge has asked all of its items, win or lose: it counts as done. */
export function isDailyDone(state: DuelState): boolean {
  return state.dailyTotal != null && state.rounds.length >= state.dailyTotal;
}

/**
 * The items last missed once these rounds are played, oldest first: a miss
 * adds its item, a right answer takes it out. Lets play again carry on
 * without reloading word history.
 */
function afterRounds(lastMissed: string[], rounds: PlayedRound[]): string[] {
  const missed = new Set(lastMissed);

  for (const r of rounds) {
    if (r.reason === "correct") {
      missed.delete(r.round.itemId);
    } else {
      missed.add(r.round.itemId);
    }
  }

  return [...missed];
}

/**
 * What kind of duel: a solo duel of one `minigame` (a practice duel, a
 * daily challenge or a story game too) or a Gauntlet run. A solo duel
 * must name its minigame, since its fuse is that game's.
 */
export type DuelKind = {
  practice?: boolean;
  dailyTotal?: number | null;
  storyLines?: number | null;
} & (
  | { minigame: RoundMinigameId; gauntlet?: never }
  | { gauntlet: GauntletRun; minigame?: never }
);

/** The fields that say what kind of duel a state is, kept across play again. */
type KindOf = Pick<
  DuelState,
  "practice" | "dailyTotal" | "storyLines" | "gauntlet" | "minigame"
>;

/**
 * The fuse of a round dealt at this stage: a Gauntlet round's from its game
 * and number, a solo duel's from its game (or the round's own, `fuseGame`)
 * and stage. Before a Gauntlet run deals its first round, Word Strike's
 * first, which never burns.
 */
function dealtFuse(
  minigame: RoundMinigameId | null,
  stage: number,
  run: GauntletRun | null,
  round?: Round,
): number {
  if (run?.game) {
    return gauntletFuse(run.game, run.round);
  }

  return fuseForStage(round?.fuseGame ?? minigame ?? "word-strike", stage);
}

/** A Gauntlet run's next round: its number and game, behind its start band. */
function dealtRun(run: GauntletRun | null, game?: RoundMinigameId) {
  return (
    run && { ...run, round: run.round + 1, game: game ?? null, intro: true }
  );
}

export function initialDuel(sample: Round, kind: DuelKind): DuelState {
  return freshDuel(sample, {
    practice: kind.practice ?? false,
    dailyTotal: kind.dailyTotal ?? null,
    storyLines: kind.storyLines ?? null,
    gauntlet: kind.gauntlet ?? null,
    minigame: kind.minigame ?? null,
  });
}

/** A duel of this kind on its ready screen; play again starts from one too. */
function freshDuel(
  sample: Round,
  { practice, dailyTotal, storyLines, gauntlet, minigame }: KindOf,
): DuelState {
  const hearts = gauntlet ? gauntletHearts(gauntlet.mode) : RULES.startHearts;

  return {
    phase: "idle",
    stage: 1,
    score: 0,
    combo: 0,
    best: null,
    newBest: false,
    practice,
    dailyTotal,
    storyLines,
    gauntlet: gauntlet && newRun(gauntlet.mode),
    minigame,
    lastMissed: null,
    hearts: { you: hearts, rival: RULES.startHearts },
    maxHearts: hearts,
    fuseMs: dealtFuse(minigame, 1, null),
    round: sample,
    outcome: null,
    animating: [],
    hurtKey: 0,
    fxKey: 0,
    count: RULES.countdownFrom,
    rounds: [],
    startedAt: 0,
    roundShownAt: 0,
    promptSpoken: true,
  };
}

export function duelReducer(state: DuelState, action: DuelAction): DuelState {
  switch (action.type) {
    case "loadBest":
      return { ...state, best: action.best };

    case "loadLastMissed":
      return { ...state, lastMissed: action.itemIds };

    // A fresh duel waits behind the countdown; the prompt stays hidden.
    case "countdown":
      if (state.phase !== "idle" && state.phase !== "gameOver") {
        return state;
      }

      return {
        ...freshDuel(state.round, state),
        best: state.best,
        lastMissed:
          state.lastMissed && afterRounds(state.lastMissed, state.rounds),
        phase: "countdown",
        fxKey: state.fxKey,
      };

    case "tick":
      if (state.phase !== "countdown" || state.count === 0) {
        return state;
      }

      return { ...state, count: state.count - 1 };

    case "start": {
      if (state.phase !== "countdown") {
        return state;
      }

      const run = dealtRun(state.gauntlet, action.game);

      return {
        ...freshDuel(action.round, state),
        best: state.best,
        lastMissed: state.lastMissed,
        phase: "playing",
        fxKey: state.fxKey,
        fuseMs: dealtFuse(state.minigame, 1, run, action.round),
        startedAt: action.at,
        roundShownAt: action.at,
        promptSpoken: !action.round.spoken,
        gauntlet: run,
      };
    }

    case "resolve":
      return resolveRound(state, action);

    case "pairDone": {
      const latest = action.key === state.fxKey;

      // The pair that ended its board, or the duel, is held with the outcome.
      if (latest && state.phase !== "playing") {
        return state;
      }

      if (!state.animating.some((a) => a.key === action.key)) {
        return state;
      }

      return {
        ...state,
        animating: state.animating.filter((a) => a.key !== action.key),
        outcome: latest ? null : state.outcome,
      };
    }

    case "spoken":
      if (state.phase !== "playing" || state.promptSpoken) {
        return state;
      }

      return { ...state, promptSpoken: true };

    case "introDone":
      if (state.phase !== "playing" || !state.gauntlet?.intro) {
        return state;
      }

      return {
        ...state,
        gauntlet: { ...state.gauntlet, intro: false },
        roundShownAt: action.at,
      };

    case "gameOver":
      if (state.phase !== "resolving" || !state.outcome?.gameOver) {
        return state;
      }

      return { ...state, phase: "gameOver" };

    // A cleared stage takes effect with the next prompt, so the band can still
    // show the full stage bar.
    case "next": {
      if (state.phase !== "resolving" || state.outcome?.gameOver) {
        return state;
      }

      if (!state.outcome?.stageCleared) {
        const run = dealtRun(state.gauntlet, action.game);

        return {
          ...state,
          phase: "playing",
          round: action.round,
          outcome: null,
          animating: [],
          hurtKey: 0,
          roundShownAt: action.at,
          promptSpoken: !action.round.spoken,
          fuseMs: run ? dealtFuse(null, state.stage, run) : state.fuseMs,
          gauntlet: run,
        };
      }

      const stage = state.stage + 1;

      return {
        ...state,
        phase: "playing",
        round: action.round,
        outcome: null,
        animating: [],
        hurtKey: 0,
        roundShownAt: action.at,
        promptSpoken: !action.round.spoken,
        stage,
        fuseMs: dealtFuse(state.minigame, stage, null, action.round),
        hearts: { ...state.hearts, rival: state.maxHearts },
      };
    }
  }
}
