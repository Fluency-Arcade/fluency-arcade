/**
 * Unit tests for the rules behind Stik's hub tips: which word the player has
 * got down, which ARCADE minigame they haven't tried, which direction is weaker and
 * which word is slow.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  gotDown,
  slowWord,
  triedGames,
  untried,
  weakerDirection,
} from "./hubRules.ts";

const NOW = new Date("2026-12-03T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 86_400_000);

describe("gotDown", () => {
  const row = {
    itemId: "먹다.to-eat",
    streak: 3,
    misses: 2,
    thirdRightAt: daysAgo(1),
  };

  it("names a once-missed word now right 3 times in a row this week", () => {
    assert.deepEqual(gotDown([row], NOW), { itemId: "먹다.to-eat", count: 1 });
  });

  it("needs 3 right in a row, an earlier miss and the third right this week", () => {
    for (const r of [
      { ...row, streak: 2 },
      { ...row, misses: 0 },
      { ...row, thirdRightAt: daysAgo(8) },
      { ...row, thirdRightAt: null },
    ]) {
      assert.equal(gotDown([r], NOW), null);
    }
  });

  it("names the latest one and counts each word once", () => {
    assert.deepEqual(
      gotDown(
        [
          row,
          { ...row, itemId: "가다.to-go", thirdRightAt: daysAgo(0.5) },
          // The same word got down in another prompt kind.
          { ...row, thirdRightAt: daysAgo(2) },
          {
            ...row,
            itemId: "오다.to-come",
            streak: 5,
            thirdRightAt: daysAgo(6),
          },
        ],
        NOW,
      ),
      { itemId: "가다.to-go", count: 3 },
    );
  });

  it("has nothing to say with no rows", () => {
    assert.equal(gotDown([], NOW), null);
  });
});

describe("untried", () => {
  const dealable = ["typing-race", "listening", "numbers"];

  it("names the first ARCADE minigame never played in this pack", () => {
    assert.equal(
      untried(dealable, new Set(["word-strike", "typing-race"])),
      "listening",
    );
  });

  it("has nothing to say once every one the pack deals was played", () => {
    assert.equal(untried(dealable, new Set(dealable)), null);
  });
});

describe("triedGames", () => {
  const dealable = ["typing-race", "listening", "numbers"];
  const rows = (...ids: string[]) => ids.map((minigameId) => ({ minigameId }));

  it("counts a Ticket office best as tried, though Ticket office keeps no duel rows", () => {
    assert.deepEqual(
      triedGames(dealable, rows("typing-race", "listening"), rows("numbers")),
      { played: true, untried: null },
    );
  });

  it("counts an account with only a Ticket office best as having played, so no welcome tip", () => {
    assert.deepEqual(triedGames(dealable, [], rows("numbers")), {
      played: true,
      untried: "typing-race",
    });
  });

  it("names the first game with neither a duel nor a best", () => {
    assert.deepEqual(
      triedGames(dealable, rows("typing-race"), rows("typing-race")),
      { played: true, untried: "listening" },
    );
  });

  it("has not played with no duels and no bests in the pack", () => {
    assert.deepEqual(triedGames(dealable, [], []), {
      played: false,
      untried: "typing-race",
    });
  });
});

describe("weakerDirection", () => {
  const tally = (rounds: number, right: number) => ({ rounds, right });

  it("names meaning → word when recalling is 15 points weaker than reading", () => {
    assert.equal(
      weakerDirection({ toBase: tally(20, 18), toTarget: tally(20, 15) }),
      "toTarget",
    );
  });

  it("names word → meaning when reading is the weaker one", () => {
    assert.equal(
      weakerDirection({ toBase: tally(40, 20), toTarget: tally(25, 20) }),
      "toBase",
    );
  });

  it("needs a gap of at least 15 points", () => {
    assert.equal(
      weakerDirection({ toBase: tally(100, 90), toTarget: tally(100, 76) }),
      null,
    );
  });

  it("needs at least 20 rounds of each direction", () => {
    assert.equal(
      weakerDirection({ toBase: tally(19, 19), toTarget: tally(50, 10) }),
      null,
    );
  });
});

describe("slowWord", () => {
  const row = {
    itemId: "기다리다.to-wait",
    rights: 3,
    medianMs: 6000,
    lastAt: daysAgo(1),
  };

  it("names a word right 3 times with a median of 4 seconds or more", () => {
    assert.deepEqual(slowWord([{ ...row, medianMs: 4000 }]), {
      itemId: "기다리다.to-wait",
      medianMs: 4000,
    });
  });

  it("needs 3 right answers and a median of at least 4 seconds", () => {
    assert.equal(slowWord([{ ...row, rights: 2 }]), null);
    assert.equal(slowWord([{ ...row, medianMs: 3999 }]), null);
  });

  it("names the slowest, a tie going to the latest", () => {
    assert.deepEqual(
      slowWord([
        { ...row, itemId: "a", medianMs: 5000 },
        { ...row, itemId: "b", medianMs: 7000, lastAt: daysAgo(3) },
        { ...row, itemId: "c", medianMs: 7000, lastAt: daysAgo(2) },
        { ...row, itemId: "d", medianMs: 9000, rights: 2 },
      ]),
      { itemId: "c", medianMs: 7000 },
    );
  });
});
