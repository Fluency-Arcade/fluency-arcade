/**
 * A flashcard session (#764): the cards of one study set, shown front first,
 * flipped, then rated AGAIN, HARD, GOOD or EASY. A card rated AGAIN comes
 * back later in the session; the session ends once every card was rated
 * without AGAIN. Pure, so the screen only wires it to the clock and keys.
 */
import {
  DIRECTIONS,
  FLASHCARDS_ID,
  HISTORY_LIMITS,
  STUDY,
} from "../../config/game.ts";
import {
  type CardAnswer,
  type CardRating,
  comeBackTimes,
} from "../../game/fsrs/cardOf.ts";
import type { Direction, PromptKind, Reason } from "../../game/types.ts";

/** One dealt flashcard: its item, the direction it is asked in (its own under BOTH, #1090), the card's answers so far in that direction (for its come-back times) and its pack note. */
export type StudyCard = {
  itemId: string;
  direction: Direction;
  answers: CardAnswer[];
  note: string | null;
};

/** One rating given: the card, the rating, the time from showing it to the flip, and when. */
export type GivenRating = {
  itemId: string;
  rating: CardRating;
  answerMs: number;
  at: number;
};

export type StudySession = {
  /** The cards still to rate, the one shown first. */
  queue: string[];
  /** When the shown card appeared. */
  shownAt: number;
  /** When it was flipped; null while its front shows. */
  flippedAt: number | null;
  /** Every rating so far, oldest first. */
  ratings: GivenRating[];
  startedAt: number;
};

export type StudyAction =
  | { type: "flip"; at: number }
  | { type: "rate"; rating: CardRating; at: number };

export const startSession = (
  itemIds: readonly string[],
  at: number,
): StudySession => ({
  queue: [...itemIds],
  shownAt: at,
  flippedAt: null,
  ratings: [],
  startedAt: at,
});

/** The queue after rating its first card: gone, or for AGAIN back after `STUDY.againGap` others (at the end when fewer are left). */
function nextQueue(queue: readonly string[], rating: CardRating): string[] {
  const [card, ...rest] = queue;

  if (rating !== "again") {
    return rest;
  }

  const back = Math.min(STUDY.againGap, rest.length);

  return [...rest.slice(0, back), card, ...rest.slice(back)];
}

export function studyReducer(
  s: StudySession,
  action: StudyAction,
): StudySession {
  const card = s.queue.at(0);

  if (card === undefined) {
    return s;
  }

  switch (action.type) {
    case "flip":
      return s.flippedAt === null ? { ...s, flippedAt: action.at } : s;
    case "rate":
      if (s.flippedAt === null) {
        return s;
      }

      return {
        ...s,
        queue: nextQueue(s.queue, action.rating),
        shownAt: action.at,
        flippedAt: null,
        ratings: [
          ...s.ratings,
          {
            itemId: card,
            rating: action.rating,
            answerMs: s.flippedAt - s.shownAt,
            at: action.at,
          },
        ],
      };
  }
}

/**
 * When a card would come back after each rating, as of `now`, from its
 * answers so far, this session's ratings of it included (AGAIN as a miss),
 * for the rating buttons under a flipped card: `comeBackTimes`, so HARD,
 * GOOD and EASY show when it comes due, as the Wordbook does (ADR 0039).
 */
export function sessionComeBackTimes(
  card: StudyCard,
  s: StudySession,
  now: Date,
): Record<CardRating, Date> {
  return comeBackTimes(
    [
      ...card.answers,
      ...s.ratings
        .filter((r) => r.itemId === card.itemId)
        .map((r) => ({
          at: new Date(r.at),
          right: r.rating !== "again",
          rating: r.rating,
        })),
    ],
    now,
  );
}

/** Each card's first rating: what the session end counts it as. */
const firstOf = (s: StudySession): GivenRating[] => {
  const seen = new Set<string>();

  return s.ratings.filter((r) => !seen.has(r.itemId) && seen.add(r.itemId));
};

