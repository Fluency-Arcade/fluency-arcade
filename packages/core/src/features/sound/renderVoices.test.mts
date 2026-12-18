/**
 * Unit tests for rendering the note table to samples and a WAV file (ADR
 * 0016), and for Dance-off's drum loop in that table (#827).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DANCE_OFF } from "../../config/game.ts";
import { DRUM_LOOP, DRUM_LOOP_MS } from "./drumLoop.ts";
import { renderVoices, wavFile } from "./renderVoices.ts";
import type { Voice } from "./soundBank.ts";

const RATE = 1_000;

describe("renderVoices", () => {
  it("is silent before and after a voice, and sounds while it plays", () => {
    const voice: Voice = {
      wave: "square",
      freq: 100,
      start: 10,
      length: 100,
      level: 0.5,
    };
    const samples = renderVoices([voice], 140, RATE);

    assert.equal(samples.length, 140);
    assert.equal(samples[5], 0);
    assert.equal(samples[130], 0);
    assert.equal(Math.abs(samples[30]), 0.5);
  });
});

describe("wavFile", () => {
  it("writes a 16-bit mono WAV of the samples at the master level", () => {
    const file = wavFile(new Float32Array([0, 1, -1]), RATE);
    const view = new DataView(file.buffer);

    assert.equal(file.length, 44 + 3 * 2);
    assert.equal(String.fromCharCode(...file.slice(0, 4)), "RIFF");
    assert.equal(view.getUint32(24, true), RATE);
    assert.equal(view.getInt16(44, true), 0);
    assert.equal(view.getInt16(46, true), Math.round(0.2 * 32_767));
    assert.equal(view.getInt16(48, true), -Math.round(0.2 * 32_767));
  });
});

describe("DRUM_LOOP", () => {
  it("is one bar of four beats at the loop's own tempo", () => {
    assert.equal(DRUM_LOOP_MS, (4 * 60_000) / DANCE_OFF.loopBpm);
  });

  it("ends every voice inside the bar, so the loop never clips", () => {
    for (const v of DRUM_LOOP) {
      assert.ok(v.start + v.length <= DRUM_LOOP_MS);
      assert.ok(v.level > 0 && v.level <= 0.6);
    }
  });

  it("hits on every beat", () => {
    const beatMs = DRUM_LOOP_MS / 4;

    for (let beat = 0; beat < 4; beat++) {
      assert.ok(DRUM_LOOP.some((v) => v.start === beat * beatMs));
    }
  });
});
