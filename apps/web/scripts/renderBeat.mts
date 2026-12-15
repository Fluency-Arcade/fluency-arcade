/**
 * Renders Dance-off's drum loop (#827) from core's note table to
 * `public/sounds/beat.wav`, the way the synth would play it (ADR 0016). The
 * game loops it with the browser's own looping at the stage's beat. Run it by
 * hand after changing `DRUM_LOOP`, and commit the file:
 *
 *   pnpm --filter @fluency-arcade/web beat
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  renderVoices,
  wavFile,
} from "@fluency-arcade/core/features/sound/renderVoices";
import {
  DRUM_LOOP,
  DRUM_LOOP_MS,
} from "@fluency-arcade/core/features/sound/soundBank";

// Half the app's rate: drums lose nothing, and the file is half the size.
const RATE = 22_050;
const DIR = join(import.meta.dirname, "../public/sounds");

mkdirSync(DIR, { recursive: true });
writeFileSync(
  join(DIR, "beat.wav"),
  wavFile(renderVoices(DRUM_LOOP, DRUM_LOOP_MS, RATE), RATE),
);
console.log(`beat.wav  ${DRUM_LOOP_MS} ms`);
