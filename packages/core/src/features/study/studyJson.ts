/**
 * The study routes' JSON as the mobile app reads it (#780): the shelf
 * (`GET /api/packs/[packId]/study`) and a session's dealt cards (`POST
 * /api/packs/[packId]/study/deal`), each checked, with times back as dates.
 * Null for anything else.
 */
import { type CardAnswer, RATINGS } from "../../game/fsrs/cardOf.ts";
import type { StudyCard } from "./flashcards.ts";
import {
  type DeckWords,
  SENTENCE_DRILLS,
  type SentenceCounts,
} from "./studyExercises.ts";
import type { DueDeck, StudyShelf } from "./studyShelf.ts";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

const isDueDeck = (v: unknown): v is DueDeck =>
  isRecord(v) &&
  Array.isArray(v.due) &&
  v.due.every((id) => typeof id === "string") &&
  isCount(v.tomorrow) &&
  isCount(v.cards);

/** A deck's sentence-drill counts: only drills it knows, each a count. */
function sentenceCountsFromJson(v: unknown): SentenceCounts | null {
  if (!isRecord(v)) {
    return null;
  }

  const counts: SentenceCounts = {};

  for (const [key, n] of Object.entries(v)) {
    const drill = SENTENCE_DRILLS.find((d) => d === key);

    if (!drill || !isCount(n)) {
      return null;
    }

    counts[drill] = n;
  }

  return counts;
}

/** A deck's word count and sentence-drill counts (TROUBLE WORDS, LEARNING, JUST MET, SOLID). */
function deckWordsFromJson(v: unknown): DeckWords | null {
  if (!isRecord(v) || !isCount(v.words)) {
    return null;
  }

  const sentences = sentenceCountsFromJson(v.sentences);

  return sentences ? { words: v.words, sentences } : null;
}

export function studyShelfFromJson(v: unknown): StudyShelf | null {
  if (
    !isRecord(v) ||
    !isRecord(v.due) ||
    !isRecord(v.newWords) ||
    !isRecord(v.dueSentences) ||
    !isRecord(v.newSentences) ||
    !isCount(v.answerMs)
  ) {
    return null;
  }

  const { toTarget, toBase } = v.due;
  const { easy, normal, hard } = v.newWords;
  const dueSentences = {
    toTarget: sentenceCountsFromJson(v.dueSentences.toTarget),
    toBase: sentenceCountsFromJson(v.dueSentences.toBase),
  };
  const newSentences = {
    easy: sentenceCountsFromJson(v.newSentences.easy),
    normal: sentenceCountsFromJson(v.newSentences.normal),
    hard: sentenceCountsFromJson(v.newSentences.hard),
  };
  const trouble = deckWordsFromJson(v.trouble);
  const learning = deckWordsFromJson(v.learning);
  const justMet = deckWordsFromJson(v.justMet);
  const solid = deckWordsFromJson(v.solid);

  return isDueDeck(toTarget) &&
    isDueDeck(toBase) &&
    isCount(v.items) &&
    isCount(easy) &&
    isCount(normal) &&
    isCount(hard) &&
    dueSentences.toTarget &&
    dueSentences.toBase &&
    newSentences.easy &&
    newSentences.normal &&
    newSentences.hard &&
    trouble &&
    learning &&
    justMet &&
    solid
    ? {
        due: { toTarget, toBase },
        items: v.items,
        dueSentences: {
          toTarget: dueSentences.toTarget,
          toBase: dueSentences.toBase,
        },
        answerMs: v.answerMs,
        newWords: { easy, normal, hard },
        newSentences: {
          easy: newSentences.easy,
          normal: newSentences.normal,
          hard: newSentences.hard,
        },
        trouble,
        learning,
        justMet,
        solid,
      }
    : null;
}

/** One answer of a card's, its time back as a date; a game's round has no rating (null). */
function answerFromJson(v: unknown): CardAnswer | null {
  if (
    !isRecord(v) ||
    typeof v.at !== "string" ||
    typeof v.right !== "boolean"
  ) {
    return null;
  }

  const at = new Date(v.at);
  const rating = v.rating == null ? null : RATINGS.find((r) => r === v.rating);

  return Number.isNaN(at.getTime()) || rating === undefined
    ? null
    : { at, right: v.right, rating };
}

function cardFromJson(v: unknown): StudyCard | null {
  if (
    !isRecord(v) ||
    typeof v.itemId !== "string" ||
    !Array.isArray(v.answers) ||
    (v.note !== null && typeof v.note !== "string")
  ) {
    return null;
  }

  const answers = v.answers.map(answerFromJson);

  return answers.every((a) => a !== null)
    ? { itemId: v.itemId, answers, note: v.note }
    : null;
}

export function studyCardsFromJson(v: unknown): StudyCard[] | null {
  if (!Array.isArray(v)) {
    return null;
  }

  const cards = v.map(cardFromJson);

  return cards.every((c) => c !== null) ? cards : null;
}
