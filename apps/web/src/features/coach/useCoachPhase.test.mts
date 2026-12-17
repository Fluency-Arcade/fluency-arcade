import assert from "node:assert/strict";
import { test } from "node:test";

import { firstPhase } from "./useCoachPhase.ts";

// The server HTML must keep the loading dots until hydration, so a tip that is
// there on the first render waits at `hold` rather than opening early (#928).
test("a tip there on the first render holds at the dots", () => {
  assert.equal(firstPhase("tip"), "hold");
});

test("a coach with no tip yet shows the dots", () => {
  assert.equal(firstPhase(null), "dots");
});
