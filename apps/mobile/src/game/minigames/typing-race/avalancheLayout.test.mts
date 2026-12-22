/**
 * Unit tests for Avalanche run's scene in the app: where the wave stands
 * behind Stik, as the web's phone layout puts it.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { waveLeft } from "./avalancheLayout.ts";

describe("waveLeft", () => {
  it("puts the wave's front 76 art pixels further back at a full lead than when it reaches Stik", () => {
    assert.equal(waveLeft(1), -60);
    assert.equal(waveLeft(0), 16);
  });

  it("moves in whole art pixels", () => {
    // Half a lead is 38 pixels back; a third is 25.33, drawn at 25.
    assert.equal(waveLeft(0.5), -22);
    assert.equal(waveLeft(1 / 3), -9);
  });
});
