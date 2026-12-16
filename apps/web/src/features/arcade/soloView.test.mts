/**
 * Unit tests for the game runner's view (`/arcade/<slug>`): the game's run,
 * and a practice duel when a practice link opened it.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { soloView } from "./soloView.ts";

const practice = {
  direction: "toTarget",
  itemIds: ["a", "b"],
  back: "/arcade",
} as const;

describe("soloView", () => {
  it("starts a practice duel as a fresh run", () => {
    assert.deepEqual(soloView({ run: 1 }, { type: "practice", practice }), {
      run: 2,
      practice,
    });
  });

  it("stays on the game when there is nothing left to practise", () => {
    const view = { run: 1 };

    assert.equal(
      soloView(view, {
        type: "practice",
        practice: { ...practice, itemIds: [] },
      }),
      view,
    );
  });

  it("shows a fresh ready screen when the kept page is opened again by a link", () => {
    assert.deepEqual(soloView({ run: 4 }, { type: "newVisit" }), { run: 5 });
  });

  it("never shows a practice duel from an earlier visit", () => {
    assert.deepEqual(soloView({ run: 2, practice }, { type: "newVisit" }), {
      run: 3,
    });
  });
});
