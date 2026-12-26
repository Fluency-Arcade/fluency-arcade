/**
 * Unit tests for how a topic is cut into word lessons (#1299), on made-up
 * words under the Spanish pack's matching, and on every pack's own.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TOPIC_MIN_WORDS, WORD_LESSON } from "../../config/game.ts";
import { sameAnswer } from "../../game/minigames/shared/sameAnswer.ts";
import {
  offeredTopics,
  topicWords,
} from "../../game/minigames/shared/topicWords.ts";
import { listPacks, loadPack } from "../../packs/index.ts";
import { type Topic, TOPICS } from "../../packs/topics.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import {
  lessonMeanings,
  lessonProblems,
  offeredLessons,
  topicCounts,
  topicLessons,
} from "./topicLessons.ts";

const es = await loadPack("es-en");

const word = (
  id: string,
  {
    tier = 1,
    base = [`meaning of ${id}`],
    topics = ["food"],
  }: { tier?: 1 | 2 | 3; base?: string[]; topics?: Topic[] } = {},
): WordItem => ({
  kind: "word",
  wordType: "noun",
  id,
  target: `palabra ${id}`,
  base,
  tier,
  topics,
});

const packOf = (words: WordItem[]): LanguagePack => ({ ...es, words });

/** The lessons of FOOD AND DRINK in a pack of these words, by id. */
const lessonIds = (words: WordItem[], topic: Topic = "food") =>
  topicLessons(packOf(words), topic).map((lesson) => lesson.map((w) => w.id));

const letters = (text: string) => text.split("").map((id) => word(id));

describe("a topic's lessons", () => {
  it("are its words five at a time, in pack order", () => {
    assert.deepEqual(lessonIds(letters("abcdefghij")), [
      ["a", "b", "c", "d", "e"],
      ["f", "g", "h", "i", "j"],
    ]);
  });

  it("take the lowest tier first, then pack order", () => {
    const words = [
      word("a", { tier: 3 }),
      word("b", { tier: 1 }),
      word("c", { tier: 2 }),
      word("d", { tier: 1 }),
      word("e", { tier: 3 }),
      word("f", { tier: 2 }),
      word("g", { tier: 1 }),
      word("h", { tier: 2 }),
      word("i", { tier: 1 }),
      word("j", { tier: 1 }),
    ];

    assert.deepEqual(lessonIds(words), [
      ["b", "d", "g", "i", "j"],
      ["c", "f", "h", "a", "e"],
    ]);
  });

  it("end on the topic's final five words when its count isn't a multiple of five", () => {
    assert.deepEqual(lessonIds(letters("abcdefghijk")), [
      ["a", "b", "c", "d", "e"],
      ["f", "g", "h", "i", "j"],
      ["g", "h", "i", "j", "k"],
    ]);
    assert.deepEqual(lessonIds(letters("abcdef")), [
      ["a", "b", "c", "d", "e"],
      ["b", "c", "d", "e", "f"],
    ]);
  });

  it("are none for a topic with fewer than five words, and one for five", () => {
    assert.deepEqual(lessonIds([]), []);
    assert.deepEqual(lessonIds(letters("abcd")), []);
    assert.deepEqual(lessonIds(letters("abcde")), [["a", "b", "c", "d", "e"]]);
  });

  it("leave out words of other topics and retired words", () => {
    const words = [
      ...letters("abc"),
      word("x", { topics: ["home"] }),
      { ...word("y"), retired: true as const },
      ...letters("de"),
    ];

    assert.deepEqual(lessonIds(words), [["a", "b", "c", "d", "e"]]);
  });

  it("hold a word of two topics in a lesson of each", () => {
    const words = [
      word("both", { topics: ["food", "home"] }),
      ...letters("abcd"),
      ...["p", "q", "r", "s"].map((id) => word(id, { topics: ["home"] })),
    ];

    assert.deepEqual(lessonIds(words, "food"), [["both", "a", "b", "c", "d"]]);
    assert.deepEqual(lessonIds(words, "home"), [["both", "p", "q", "r", "s"]]);
  });
});

describe("two words that accept each other's answer", () => {
  it("never share a lesson when their main meaning is the same: the later one waits for the next", () => {
    const words = [
      word("a", { base: ["water"] }),
      word("b", { base: ["water"] }),
      ...letters("cdefghij"),
    ];

    assert.deepEqual(lessonIds(words), [
      ["a", "c", "d", "e", "f"],
      ["b", "g", "h", "i", "j"],
    ]);
  });

  it("never share a lesson when their target form is the same", () => {
    const twin: WordItem = { ...word("b"), target: "palabra a" };

    assert.deepEqual(lessonIds([word("a"), twin, ...letters("cdefghij")]), [
      ["a", "c", "d", "e", "f"],
      ["b", "g", "h", "i", "j"],
    ]);
  });

  it("never share the last lesson either: it takes the nearest earlier word instead", () => {
    const words = [
      ...letters("abcde"),
      word("f", { base: ["water"] }),
      ...letters("gh"),
      word("i", { base: ["water"] }),
      ...letters("jk"),
    ];

    // f, g, h, j, k are lesson 2; i waits, and the last lesson is i with the final words but f.
    assert.deepEqual(lessonIds(words), [
      ["a", "b", "c", "d", "e"],
      ["f", "g", "h", "j", "k"],
      ["g", "h", "i", "j", "k"],
    ]);
  });
});

