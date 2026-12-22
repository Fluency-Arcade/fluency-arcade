/**
 * Unit tests for a topic row's SOLID figure (#1003, #1034), in the web's
 * table and the mobile app's alike.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { topicSolid } from "./topicSolid.ts";

/** A translator that shows the key and its values. */
const t = (key: string, values: Record<string, string | number>) =>
  `${key} ${JSON.stringify(values)}`;

describe("topicSolid", () => {
  it("counts the SOLID words out of the topic's, with the share in words", () => {
    assert.deepEqual(topicSolid(31, 44, "food and drink", t), {
      value: 'progressPage.breakdown.topicSolid {"solid":31,"words":44}',
      aria: 'progressPage.breakdown.topicSolidAria {"solid":31,"words":44,"share":70,"name":"food and drink"}',
    });
  });

  it("rounds the share to the nearest percent", () => {
    assert.match(topicSolid(1, 48, "travel", t)?.aria ?? "", /"share":2,/);
    assert.match(topicSolid(1, 200, "home", t)?.aria ?? "", /"share":1,/);
    assert.match(topicSolid(0, 81, "food", t)?.aria ?? "", /"share":0,/);
    assert.match(topicSolid(44, 44, "town", t)?.aria ?? "", /"share":100,/);
  });

  it("is null on a row that isn't a topic's", () => {
    assert.equal(topicSolid(24, null, "Word Strike", t), null);
  });
});
