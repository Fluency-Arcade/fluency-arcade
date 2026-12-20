/**
 * Unit tests for what a pick in the TOPIC menu writes (#1005): the topic
 * (shared by WORDS and SENTENCES) and, under SENTENCES, the grammar point,
 * each only by its own choices.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { topicPick } from "./topicPick.ts";

describe("topicPick", () => {
  const topics = ["food", "travel"] as const;

  it("writes a picked topic, and sets the grammar point back to ALL", () => {
    assert.deepEqual(topicPick("food", topics, false), {
      topic: "food",
      grammar: "all",
    });
    assert.deepEqual(topicPick("travel", topics, true), {
      topic: "travel",
      grammar: "all",
    });
  });

  it("writes only a picked grammar point, keeping the topic", () => {
    assert.deepEqual(topicPick("grammar.ser", topics, false), {
      grammar: "grammar.ser",
    });
  });

  it("leaves a grammar point for ALL without touching the topic", () => {
    assert.deepEqual(topicPick("all", topics, true), { grammar: "all" });
    assert.deepEqual(topicPick("all", [], true), { grammar: "all" });
  });

  it("writes ALL to the topic when no grammar point is shown", () => {
    assert.deepEqual(topicPick("all", topics, false), { topic: "all" });
  });
});
