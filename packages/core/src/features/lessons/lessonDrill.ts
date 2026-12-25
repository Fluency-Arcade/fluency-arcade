/**
 * A word lesson's steps and drill (#1299): MEET 5 WORDS, ten rounds on those
 * five (each word's meaning picked, then each meaning's word), and LESSON
 * DONE. No hearts, no time and no score: a lesson can't be lost.
 */
import { WORD_LESSON } from "../../config/game.ts";
import { type Direction, mainMeaning } from "../../game/types.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { WordItem } from "../../packs/types.ts";

/**
 * One drill round: the word asked, which way (`toBase` shows the word and
 * offers meanings, `toTarget` shows its meaning and offers words), and the
 * lesson's words it offers, in the order shown. `again` is set on a round
 * that came back: the round (0-based) it repeats.
 */
export interface LessonRound {
  word: WordItem;
  kind: Direction;
  options: WordItem[];
  again?: number;
}

/** One round's pick: the option's word, how long it took from the round showing, and when, in ms since the drill's first round showed. */
interface LessonPick {
  wordId: string;
  answerMs: number;
  atMs: number;
}

/**
 * The lesson's steps. In the drill `round` is the round shown (since
 * `shownAt`) and `picks` the picks so far, one per round; a round whose pick
 * is in is judged, and shows right or wrong until `next`. LESSON DONE keeps
 * the rounds and picks, for its ticks and crosses.
 */
export type LessonState =
  | { step: "meet" }
  | {
      step: "drill";
      rounds: LessonRound[];
      round: number;
      picks: LessonPick[];
      startedAt: number;
      shownAt: number;
    }
  | { step: "done"; rounds: LessonRound[]; picks: LessonPick[] };

/** Timed actions carry `at`, the clock's ms, so the rules stay pure. */
export type LessonAction =
  | { type: "start"; seed: string; at: number }
  | { type: "pick"; wordId: string; at: number }
  | { type: "next"; at: number }
  | { type: "again" };

/** Every visit starts here, on MEET 5 WORDS: nothing of an unfinished lesson is kept. */
export const FIRST_STEP: LessonState = { step: "meet" };

/** How an option reads in its round: a word's main meaning where meanings are picked, else its target form. */
export const optionText = (round: LessonRound, option: WordItem): string =>
  round.kind === "toBase" ? mainMeaning(option) : option.target;

/**
 * The lesson's ten rounds: each word's meaning picked, in a random order,
 * then each meaning's word, in another. A round offers the right word and
 * three of the lesson's other four, so every option is one just met. The
 * same seed deals the same rounds.
 */
export function lessonRounds(
  words: readonly WordItem[],
  seed: string,
): LessonRound[] {
  const random = seededRandom(seed);

  return (["toBase", "toTarget"] as const).flatMap((kind) =>
    shuffle(words, random).map((word) => ({
      word,
      kind,
      options: shuffle(
        [
          word,
          ...shuffle(
            words.filter((w) => w !== word),
            random,
          ).slice(0, WORD_LESSON.options - 1),
        ],
        random,
      ),
    })),
  );
}

/** Whether the drill round `round` (the one shown by default) was picked right or wrong; null before its pick, or outside the drill and LESSON DONE. */
export function pickResult(
  state: LessonState,
  round = "round" in state ? state.round : 0,
): "right" | "wrong" | null {
  if (state.step === "meet") {
    return null;
  }

  const pick = state.picks.at(round);

  if (pick == null) {
    return null;
  }

  return pick.wordId === state.rounds.at(round)?.word.id ? "right" : "wrong";
}

/** Whether the lesson counts as done: its last drill round is answered, misses or not. */
export const isFinished = (state: LessonState): boolean =>
  state.step === "done" ||
  (state.step === "drill" && state.picks.length === state.rounds.length);

/** The ids of the words missed in the drill, either way round, a miss on a round that came back included. */
export function missedWords(state: LessonState): Set<string> {
  if (state.step === "meet") {
    return new Set();
  }

  return new Set(
    state.rounds
      .filter((_, i) => pickResult(state, i) === "wrong")
      .map((r) => r.word.id),
  );
}

/** How a round square shows: answered right or wrong, the round asked now, or still to come. */
export type SquareMark = "right" | "wrong" | "now" | "later";

/**
 * The drill's ten round squares. A round that comes back has no square of
 * its own: its first asking's square is gold while it is asked again, then
 * shows the new answer. Once the round shown is judged, the next one's
 * square is already gold.
 */
export function squareMarks(state: LessonState): SquareMark[] {
  if (state.step === "meet") {
    return Array.from({ length: 2 * WORD_LESSON.words }, () => "later");
  }

  const { rounds, picks } = state;
  const squareOf = (i: number) => rounds.at(i)?.again ?? i;
  const shown = state.step === "drill" ? state.round : -1;
  const judged = shown >= 0 && picks.length > shown;
  const now = state.step === "drill" ? squareOf(shown + (judged ? 1 : 0)) : -1;

  return rounds.flatMap((round, i) => {
    if (round.again != null) {
      return [];
    }

    const back = rounds.findIndex((r) => r.again === i);
    const latest =
      (back < 0 ? null : pickResult(state, back)) ?? pickResult(state, i);

    // The round being judged shows its answer, though it may be the next one asked (the tenth, missed).
    if (judged && squareOf(shown) === i) {
      return [pickResult(state, shown) ?? "later"];
    }

    return [i === now ? "now" : (latest ?? "later")];
  });
}

/** The lesson's rules: one action moves it on, or leaves it as it was where the action doesn't apply. */
export function wordLesson(
  words: readonly WordItem[],
  state: LessonState,
  action: LessonAction,
): LessonState {
  switch (action.type) {
    case "start":
      // START is MEET 5 WORDS' own: a drill under way keeps its picks.
      if (state.step !== "meet") {
        return state;
      }

      return {
        step: "drill",
        rounds: lessonRounds(words, action.seed),
        round: 0,
        picks: [],
        startedAt: action.at,
        shownAt: action.at,
      };

    case "pick": {
      const round =
        state.step === "drill" && state.picks.length === state.round
          ? state.rounds.at(state.round)
          : undefined;

      if (
        state.step !== "drill" ||
        !round?.options.some((o) => o.id === action.wordId)
      ) {
        return state;
      }

      const missedFirst =
        action.wordId !== round.word.id && round.again == null;

      return {
        ...state,
        picks: [
          ...state.picks,
          {
            wordId: action.wordId,
            answerMs: Math.max(0, action.at - state.shownAt),
            atMs: Math.max(0, action.at - state.startedAt),
          },
        ],
        // A missed round comes back once more after the tenth, its options turned round.
        rounds: missedFirst
          ? [
              ...state.rounds,
              {
                ...round,
                options: [...round.options].reverse(),
                again: state.round,
              },
            ]
          : state.rounds,
      };
    }

    case "next":
      if (state.step !== "drill" || state.picks.length === state.round) {
        return state;
      }

      return state.round + 1 < state.rounds.length
        ? { ...state, round: state.round + 1, shownAt: action.at }
        : { step: "done", rounds: state.rounds, picks: state.picks };
    case "again":
      return FIRST_STEP;
  }
}
