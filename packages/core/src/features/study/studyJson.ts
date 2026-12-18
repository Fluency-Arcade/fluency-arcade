/**
 * The study routes' JSON as the mobile app reads it (#780): the shelf
 * (`GET /api/packs/[packId]/study`) and a session's dealt cards (`POST
 * /api/packs/[packId]/study/deal`), each checked, with times back as dates.
 * Null for anything else.
 */
import { type CardAnswer, RATINGS } from "../../game/fsrs/cardOf.ts";
import type { StudyCard } from "./flashcards.ts";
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

export function studyShelfFromJson(v: unknown): StudyShelf | null {
  if (
    !isRecord(v) ||
    !isRecord(v.due) ||
    !isRecord(v.newWords) ||
    !isCount(v.answerMs)
  ) {
    return null;
  }

  const { toTarget, toBase } = v.due;
  const { easy, normal, hard } = v.newWords;

  return isDueDeck(toTarget) &&
    isDueDeck(toBase) &&
    isCount(easy) &&
    isCount(normal) &&
    isCount(hard)
    ? {
        due: { toTarget, toBase },
        answerMs: v.answerMs,
        newWords: { easy, normal, hard },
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
