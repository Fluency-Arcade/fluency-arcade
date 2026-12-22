/**
 * Unit tests for a dialog's close that waits for its save.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { unlessBusy } from "./unlessBusy.ts";

describe("unlessBusy", () => {
  it("does nothing while a request is in flight", () => {
    let closed = 0;

    unlessBusy(true, () => closed++)();

    assert.equal(closed, 0);
  });

  it("runs the action once nothing is in flight", () => {
    let closed = 0;

    unlessBusy(false, () => closed++)();

    assert.equal(closed, 1);
  });
});
