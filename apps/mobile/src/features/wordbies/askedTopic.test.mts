/**
 * Unit tests for reading Wordbies' `topic` route param (#1056), which
 * FOCUS TODAY's WEAKEST TOPIC opens it with.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { offeredTopics } from "@fluency-arcade/core/game/minigames/shared/topicWords";
import { loadPack } from "@fluency-arcade/core/packs/index";

import { askedTopic } from "./askedTopic.ts";

const pack = await loadPack("ko-en");
const offered = offeredTopics(pack, "words")[0];

describe("askedTopic", () => {
  it("reads a topic the pack offers for words", () => {
    assert.ok(offered);
    assert.equal(askedTopic(pack, offered), offered);
  });

  it("reads the first of a repeated param", () => {
    assert.equal(askedTopic(pack, [offered, "dragons"]), offered);
  });

  it("ignores an unknown topic", () => {
    assert.equal(askedTopic(pack, "dragons"), undefined);
  });

  it("ignores ALL", () => {
    assert.equal(askedTopic(pack, "all"), undefined);
  });

  it("reads nothing with no param", () => {
    assert.equal(askedTopic(pack, undefined), undefined);
  });
});
