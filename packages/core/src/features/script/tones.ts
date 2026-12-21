import { SCRIPT_LESSON } from "../../config/game.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { seededRandom, shuffle } from "../../lib/random.ts";
import type { ScriptTones, WordItem } from "../../packs/types.ts";

/** A syllable the tone drill plays: what the voice says, its reading, and its tone, numbered from 1. */
export interface ToneSyllable {
  say: string;
  reading: string;
  tone: number;
}

/** The tone a reading carries, numbered from 1, by the marks that write it; null for none (a neutral tone). */
function toneOf(reading: string, tones: ScriptTones["tones"]): number | null {
  const tone = tones.findIndex((t) =>
    graphemes(t.marks).some((mark) => reading.includes(mark)),
  );

  return tone === -1 ? null : tone + 1;
}

/** Whether a word is a tier-1 word of one letter, still asked: one syllable a player meets first. */
const oneLetter = (w: WordItem) =>
  w.tier === 1 && graphemes(w.target).length === 1 && w.retired !== true;

/**
 * The syllables the tone drill plays (#1045): the pack's tier-1 words of one
 * letter that its `drill` lists (read one way only by a voice given the
 * letter alone), each with the tone its reading's mark writes.
 */
export function toneSyllables(
  words: readonly WordItem[],
  { tones, drill }: ScriptTones,
): ToneSyllable[] {
  return words.flatMap((w) => {
    const tone = toneOf(w.reading ?? "", tones);

    return drill.includes(w.target) && oneLetter(w) && tone != null
      ? [{ say: w.target, reading: w.reading ?? "", tone }]
      : [];
  });
}

/** What is wrong with one drill letter: listed twice, retired, read in two tones, or no tier-1 word of one letter with a tone mark. */
function letterProblem(
  words: readonly WordItem[],
  { tones, drill }: ScriptTones,
  letter: string,
  i: number,
): string | null {
  const its = words.filter((w) => w.target === letter);
  const read = new Set(its.map((w) => toneOf(w.reading ?? "", tones)));

  if (drill.indexOf(letter) !== i) {
    return "listed twice";
  }

  if (its.length > 0 && its.every((w) => w.retired === true)) {
    return "retired";
  }

  if (read.size > 1) {
    return "read in more than one tone";
  }

  return its.some((w) => oneLetter(w) && toneOf(w.reading ?? "", tones) != null)
    ? null
    : "not a tier-1 word of one letter with a tone mark";
}

/**
 * What is wrong with a pack's `tones.json` drill, for `pnpm check:packs`: a
 * letter listed twice, retired, read in more than one tone by its words (a
 * voice given it alone says one of them), or not a tier-1 word of one letter
 * with a tone mark; or a tone with no syllable in it (the drill asks every tone).
 */
export function toneProblems(
  words: readonly WordItem[],
  { tones, drill }: ScriptTones,
): string[] {
  const covered = new Set(
    toneSyllables(words, { tones, drill }).map((s) => s.tone),
  );
  const letters = drill.flatMap((letter, i) => {
    const problem = letterProblem(words, { tones, drill }, letter, i);

    return problem ? [`tones.json drill "${letter}": ${problem}`] : [];
  });
  const missing = tones.flatMap((_, i) =>
    covered.has(i + 1)
      ? []
      : [`tones.json drill: no syllable of tone ${String(i + 1)}`],
  );

  return [...letters, ...missing];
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

  const tones = [...byTone.keys()].sort((a, b) => a - b);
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