describe("the meanings a lesson shows for a word", () => {
  it("are its first three, the main one first", () => {
    assert.deepEqual(
      lessonMeanings(
        word("a", {
          base: ["old person", "elder", "senior", "old man", "old woman"],
        }),
      ),
      ["old person", "elder", "senior"],
    );
    assert.deepEqual(lessonMeanings(word("a", { base: ["water"] })), ["water"]);
  });
});

describe("lessonProblems, for check:packs", () => {
  /** A pack whose FOOD AND DRINK has `n` words, and no other topic any. */
  const foodOf = (n: number) =>
    packOf(Array.from({ length: n }, (_, i) => word(`w${String(i)}`)));
  const most = WORD_LESSON.tileSquares * WORD_LESSON.words;

  it("passes a topic with as many lessons as a topic tile's squares hold", () => {
    assert.equal(topicLessons(foodOf(most), "food").length, 24);
    assert.deepEqual(lessonProblems(foodOf(most)), []);
  });

  it("names a topic with one lesson more", () => {
    assert.deepEqual(lessonProblems(foodOf(most + 1)), [
      "words.json: topic food makes 25 word lessons, at most 24 fit its tile",
    ]);
  });

  it("names an offered topic whose words can't all be taught, as too many share an answer", () => {
    const pack = packOf([
      ...Array.from({ length: 20 }, (_, i) =>
        word(`w${String(i)}`, { base: ["water"] }),
      ),
    ]);

    assert.deepEqual(lessonProblems(pack), [
      "words.json: topic food has words no word lesson of five can hold: w0, w1, w2 and 17 more",
    ]);
  });

  it("passes a topic too small to be offered", () => {
    assert.deepEqual(lessonProblems(foodOf(4)), []);
  });
});

describe("every pack", () => {
  for (const { id } of listPacks()) {
    it(`${id}: offers all ten topics, each cut into lessons of five words that don't share an answer`, async () => {
      const pack = await loadPack(id);

      assert.deepEqual(offeredTopics(pack, "words"), [...TOPICS]);
      assert.deepEqual(lessonProblems(pack), []);

      for (const topic of TOPICS) {
        const lessons = topicLessons(pack, topic);
        const taught = new Set(lessons.flat().map((w) => w.id));

        assert.ok(lessons.length >= 1, `${topic}: no lessons`);

        for (const w of topicWords(pack, topic)) {
          assert.ok(taught.has(w.id), `${topic}: ${w.id} is in no lesson`);
        }

        lessons.forEach((lesson, n) => {
          const at = `${topic} lesson ${String(n + 1)}`;

          assert.equal(lesson.length, WORD_LESSON.words, at);

          lesson.forEach((a, i) => {
            for (const b of lesson.slice(i + 1)) {
              assert.ok(
                !sameAnswer(pack, a, b),
                `${at}: ${a.id} and ${b.id} share an answer`,
              );
            }
          });
        });
      }
    });
  }
});

describe("topicCounts and offeredLessons", () => {
  const ids = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);
  // FOOD AND DRINK at the least words a topic is offered with, HOME one short; the first word is in both.
  const pack = packOf([
    ...ids(TOPIC_MIN_WORDS).map((id, i) =>
      word(id, { topics: i === 0 ? ["food", "home"] : ["food"] }),
    ),
    ...ids(TOPIC_MIN_WORDS - 2).map((id) =>
      word(`home-${id}`, { topics: ["home"] }),
    ),
  ]);

  it("counts the lessons of each topic the pack offers, and no other's", () => {
    assert.deepEqual(topicCounts(pack), [
      { topic: "food", lessons: topicLessons(pack, "food").length },
    ]);
  });

  it("gives no lessons for a topic the pack doesn't offer", () => {
    assert.deepEqual(offeredLessons(pack, "food"), topicLessons(pack, "food"));
    assert.ok(topicLessons(pack, "home").length > 0);
    assert.deepEqual(offeredLessons(pack, "home"), []);
  });

  it("counts all ten topics in every pack", async () => {
    for (const { id } of listPacks()) {
      const counts = topicCounts(await loadPack(id));

      assert.deepEqual(
        counts.map((c) => c.topic),
        TOPICS,
        id,
      );
      assert.ok(counts.every((c) => c.lessons > 0));
    }
  });
});
