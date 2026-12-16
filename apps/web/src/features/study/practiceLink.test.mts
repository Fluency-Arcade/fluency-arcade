/**
 * Unit tests for the practice way handed from the Wordbook to the game runner.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { practiceHref, startPractice, takePractice } from "./practiceLink.ts";

describe("practice way", () => {
  // The way lives in a module variable: clear what an earlier test left.
  beforeEach(() => {
    takePractice();
  });

  it("is null when no practice link was pressed", () => {
    assert.equal(takePractice(), null);
  });

  it("is taken once", () => {
    startPractice("toBase");
    assert.deepEqual(takePractice(), {
      kind: "toBase",
      itemIds: null,
      back: "/arcade",
    });
    assert.equal(takePractice(), null);
  });

  it("keeps only the last way pressed", () => {
    startPractice("toTarget");
    startPractice("gap-guard");
    assert.equal(takePractice()?.kind, "gap-guard");
  });

  it("carries the filtered items", () => {
    startPractice("gap", ["a", "b"]);
    assert.deepEqual(takePractice(), {
      kind: "gap",
      itemIds: ["a", "b"],
      back: "/arcade",
    });
  });

  it("carries where BACK goes: study mode, for a drill it started", () => {
    startPractice("matching-pairs", ["a"], "/study");
    assert.equal(takePractice()?.back, "/study");
  });
});

describe("practiceHref", () => {
  it("opens the game runner at the way's minigame", () => {
    assert.equal(practiceHref("gap"), "/play?game=gap-guard");
  });

  it("opens a minigame named by id at itself", () => {
    assert.equal(practiceHref("matching-pairs"), "/play?game=matching-pairs");
  });
});
