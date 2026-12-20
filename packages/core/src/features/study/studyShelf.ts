/**
 * The study screen's DUE decks (#764): for each direction, its due cards in
 * the draw's order (most at risk first) and how many more come due by this
 * time tomorrow, worked out from the round log like the Wordbook's counts.
 */
import { WORDBOOK } from "../../config/game.ts";
import { type Card, cardOf, isDue } from "../../game/fsrs/cardOf.ts";
import {
  type AnswerRow,
  cardAnswerOf,
  dueCards,
  dueIdsOf,
} from "../../game/fsrs/dueCards.ts";
import type { Difficulty, Direction } from "../../game/types.ts";
import type { DeckWords, SentenceCounts } from "./studyExercises.ts";

/** One direction's DUE deck: its due items, most at risk first, the cards due tomorrow, and how many cards it has at all (none: a brand-new account). */
export type DueDeck = { due: string[]; tomorrow: number; cards: number };

/**
 * What the study screen's decks show: each direction's DUE deck, the
 * account's average answer time for its ABOUT N MIN, how many items its
 * Wordbook holds, how many NEW WORDS each difficulty has, and the TROUBLE
 * WORDS, LEARNING (#778), JUST MET and SOLID (#1040) decks, in either
 * direction; and for each, how
 * many of those words each sentence drill can ask (#882), the counts its
 * deal goes by.
 */
export type StudyShelf = {
  due: Record<Direction, DueDeck>;
  /** How many items the Wordbook holds (none: the Anki export is disabled). */
  items: number;
  dueSentences: Record<Direction, SentenceCounts>;
  answerMs: number;
  newWords: Record<Difficulty, number>;
  newSentences: Record<Difficulty, SentenceCounts>;
  /** Every trouble word, uncut: the deck cuts it to a session. */
  trouble: DeckWords;
  /** Every LEARNING item, uncut. */
  learning: DeckWords;
  /** Every item labelled NEW (answered once or twice), uncut. */
  justMet: DeckWords;
  /** Every SOLID item, uncut. */
  solid: DeckWords;
};

const HOUR_MS = 3_600_000;

/** The cards in `kind` as of `now`. */
function cardsIn(rows: readonly AnswerRow[], kind: Direction, now: Date) {
  // React Native's Hermes has no `Map.groupBy`: a loop instead.
  const byItem = new Map<string, AnswerRow[]>();

  for (const r of rows) {
    if (r.promptKind !== kind) {
      continue;
    }

    const answers = byItem.get(r.itemId);

    if (answers) {
      answers.push(r);
    } else {
      byItem.set(r.itemId, [r]);
    }
  }

  return [...byItem.values()].map((answers) =>
    cardOf(answers.map(cardAnswerOf), now),
  );
}

/** How many of `cards` aren't due now but come due within `WORDBOOK.tomorrowHours`, as `dueForecast` counts items. */
function dueTomorrow(cards: readonly Card[], now: Date) {
  const from = now.getTime();
  const to = from + WORDBOOK.tomorrowHours * HOUR_MS;

  return cards.filter((c) => {
    const at = c.due.getTime();

    return !isDue(c) && at > from && at <= to;
  }).length;
}

/** Each direction's DUE deck as of `now`. */
export function dueDecks(
  rows: readonly AnswerRow[],
  now: Date,
): Record<Direction, DueDeck> {
  const cards = dueCards(rows, now);
  const deck = (kind: Direction): DueDeck => {
    const inKind = cardsIn(rows, kind, now);

    return {
      due: dueIdsOf(cards, [kind]),
      tomorrow: dueTomorrow(inKind, now),
      cards: inKind.length,
    };
  };

  return { toTarget: deck("toTarget"), toBase: deck("toBase") };
}

/**
 * How many items the Wordbook holds, from the same rows: every item
 * answered outside Typing race, Gap Guard's and the match boards' included,
 * which make no word card (`labelItems`).
 */
export function wordbookItemCount(rows: readonly AnswerRow[]): number {
  return new Set(
    rows.filter((r) => r.promptKind !== "typing").map((r) => r.itemId),
  ).size;
}
