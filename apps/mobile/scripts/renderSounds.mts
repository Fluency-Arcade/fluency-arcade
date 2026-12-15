/**
 * Renders core's note table to the app's bundled sound files (ADR 0016), one
 * 16-bit mono WAV per sound the app bundles in `assets/sounds/`, the way the
 * web's synth plays it (`renderVoices`). Run it by hand after changing the
 * table, and commit the files:
 *
 *   pnpm --filter @fluency-arcade/mobile sounds
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  renderVoices,
  wavFile,
} from "@fluency-arcade/core/features/sound/renderVoices";
import {
  SOUND_NAMES,
  soundLength,
  SOUNDS,
} from "@fluency-arcade/core/features/sound/soundBank";

const RATE = 44_100;
const DIR = join(import.meta.dirname, "../assets/sounds");

mkdirSync(DIR, { recursive: true });

for (const name of SOUND_NAMES) {
  const samples = renderVoices(SOUNDS[name], soundLength(name), RATE);

  writeFileSync(join(DIR, `${name}.wav`), wavFile(samples, RATE));
  console.log(`${name}.wav  ${soundLength(name)} ms`);
}
