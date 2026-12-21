/**
 * Unit tests for the bundled sound files: every sound in core's note table
 * has its WAV file, rendered to the sound's length, and Dance-off's drum loop
 * (the web's `beat.wav`, #1118), and there are no others. After changing the
 * table, run `pnpm --filter @fluency-arcade/mobile sounds`; after changing
 * the loop, copy the web's file again.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { DRUM_LOOP_MS } from "@fluency-arcade/core/features/sound/drumLoop";
import {
  SOUND_NAMES,
  soundLength,
} from "@fluency-arcade/core/features/sound/soundBank";

const DIR = join(import.meta.dirname, "../../../assets/sounds");

/** A 16-bit mono PCM WAV file's length in ms, from its header. */
function wavLengthMs(file: Buffer): number {
  assert.equal(file.toString("ascii", 0, 4), "RIFF");
  assert.equal(file.toString("ascii", 8, 12), "WAVE");
  assert.equal(file.readUInt16LE(22), 1, "mono");
  assert.equal(file.readUInt16LE(34), 16, "16-bit");
  assert.equal(file.toString("ascii", 36, 40), "data");

  return (file.readUInt32LE(40) / 2 / file.readUInt32LE(24)) * 1000;
}

describe("sound files", () => {
  it("has one WAV file for each sound in the table and the drum loop, and no others", () => {
    assert.deepEqual(
      readdirSync(DIR).toSorted(),
      [...SOUND_NAMES, "beat"].map((name) => `${name}.wav`).toSorted(),
    );
  });

  it("beat.wav lasts one bar of the drum loop", () => {
    const ms = wavLengthMs(readFileSync(join(DIR, "beat.wav")));

    assert.ok(Math.abs(ms - DRUM_LOOP_MS) < 1, `beat: ${ms} ms`);
  });

  for (const name of SOUND_NAMES) {
    it(`${name}.wav lasts as long as the sound`, () => {
      const ms = wavLengthMs(readFileSync(join(DIR, `${name}.wav`)));

      assert.ok(Math.abs(ms - soundLength(name)) < 1, `${name}: ${ms} ms`);
    });
  }
});
