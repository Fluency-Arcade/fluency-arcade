/**
 * Red pen's rounds (#1308): a gap sentence chalked on the board as tiles,
 * its gap filled with one of its wrong options (a wrong sentence) or its
 * answer (a right sentence), and the run's draw. Plain functions, the same
 * in every app; relative imports keep it loadable by `node --test`.
 */
import { RED_PEN, RULES } from "../../config/game.ts";
import {
  answerLang,
  type ArcadeBook,
  type Difficulty,
  langText,
  type Round,
} from "../../game/types.ts";
import { drawOrder, shuffle } from "../../lib/random.ts";
import { askableGaps, itemTier } from "../../packs/index.ts";
import {
  GAP_MARKER,
  type GapPrompt,
  type LanguagePack,
} from "../../packs/types.ts";
import { arcadeGaps } from "../arcade/arcadeWords.ts";

/** What the player gave by pressing ALL GOOD, as word history keeps it. */
export const ALL_GOOD = "ALL GOOD";

/** A sentence chalked with a filling: its tiles, the tile the gap falls in, and that tile filled with the answer. */
interface Chalked {
  tiles: string[];
  index: number;
  right: string;
}

const PUNCTUATION_ONLY = /^\p{P}+$/u;

/**
 * A spaced sentence's tiles: its words split on spaces around the gap, so a
 * filling of several words stays one tile, and punctuation set apart by a
 * space (French's " !") stays on the word before it.
 */
function spacedTiles(gap: GapPrompt, filling: string): Chalked {
  const words: string[] = [];
  let index = -1;

  for (const word of gap.sentence.split(" ").filter(Boolean)) {
    const inGap = word.includes(GAP_MARKER);

    if (!inGap && PUNCTUATION_ONLY.test(word) && words.length > 0) {
      words[words.length - 1] += ` ${word}`;
    } else {
      index = inGap ? words.length : index;
      words.push(word);
    }
  }

  return {
    tiles: words.map((w) => w.replace(GAP_MARKER, filling)),
    index,
    right: (words.at(index) ?? "").replace(GAP_MARKER, gap.answer),
  };
}

/**
 * A sentence's hand-split tiles (a script without spaces): the tiles the
 * gap runs across are one tile, with only the gap's part swapped for the
 * filling.
 */
function splitTiles(
  gap: GapPrompt,
  split: readonly string[],
  filling: string,
): Chalked {
  const from = gap.sentence.indexOf(GAP_MARKER);
  const to = from + gap.answer.length;
  const tiles: string[] = [];
  let [index, right, at] = [-1, "", 0];

  for (const tile of split) {
    const end = at + tile.length;

    if (at < to && end > from) {
      index = index === -1 ? tiles.push("") - 1 : index;
      right += tile;
    } else {
      tiles.push(tile);
    }

    at = end;
  }

  if (index !== -1) {
    const before = from - split.slice(0, index).join("").length;

    tiles[index] =
      right.slice(0, before) +
      filling +
      right.slice(before + gap.answer.length);
  }

  return { tiles, index, right };
}

/** The gap sentence chalked with this filling, split as Sentence building splits it. */
export const chalked = (gap: GapPrompt, filling: string): Chalked =>
  gap.tiles ? splitTiles(gap, gap.tiles, filling) : spacedTiles(gap, filling);

/**
 * The gap's wrong options a sentence can be chalked wrong with: not one
 * whose wrong tile reads the same as another tile of the sentence (French
 * `Je ne suis ne fatigué.`), where the player would have to guess which of
 * the two alike is the mistake.
 */
export function wrongFillings(gap: GapPrompt): string[] {
  return gap.options.filter((option) => {
    const { tiles, index } = chalked(gap, option);

    return (
      option !== gap.answer &&
      tiles.filter((tile) => tile === tiles[index]).length === 1
    );
  });
}

/** Whether a sentence fits the board: Sentence building's count of tiles, so it fits a phone and a tap is never a one-in-two guess, and a wrong option to chalk it with. */
export function fitsBoard(gap: GapPrompt): boolean {
  const { min, max } = RULES.sentenceWords;
  const { tiles, index } = chalked(gap, gap.answer);

  return (
    index !== -1 &&
    tiles.length >= min &&
    tiles.length <= max &&
    wrongFillings(gap).length > 0
  );
}

