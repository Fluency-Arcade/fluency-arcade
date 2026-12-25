/**
 * Unit tests for the rows a pack offers beyond the fixed ones (#1032,
 * #1054), which the web's table and the mobile app's both read.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { offeredGrammar } from "../../game/minigames/shared/grammarGaps.ts";
import { offeredTopics } from "../../game/minigames/shared/topicWords.ts";
import { loadPack } from "../../packs/index.ts";
import { offeredIds, offeredRows } from "./offeredRows.ts";

describe("offeredRows", () => {
  it("offers the pack's topics with words and its offered grammar points", async () => {
    const pack = await loadPack("ko-en");

    assert.deepEqual(offeredRows(pack), {
      topics: offeredTopics(pack, "words"),
      grammar: offeredGrammar(pack),
      groups: ["particles", "verb-forms", "counters", "patterns"],
    });
  });

  it("names the grammar points by id for the core's rows", async () => {
    const offered = offeredRows(await loadPack("ko-en"));

    assert.deepEqual(offeredIds(offered), {
      topics: offered.topics,
      grammar: offered.grammar.map((g) => g.id),
      groups: offered.groups,
    });
  });
});
