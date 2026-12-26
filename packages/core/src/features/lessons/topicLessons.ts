/**
 * Word lessons (#1299): how a topic's words are cut into lessons of five,
 * the same for every player, so "FOOD AND DRINK, lesson 3" names the same
 * five words to everyone.
 */
import { WORD_LESSON } from "../../config/game.ts";
import {
  type AnswerKeys,
  answerKeys,
  shareAnswer,
} from "../../game/minigames/shared/sameAnswer.ts";
import {
  offeredTopics,
  topicWords,
} from "../../game/minigames/shared/topicWords.ts";
import type { Topic } from "../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";

/**
 * The topic's word lessons, in order: its askable words, lowest tier first
 * and then in pack order, five at a time. Two words that are the same answer
 * (`shareAnswer`) never share a lesson: the later one waits for the next. A
 * lesson left short at the end is filled with the topic's last words, so it
 * is the final five when the count isn't a multiple of five; one that can't
 * be filled is left out, and a topic with fewer than five words has none.
 */
export function topicLessons(pack: LanguagePack, topic: Topic): WordItem[][] {
  // A copy, sorted: `toSorted` isn't in Hermes. The sort keeps pack order within a tier.
  const words = [...topicWords(pack, topic)].sort((a, b) => a.tier - b.tier);
  const place = new Map(words.map((w, i) => [w, i]));
  // Each word normalised once, not for every pair: pairs held the app's topics screen for a second (#1342).
  const keys = new Map<WordItem, AnswerKeys>(
    words.map((w) => [w, answerKeys(pack, w)]),
  );
  const same = (a: WordItem, b: WordItem) => {
    const [x, y] = [keys.get(a), keys.get(b)];

    return x != null && y != null && shareAnswer(x, y);
  };
  const fits = (lesson: readonly WordItem[], word: WordItem) =>
    lesson.length < WORD_LESSON.words &&
    !lesson.some((w) => w === word || same(w, word));
  const lessons: WordItem[][] = [];
  let waiting = words;

  while (waiting.length > 0) {
    const lesson: WordItem[] = [];
    const later: WordItem[] = [];

    for (const word of waiting) {
      (fits(lesson, word) ? lesson : later).push(word);
    }

    // Short: the topic's last words join it, nearest the end first.
    for (let i = words.length - 1; i >= 0; i -= 1) {
      const word = words[i];

      if (fits(lesson, word)) {
        lesson.push(word);
      }
    }

    if (lesson.length === WORD_LESSON.words) {
      lessons.push(
        lesson.sort((a, b) => (place.get(a) ?? 0) - (place.get(b) ?? 0)),
      );
    }

    waiting = later;
  }

  return lessons;
}

/** The topics a pack offers, in their order, each with how many word lessons it has: the topics screen's tiles. */
export const topicCounts = (
  pack: LanguagePack,
): { topic: Topic; lessons: number }[] =>
  offeredTopics(pack, "words").map((topic) => ({
    topic,
    lessons: topicLessons(pack, topic).length,
  }));

/** A topic's word lessons, in order; none for a topic the pack doesn't offer. */
export const offeredLessons = (
  pack: LanguagePack,
  topic: Topic,
): WordItem[][] =>
  offeredTopics(pack, "words").includes(topic) ? topicLessons(pack, topic) : [];

/** The meanings MEET 5 WORDS shows for a word: its main one and the next two. The rest are other ways to type the same answers. */
export const lessonMeanings = (word: WordItem): string[] =>
  word.base.slice(0, WORD_LESSON.meaningsShown);

/** How many ids a problem lists before it counts the rest. */
const NAMED = 3;

/**
 * What is wrong with a pack's words for its word lessons, for
 * `pnpm check:packs`: a topic it offers that makes more lessons than a topic
 * tile's squares hold, or one with words no lesson of five can hold (too
 * many of them share an answer).
 */
export function lessonProblems(pack: LanguagePack): string[] {
  return offeredTopics(pack, "words").flatMap((topic) => {
    const lessons = topicLessons(pack, topic);
    const taught = new Set(lessons.flat());
    const untaught = topicWords(pack, topic)
      .filter((w) => !taught.has(w))
      .map((w) => w.id);
    const more = untaught.length - NAMED;

    return [
      ...(lessons.length > WORD_LESSON.tileSquares
        ? [
            `words.json: topic ${topic} makes ${String(lessons.length)} word lessons, at most ${String(WORD_LESSON.tileSquares)} fit its tile`,
          ]
        : []),
      ...(untaught.length > 0
        ? [
            `words.json: topic ${topic} has words no word lesson of five can hold: ${untaught.slice(0, NAMED).join(", ")}${more > 0 ? ` and ${String(more)} more` : ""}`,
          ]
        : []),
    ];
  });
}
