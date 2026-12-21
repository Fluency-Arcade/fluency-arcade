/**
 * Unit tests for the app's choices around TOPICS YOU KNOW? (#1039): when
 * the result's START PLAYING opens it, and when its end sends a save.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPack } from "@fluency-arcade/core/packs/index";

import { knownWordsSave, opensTopics } from "./topicFlow.ts";

const pack = await loadPack("ko-en");

describe("opensTopics", () => {
  it("opens TOPICS YOU KNOW? on a pack that offers topics", () => {
    assert.equal(opensTopics(pack), true);
  });

  it("leaves at once on a pack with no tagged words", () => {
    const untagged = {
      ...pack,
      words: pack.words.map((w) => ({ ...w, topics: undefined })),
    };

    assert.equal(opensTopics(untagged), false);
  });
});

describe("knownWordsSave", () => {
  it("sends nothing when no word was saved (SKIP, no band passed, 2 misses)", () => {
    assert.equal(knownWordsSave("id", "ko-en", []), null);
  });

  it("sends the saved words as one flashcards game with no coach read or best", () => {
    const save = knownWordsSave("id", "ko-en", ["a", "b"]);

    assert.ok(save);
    assert.equal(save.score, 2);
    assert.deepEqual(save.readFirst, []);
    assert.equal(save.offerBest, false);
    assert.equal(save.record.id, "id");
    assert.equal(save.record.packId, "ko-en");
    assert.equal(save.record.minigameId, "flashcards");
    assert.deepEqual(
      save.record.rounds.map((r) => [r.itemId, r.rating]),
      [
        ["a", "easy"],
        ["b", "easy"],
      ],
    );
  });
});
