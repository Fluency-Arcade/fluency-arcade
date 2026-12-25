/**
 * Unit tests for a row's SOLID out of all its items (#1003, #1034, #604):
 * a topic's or a skill's, in the web's table and the mobile app's alike.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { solidOutOf } from "./solidOutOf.ts";

/** A translator that shows the key and its values. */
const t = (key: string, values: Record<string, string | number>) =>
  `${key} ${JSON.stringify(values)}`;

const topic = (solid: number, words: number | null) =>
  ({ by: "topic", series: { solid }, words }) as const;

describe("solidOutOf", () => {
  it("counts the SOLID words out of the topic's, with the share in words", () => {
    assert.deepEqual(solidOutOf(topic(31, 44), "food and drink", t), {
      value: 'progressPage.breakdown.topicSolid {"solid":31,"words":44}',
      aria: 'progressPage.breakdown.topicSolidAria {"solid":31,"words":44,"share":70,"name":"food and drink"}',
    });
  });

  it("reads a skill row out with the skill's own words", () => {
    assert.deepEqual(
      solidOutOf({ by: "skill", series: { solid: 3 }, words: 12 }, "nouns", t),
      {
        value: 'progressPage.breakdown.topicSolid {"solid":3,"words":12}',
        aria: 'progressPage.breakdown.skillSolidAria {"solid":3,"words":12,"share":25,"name":"nouns"}',
      },
    );
  });

  it("rounds the share to the nearest percent", () => {
    assert.match(
      solidOutOf(topic(1, 48), "travel", t)?.aria ?? "",
      /"share":2,/,
    );
    assert.match(
      solidOutOf(topic(1, 200), "home", t)?.aria ?? "",
      /"share":1,/,
    );
    assert.match(solidOutOf(topic(0, 81), "food", t)?.aria ?? "", /"share":0,/);
    assert.match(
      solidOutOf(topic(44, 44), "town", t)?.aria ?? "",
      /"share":100,/,
    );
  });

  it("is null on a row with no count of all its items", () => {
    assert.equal(solidOutOf(topic(24, null), "Word Strike", t), null);
  });
});
