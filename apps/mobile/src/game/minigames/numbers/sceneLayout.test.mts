/**
 * Unit tests for how Ticket office's platform fits a short scene (the
 * number pad up): the ground line drops and the speech bubble is drawn
 * smaller, so the traveller and REPLAY stay in view.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ART } from "../../../lib/pixelSteps.ts";
import { bubbleScale, FLOOR, openFloor } from "./sceneLayout.ts";

describe("openFloor", () => {
  it("stands the queue where the board does in a tall scene", () => {
    assert.equal(openFloor(500 * ART), FLOOR.open);
  });

  it("drops the ground line in a short scene, down to the closed kiosk's", () => {
    assert.equal(openFloor(130 * ART), 30);
    assert.equal(openFloor(90 * ART), FLOOR.closed);
  });
});

describe("bubbleScale", () => {
  it("draws the bubble full size when it fits over the traveller", () => {
    assert.equal(bubbleScale(400 * ART, 56, 100), 1);
  });

  it("draws it smaller to fit, but never under half size", () => {
    // 100 art rows, the ground 4 up, the bubble 43 over it: 53 rows (106 points) left.
    assert.equal(bubbleScale(100 * ART, 4, 212), 0.5);
    assert.equal(bubbleScale(100 * ART, 4, 400), 0.5);
    assert.equal(bubbleScale(100 * ART, 4, 159), 106 / 159);
  });

  it("draws a bubble that exactly fills the room full size", () => {
    // The same 53 rows: a bubble 106 points tall touches the scene's top, inside its border.
    assert.equal(bubbleScale(100 * ART, 4, 106), 1);
    assert.equal(bubbleScale(100 * ART, 4, 107), 106 / 107);
  });

  it("draws it full size before it is measured", () => {
    assert.equal(bubbleScale(100 * ART, 4, 0), 1);
  });
});
