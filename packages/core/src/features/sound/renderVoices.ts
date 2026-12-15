/**
 * Renders voices from the note table to samples and a WAV file, the way the
 * web's synth plays them (ADR 0016): each voice's oscillator or noise burst
 * through its envelope, summed, at the master level. The mobile app's sound
 * files and the web's Dance-off drum loop are rendered with it, by scripts
 * run by hand when the table changes.
 */
import { ENVELOPE, fillNoise, type Voice } from "./soundBank.ts";

/** The voice's gain at `t` seconds: a linear rise, a hold, then an exponential fall to near silence at its end. */
function envelope(voice: Voice, t: number): number {
  const start = voice.start / 1000;
  const end = start + voice.length / 1000;
  const peak = start + ENVELOPE.attackS;
  const fall = Math.max(peak, end - ENVELOPE.releaseS);

  if (t < start || t >= end) {
    return 0;
  }

  if (t < peak) {
    return (voice.level * (t - start)) / ENVELOPE.attackS;
  }

  if (t < fall) {
    return voice.level;
  }

  return (
    voice.level * (ENVELOPE.silent / voice.level) ** ((t - fall) / (end - fall))
  );
}

/** Adds one voice into the samples. */
function addVoice(
  out: Float32Array,
  voice: Voice,
  noise: Float32Array,
  rate: number,
) {
  const from = Math.round((voice.start / 1000) * rate);
  const length = Math.round((voice.length / 1000) * rate);
  let phase = 0;

  for (let i = 0; i < length && from + i < out.length; i++) {
    const gain = envelope(voice, (from + i) / rate);
    let wave: number;

    if (voice.wave === "noise") {
      wave = noise[i] ?? 0;
    } else {
      const freq =
        voice.freq +
        ((voice.slideTo ?? voice.freq) - voice.freq) * (i / length);

      phase = (phase + freq / rate) % 1;
      wave =
        voice.wave === "square"
          ? phase < 0.5
            ? 1
            : -1
          : 1 - 4 * Math.abs(phase - 0.5);
    }

    out[from + i] = (out[from + i] ?? 0) + gain * wave;
  }
}

/** The voices summed into `lengthMs` of samples at `rate` per second, before the master level. */
export function renderVoices(
  voices: readonly Voice[],
  lengthMs: number,
  rate: number,
): Float32Array {
  const samples = new Float32Array(Math.round((lengthMs / 1000) * rate));
  const noise = new Float32Array(Math.round(ENVELOPE.noiseS * rate));

  fillNoise(noise);

  for (const voice of voices) {
    addVoice(samples, voice, noise, rate);
  }

  return samples;
}

/** The samples as a 16-bit mono PCM WAV file, at the master level. */
export function wavFile(samples: Float32Array, rate: number): Uint8Array {
  const file = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(file.buffer);
  const ascii = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      view.setUint8(at + i, text.charCodeAt(i));
    }
  };

  ascii(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  ascii(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((x, i) => {
    const clipped = Math.max(-1, Math.min(1, x * ENVELOPE.masterLevel));

    view.setInt16(44 + i * 2, Math.round(clipped * 32_767), true);
  });

  return file;
}
