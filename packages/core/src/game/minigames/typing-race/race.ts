/**
 * Typing race's rules as a pure reducer (ADR 0002): the player types the
 * dealt text word by word, against the phone app's one clock or, in
 * Avalanche run, until the snow catches Stik (#923). Timed actions carry `at`; the
 * controller deals text and runs the clock. Relative imports keep it
 * loadable by `node --test`.
 */
import { FUSE_SEGMENTS, RACE, RULES } from "../../../config/game.ts";
import type { Phase, ReadyAction } from "../../types.ts";
import type { RacePiece } from "./raceText.ts";
import { isRightWord, splitTyped } from "./raceWord.ts";

/** A run has no rounds to resolve: the ready screen, the countdown, typing, then game over. */
type RacePhase = Exclude<Phase, "resolving">;

/** One word of the text, and the index of the piece it belongs to. */
interface RaceWord {
  text: string;
  piece: number;
}

/** A finished word: what was typed, whether it was right, and from its first key to its Space. */
interface DoneWord {
  typed: string;
  right: boolean;
  startedAt: number;
  endedAt: number;
}

export interface RaceState {
  phase: RacePhase;
  /** The countdown's number; 0 is GO. */
  count: number;
  pieces: RacePiece[];
  /** Every word dealt so far; the current word is `words[done.length]`. */
  words: RaceWord[];
  done: DoneWord[];
  /** The current word as typed, a syllable being composed included. */
  typed: string;
  /** The syllable the keyboard is still composing at the end of `typed`; empty when none. */
  composing: string;
  /** When the current word's first key was typed; null before it. */
  wordStartedAt: number | null;
  /** When typing opened (the clock's start), in ms. */
  startedAt: number;
  /** How long the run's clock runs: the phone app's minute, or null for Avalanche run, which lasts until it stops (#923). */
  runMs: number | null;
  /** The account's best WPM; null for a guest and while it loads. */
  best: number | null;
  /** The account's best when this run started (Avalanche run's pace); null for a guest or a first run. */
  bestAtStart: number | null;
  /** When the run stopped (the snow caught Avalanche run's Stik); null while it hasn't. */
  stoppedAt: number | null;
  newBest: boolean;
}

export type RaceAction =
  | { type: "loadBest"; best: number | null }
  | { type: "countdown" }
  | { type: "tick" }
  | { type: "start"; pieces: RacePiece[]; at: number; runMs: number | null }
  | { type: "deal"; pieces: RacePiece[] }
  | { type: "input"; value: string; composing: string; at: number }
  | { type: "enter"; at: number }
  | { type: "stop"; at: number }
  | { type: "timeUp" }
  | ReadyAction;

export function initialRace(): RaceState {
  return {
    phase: "idle",
    count: RULES.countdownFrom,
    pieces: [],
    words: [],
    done: [],
    typed: "",
    composing: "",
    wordStartedAt: null,
    startedAt: 0,
    runMs: null,
    best: null,
    bestAtStart: null,
    stoppedAt: null,
    newBest: false,
  };
}

const wordsOf = (pieces: readonly RacePiece[], from: number): RaceWord[] =>
  pieces.flatMap((p, i) => p.words.map((text) => ({ text, piece: from + i })));

/** The current word finished as typed, timed from its first key. */
function finish(state: RaceState, typed: string, at: number): RaceState {
  const shown = state.words.at(state.done.length);

  if (!shown) {
    return state;
  }

  const done: DoneWord = {
    typed,
    right: isRightWord(shown.text, typed),
    startedAt: state.wordStartedAt ?? at,
    endedAt: at,
  };

  return { ...state, done: [...state.done, done], wordStartedAt: null };
}

const typing = (state: RaceState, at: number) =>
  state.phase === "playing" &&
  state.stoppedAt == null &&
  (state.runMs == null || at < state.startedAt + state.runMs);

function typed(
  state: RaceState,
  value: string,
  composing: string,
  at: number,
): RaceState {
  const { finished, rest } = splitTyped(value, composing);
  let next = state;

  for (const word of finished) {
    next = finish(
      { ...next, wordStartedAt: next.wordStartedAt ?? at },
      word,
      at,
    );
  }

  return {
    ...next,
    typed: rest,
    composing,
    wordStartedAt: rest ? (next.wordStartedAt ?? at) : null,
  };
}