/** The sentences a pack's Red pen can chalk. */
export const redPenGaps = (pack: LanguagePack): GapPrompt[] =>
  askableGaps(pack).filter(fitsBoard);

/**
 * A gap sentence as a Red pen round with this `filling`: the chalked
 * sentence as the prompt, its meaning as the translation, the right
 * sentence as the reveal, and the gap's options for HARD's fix. It counts
 * for the item the sentence tests, at that item's tier.
 */
export function buildPenRound(
  pack: LanguagePack,
  gap: GapPrompt,
  { filling, mode }: { filling: string; mode: Difficulty },
  random: () => number = Math.random,
): Round {
  const { target, base } = pack.meta;
  const { tiles, index, right } = chalked(gap, filling);

  return {
    itemId: gap.tests,
    promptId: gap.id,
    promptKind: "gap",
    tier: itemTier(pack, gap.tests),
    prompt: langText(target, gap.sentence.replace(GAP_MARKER, filling)),
    translation: langText(base, gap.translation),
    accepted: [gap.answer],
    reveal: langText(target, gap.sentence.replace(GAP_MARKER, gap.answer)),
    answerLang: answerLang(target),
    options: shuffle(gap.options, random),
    pen: {
      tiles,
      wrong: filling === gap.answer ? null : { index, right, filling },
      allGood: mode !== "easy",
      fix: mode === "hard",
    },
    // EASY's longer time; HARD adds the fix, not less time.
    fuse: { of: "red-pen", difficulty: mode === "easy" ? "easy" : "normal" },
    ...(gap.tiles && { joined: true }),
  };
}

/**
 * A wrong sentence's right sentence in three parts, for TO REVIEW to colour
 * the corrected word (#1326): its tiles put back together, spaced unless
 * hand-split. Null for a right sentence.
 */
export function correctedParts(
  round: Round,
): { before: string; corrected: string; after: string } | null {
  const wrong = round.pen?.wrong;

  if (!round.pen || !wrong) {
    return null;
  }

  const gapBetween = round.joined ? "" : " ";
  const side = (tiles: string[], edge: "start" | "end") =>
    tiles.length === 0
      ? ""
      : edge === "end"
        ? tiles.join(gapBetween) + gapBetween
        : gapBetween + tiles.join(gapBetween);

  return {
    before: side(round.pen.tiles.slice(0, wrong.index), "end"),
    corrected: wrong.right,
    after: side(round.pen.tiles.slice(wrong.index + 1), "start"),
  };
}

/** The pack's first sentence that fits, wrong with its first wrong option: the same on every ready screen, HOW TO PLAY and Learn page. */
export function samplePenRound(pack: LanguagePack, mode: Difficulty): Round {
  const gap = redPenGaps(pack)[0];
  const [filling] = wrongFillings(gap);

  return buildPenRound(pack, gap, { filling, mode }, () => 0);
}

/**
 * Which rounds chalk a right sentence: one at a random place in every
 * `RED_PEN.rightEvery`, never straight after the last one.
 */
function rightSentences(random: () => number): () => boolean {
  const every = RED_PEN.rightEvery;
  let [dealt, place, lastWasRight] = [0, 0, false];

  return () => {
    const at = dealt % every;

    if (at === 0) {
      // The block before ended on its right sentence: this one's can't open it.
      const first = lastWasRight ? 1 : 0;

      place = first + Math.floor(random() * (every - first));
    }

    dealt += 1;
    lastWasRight = at === place;

    return lastWasRight;
  };
}

/**
 * A Red pen run's draw: the sentences that fit, from the arcade's word mix
 * (`arcadeGaps`: an account's Wordbook items first, a guest's tier 1), in a
 * shuffled order with none back until all are dealt. A wrong sentence
 * takes one of its gap's wrong options at random (`wrongFillings`).
 */
export function startRedPenDraw(
  pack: LanguagePack,
  mode: Difficulty,
  arcade: ArcadeBook,
  random: () => number = Math.random,
): { next: () => Round } {
  const draw = drawOrder(arcadeGaps(pack, redPenGaps(pack), arcade, random));
  const isRight = rightSentences(random);

  return {
    next: () => {
      const gap = draw.next();
      const wrong = wrongFillings(gap);
      const filling =
        mode !== "easy" && isRight()
          ? gap.answer
          : wrong[Math.floor(random() * wrong.length)];

      return buildPenRound(pack, gap, { filling, mode }, random);
    },
  };
}
