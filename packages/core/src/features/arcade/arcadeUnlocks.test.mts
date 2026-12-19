/**
 * Unit tests for which ARCADE games are locked (#793): Wordbies always
 * open, each other game opened by its story scene in the pack or by a
 * best the account already has in it, and every other game locked for a
 * guest.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { arcadeLocks, isLocked } from "./arcadeUnlocks.ts";

describe("arcadeLocks", () => {
  it("locks every game but Wordbies, each by its scene, before any scene is cleared", () => {
    assert.deepEqual(arcadeLocks({}, {}), {
      listening: "cafe",
      numbers: "train",
      "typing-race": "market",
    });
  });

  it("opens Dance-off once the café scene is cleared", () => {
    assert.deepEqual(arcadeLocks({ cafe: "easy" }, {}), {
      numbers: "train",
      "typing-race": "market",
    });
  });

  it("opens Ticket office once the train scene is cleared", () => {
    assert.deepEqual(arcadeLocks({ cafe: "easy", train: "hard" }, {}), {
      "typing-race": "market",
    });
  });

  it("opens Avalanche run once the market scene is cleared, at any difficulty", () => {
    assert.deepEqual(arcadeLocks({ market: "medium" }, {}), {
      listening: "cafe",
      numbers: "train",
    });
  });

  it("opens every game once the three scenes are cleared", () => {
    assert.deepEqual(
      arcadeLocks({ cafe: "easy", train: "easy", market: "easy" }, {}),
      {},
    );
  });

  it("ignores the scenes that open no game", () => {
    assert.deepEqual(
      arcadeLocks({ "bus-stop": "easy", restaurant: "hard" }, {}),
      arcadeLocks({}, {}),
    );
  });

  it("keeps a game open that the account already has a best in, a best of 0 too", () => {
    assert.deepEqual(arcadeLocks({}, { "typing-race": 41, numbers: 0 }), {
      listening: "cafe",
    });
  });

  it("doesn't open a game for a best in another game", () => {
    assert.deepEqual(
      arcadeLocks({}, { "word-strike": 12, wordbies: 9 }),
      arcadeLocks({}, {}),
    );
  });

  it("locks every game but Wordbies for a guest, who keeps no scenes or bests", () => {
    assert.deepEqual(arcadeLocks(null, null), arcadeLocks({}, {}));
  });
});

describe("isLocked", () => {
  it("is true only for a game the locks hold", () => {
    const locks = arcadeLocks({ cafe: "easy" }, {});

    assert.equal(isLocked(locks, "numbers"), true);
    assert.equal(isLocked(locks, "listening"), false);
    assert.equal(isLocked(locks, "wordbies"), false);
  });

  it("never locks a practice game", () => {
    assert.equal(isLocked(arcadeLocks(null, null), "word-strike"), false);
    assert.equal(isLocked(arcadeLocks(null, null), "gap-guard"), false);
  });
});