export function raceReducer(state: RaceState, action: RaceAction): RaceState {
  switch (action.type) {
    case "loadBest":
      return { ...state, best: action.best };

    case "countdown":
      if (state.phase !== "idle" && state.phase !== "gameOver") {
        return state;
      }

      return { ...initialRace(), best: state.best, phase: "countdown" };

    case "ready":
      return state.phase === "idle"
        ? state
        : { ...initialRace(), best: state.best };

    case "tick":
      if (state.phase !== "countdown" || state.count === 0) {
        return state;
      }

      return { ...state, count: state.count - 1 };

    case "start":
      if (state.phase !== "countdown") {
        return state;
      }

      return {
        ...state,
        phase: "playing",
        pieces: action.pieces,
        words: wordsOf(action.pieces, 0),
        startedAt: action.at,
        runMs: action.runMs,
        bestAtStart: state.best,
      };

    case "deal":
      return {
        ...state,
        pieces: [...state.pieces, ...action.pieces],
        words: [...state.words, ...wordsOf(action.pieces, state.pieces.length)],
      };

    case "input":
      return typing(state, action.at)
        ? typed(state, action.value, action.composing, action.at)
        : state;

    case "enter":
      if (!typing(state, action.at) || state.composing || !state.typed) {
        return state;
      }

      return { ...finish(state, state.typed, action.at), typed: "" };

    // Words finished after `at` (typed before the controller saw it) don't count.
    case "stop":
      if (state.phase !== "playing" || state.stoppedAt != null) {
        return state;
      }

      return {
        ...state,
        stoppedAt: action.at,
        done: state.done.filter((d) => d.endedAt <= action.at),
        typed: "",
        composing: "",
        wordStartedAt: null,
      };

    case "timeUp": {
      if (state.phase !== "playing") {
        return state;
      }

      const { wpm } = raceScore(state);

      const newBest = state.best != null && wpm > state.best;

      return {
        ...state,
        phase: "gameOver",
        best: newBest ? wpm : state.best,
        newBest,
      };
    }

    default: {
      const unhandled: never = action;

      throw new Error(`Unknown race action ${JSON.stringify(unhandled)}`);
    }
  }
}

/** How long the run has lasted at `at`, from GO to its stop or its clock's end if either came sooner. */
export function runLength(
  state: Pick<RaceState, "startedAt" | "runMs" | "stoppedAt">,
  at: number,
): number {
  const { startedAt, runMs, stoppedAt } = state;
  const end = Math.min(
    at,
    stoppedAt ?? Infinity,
    runMs == null ? Infinity : startedAt + runMs,
  );

  return Math.max(0, end - startedAt);
}

/**
 * WPM counts whole words right, not characters / 5, so Korean and Latin
 * packs score alike; it is also the run's score. It is taken over the run's
 * clock or, with none, over the time the run has lasted at `at` (its stop by
 * default), so runs of any length compare. Accuracy is right words of
 * finished ones, 100% before the first.
 */
export function raceScore(state: RaceState, at = Infinity) {
  const finished = state.done.length;
  const right = state.done.filter((d) => d.right).length;
  const ms = state.runMs ?? runLength(state, at);

  return {
    right,
    finished,
    wpm:
      right > 0 && ms > 0 && Number.isFinite(ms)
        ? Math.round((right * 60_000) / ms)
        : 0,
    accuracy: finished ? Math.round((right / finished) * 100) : 100,
  };
}

/**
 * Seconds as m:ss, the minutes running on past 59. Hand-written:
 * `Intl.DurationFormat` isn't in every browser the game supports yet.
 */
export const clockText = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * The phone app's clock in whole seconds: the time left during a run and at
 * game over, a full clock before it. It comes from the phase, so a tick that
 * lands after BACK can't leave the ready screen showing the run's time.
 */
export const secondsShown = (phase: RaceState["phase"], secondsLeft: number) =>
  phase === "playing" || phase === "gameOver" ? secondsLeft : RACE.runMs / 1000;

/** The time bar's lit segments for this much time left, burning in from both ends like a fuse. */
export const timeBarLit = (msLeft: number): number =>
  Math.ceil((Math.max(0, msLeft) / RACE.runMs) * FUSE_SEGMENTS);
