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
import {
  BUBBLE,
  bubbleLeft,
  bubbleMaxWidth,
  bubbleScale,
  fitScale,
  FLOOR,
  openFloor,
  pt,
} from "./sceneLayout.ts";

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

describe("fitScale", () => {
  it("keeps the ticket's boxes full size when they fit", () => {
    assert.equal(fitScale(300, 230), 1);
    assert.equal(fitScale(230, 230), 1);
  });

  it("shrinks them to the room a narrow phone's ticket has", () => {
    assert.equal(fitScale(115, 230), 0.5);
  });

  it("keeps them full size until both widths are measured", () => {
    assert.equal(fitScale(0, 230), 1);
    assert.equal(fitScale(115, 0), 1);
  });
});

describe("bubbleLeft", () => {
  it("puts the bubble by the traveller's head when it fits", () => {
    assert.equal(bubbleLeft(400, 120), pt(BUBBLE.left));
  });

  it("moves it left on a narrow phone, so it ends 4 art pixels from the right edge", () => {
    assert.equal(bubbleLeft(240, 120), 240 - pt(4) - 120);
  });

  it("never past the scene's left edge, and by the head until measured", () => {
    assert.equal(bubbleLeft(240, 300), 0);
    assert.equal(bubbleLeft(0, 120), pt(BUBBLE.left));
    assert.equal(bubbleLeft(240, 0), pt(BUBBLE.left));
  });
});

describe("bubbleMaxWidth", () => {
  it("lets written words reach the scene's right edge, less 4 art pixels", () => {
    assert.equal(bubbleMaxWidth(500, true), 500 - pt(BUBBLE.left + 4));
  });

  it("keeps a written bubble at least as wide as a heard one, within the scene", () => {
    assert.equal(bubbleMaxWidth(240, true), pt(BUBBLE.maxWidth));
    assert.equal(bubbleMaxWidth(200, true), 200 - pt(8));
  });

  it("keeps a heard bubble to the board's width, and any bubble until measured", () => {
    assert.equal(bubbleMaxWidth(500, false), pt(BUBBLE.maxWidth));
    assert.equal(bubbleMaxWidth(0, true), pt(BUBBLE.maxWidth));
  });
});