/** How many cards were first rated each way; together, the cards studied. */
export function firstRatings(s: StudySession): Record<CardRating, number> {
  const first = firstOf(s);
  const count = (rating: CardRating) =>
    first.filter((f) => f.rating === rating).length;

  return {
    again: count("again"),
    hard: count("hard"),
    good: count("good"),
    easy: count("easy"),
  };
}

/** The session's score: cards rated GOOD or EASY the first time. */
export const sessionScore = (s: StudySession): number =>
  firstOf(s).filter((r) => r.rating === "good" || r.rating === "easy").length;

/**
 * A session's direction as its record keeps it: one for every card, or
 * none under BOTH (#1090), each card then asked in its own (`directions`,
 * by item).
 */
export type StudyRecordDirection =
  | { direction: Direction }
  | { direction: null; directions: ReadonlyMap<string, Direction> };

/** The prompt kind a card was asked in: the session's direction, or the card's own under BOTH. */
const kindOf = (
  d: StudyRecordDirection,
  itemId: string,
): Direction | undefined => d.direction ?? d.directions.get(itemId);

/**
 * A session as an app sends it to word history (ADR 0008): a solo duel of
 * `flashcards`, one round per rating in its card's direction's prompt
 * kind, AGAIN kept as wrong and the rest as right, with the rating beside
 * it. Its times are offsets from the session's start, as `duelRecordOf`'s
 * are.
 */
export function studyRecordOf(
  id: string,
  meta: { packId: string } & StudyRecordDirection,
  s: StudySession,
  endedAt: number,
) {
  return {
    id,
    packId: meta.packId,
    direction: meta.direction,
    minigameId: FLASHCARDS_ID,
    mode: "solo" as const,
    score: sessionScore(s),
    stageReached: 1,
    durationMs: Math.round(Math.max(0, endedAt - s.startedAt)),
    rounds: s.ratings.slice(0, HISTORY_LIMITS.maxRounds).flatMap((r) => {
      const promptKind = kindOf(meta, r.itemId);

      return promptKind
        ? [
            {
              itemId: r.itemId,
              promptId: r.itemId,
              promptKind,
              outcome:
                r.rating === "again"
                  ? ("wrong" as const)
                  : ("correct" as const),
              given: null,
              answerMs: Math.round(r.answerMs),
              stage: 1,
              atMs: Math.round(r.at - s.startedAt),
              rating: r.rating,
            },
          ]
        : [];
    }),
  };
}

/**
 * Whether a flashcard duel asks a round's prompt kind, as the server checks
 * it: the session's direction, or either direction for a session under
 * BOTH (`direction` null, #1090).
 */
export const flashcardAsks = (
  direction: Direction | null,
  promptKind: PromptKind,
): boolean =>
  direction === null
    ? DIRECTIONS.some((d) => d === promptKind)
    : promptKind === direction;

/**
 * Whether a round's rating fits its duel, as the server checks it: every
 * flashcard round has one, AGAIN kept as wrong and the rest as right; a
 * game's round never has one.
 */
export function ratingFits(
  minigameId: string,
  round: { outcome: Reason; rating?: CardRating | null },
): boolean {
  if (minigameId !== FLASHCARDS_ID) {
    return round.rating == null;
  }

  return round.rating == null
    ? false
    : round.outcome === (round.rating === "again" ? "wrong" : "correct");
}

/**
 * Whether a round has a given answer and its time exactly when it didn't
 * time out, as the server checks it. A flashcard has no given answer, and
 * one rated EASY may have no time: a word the level check's topic bands
 * proved known before any card showed it (#996).
 */
export function answerFits(
  minigameId: string,
  round: {
    outcome: Reason;
    given: string | null;
    answerMs: number | null;
    rating?: CardRating | null;
  },
): boolean {
  const unanswered = round.given === null && round.answerMs === null;

  return (
    (round.outcome === "timeout") === unanswered ||
    (minigameId === FLASHCARDS_ID &&
      round.rating === "easy" &&
      round.outcome === "correct" &&
      unanswered)
  );
}
