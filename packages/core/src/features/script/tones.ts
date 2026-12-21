import { SCRIPT_LESSON } from "../../config/game.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { ScriptTone, WordItem } from "../../packs/types.ts";

/** A syllable the tone drill plays: what the voice says, its reading, and its tone, numbered from 1. */
export interface ToneSyllable {
  say: string;
  reading: string;
  tone: number;
}

/**
 * The syllables the tone drill plays (#1045): the pack's tier-1 words of one
 * letter (one syllable), each with the tone whose mark its reading carries.
 * A reading with no tone mark (a neutral tone) is left out.
 */
export function toneSyllables(
  words: readonly WordItem[],
  tones: readonly ScriptTone[],
): ToneSyllable[] {
  return words.flatMap(({ target, reading = "", tier }) => {
    if (tier !== 1 || graphemes(target).length !== 1) {
      return [];
    }

    const tone = tones.findIndex((t) =>
      graphemes(t.marks).some((mark) => reading.includes(mark)),
    );

    return tone === -1 ? [] : [{ say: target, reading, tone: tone + 1 }];
  });
}

/**
 * The tone drill's rounds (#1045): `SCRIPT_LESSON.drillRounds` syllables, the
 * tones they carry in shuffled passes, so each is asked as often as the next
 * and none twice running (but when only one is there), each a syllable not
 * played before while any is left. The same seed deals the same rounds.
 */
export function toneDrillRounds(
  syllables: readonly ToneSyllable[],
  seed: string,
): ToneSyllable[] {
  const random = seededRandom(seed);
  const byTone = new Map<number, ToneSyllable[]>();

  for (const s of shuffle(syllables, random)) {
    byTone.set(s.tone, [...(byTone.get(s.tone) ?? []), s]);
  }

  const tones = [...byTone.keys()].sort();
  const asked: number[] = [];

  while (tones.length > 0 && asked.length < SCRIPT_LESSON.drillRounds) {
    const pass = shuffle(tones, random);

    // A pass that would open on the tone just asked starts one later.
    if (tones.length > 1 && pass[0] === asked.at(-1)) {
      pass.push(...pass.splice(0, 1));
    }

    asked.push(...pass);
  }

  const played = new Map<number, number>();

  return asked.slice(0, SCRIPT_LESSON.drillRounds).flatMap((tone) => {
    const pool = byTone.get(tone) ?? [];
    const n = played.get(tone) ?? 0;

    played.set(tone, n + 1);

    return pool.slice(n % pool.length, (n % pool.length) + 1);
  });
}
