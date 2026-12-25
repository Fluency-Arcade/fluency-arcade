/**
 * Letter soup's pot (#1290): a square of letters with a bowl's words hidden
 * in it, each reading forwards and exactly once, and the line a pick takes
 * through it. Plain functions that take a random function, so a seed gives
 * the same pot; relative imports keep it loadable by `node --test`.
 */
import type { LanguagePack } from "../../packs/types.ts";
import { hideableWords, type SoupWord } from "./soupWords.ts";

/** A hidden word and the cells it lies on, first letter first; a cell is its place in the pot's rows, from 0. */
interface Placed {
  word: SoupWord;
  cells: number[];
}

/** A pot: `side` × `side` letters in rows, and its hidden words in their clues' order. */
export interface Pot {
  side: number;
  letters: string[];
  placed: Placed[];
}

/** How a pot is made: its side, whether words also run diagonally, and the letters the other cells are filled from. */
interface PotOptions {
  side: number;
  diagonal: boolean;
  fill: readonly string[];
}

/** The ways a word runs, as row and column steps: across, down, then diagonally down to the right. Never backwards. */
const WAYS = [
  [0, 1],
  [1, 0],
  [1, 1],
] as const;

type Way = (typeof WAYS)[number];

/** Whole pots tried before giving up, and letters tried for one cell before starting the pot again. */
const POT_TRIES = 200;
const LETTER_TRIES = 40;

/** The cells of a run of `length` from `start` going `way`; null when it leaves the pot. */
function runFrom(
  side: number,
  start: number,
  [dRow, dCol]: Way,
  length: number,
): number[] | null {
  const row = Math.floor(start / side);
  const col = start % side;

  if (
    row < 0 ||
    col < 0 ||
    row + dRow * (length - 1) >= side ||
    col + dCol * (length - 1) >= side
  ) {
    return null;
  }

  return Array.from(
    { length },
    (_, k) => (row + dRow * k) * side + col + dCol * k,
  );
}

/** Every run of `letters` in a pot of this side, by cell. */
const runsOf = (side: number, length: number, ways: readonly Way[]) =>
  ways.flatMap((way) =>
    Array.from({ length: side * side }, (_, start) =>
      runFrom(side, start, way, length),
    ).filter((run) => run !== null),
  );

/** Every place `letters` read in the pot, across, down and diagonally: a hidden word reads in one, its own. */
export function readings(
  pot: Pick<Pot, "side" | "letters">,
  letters: readonly string[],
): number[][] {
  return runsOf(pot.side, letters.length, WAYS).filter((run) =>
    run.every((cell, k) => pot.letters[cell] === letters[k]),
  );
}

/** The letters a pot's other cells are filled from: every letter of the pack's hideable words, as often as they use it. */
export const fillLetters = (pack: LanguagePack): string[] =>
  hideableWords(pack).flatMap((w) => w.letters);

/** Whether any of `words` reads through `cell` in the letters so far. */
function readsThrough(
  side: number,
  letters: readonly (string | null)[],
  words: readonly SoupWord[],
  cell: number,
): boolean {
  const row = Math.floor(cell / side);
  const col = cell % side;

  return words.some((word) =>
    WAYS.some((way) =>
      word.letters.some((_, k) => {
        const [r, c] = [row - way[0] * k, col - way[1] * k];
        const run =
          r >= 0 && c >= 0
            ? runFrom(side, r * side + c, way, word.letters.length)
            : null;

        return run?.every((x, i) => letters[x] === word.letters[i]) ?? false;
      }),
    ),
  );
}

/** One try at a pot: null when a word finds no place, a cell no letter, or a word reads twice. */
function tryPot(
  words: readonly SoupWord[],
  { side, diagonal, fill }: PotOptions,
  random: () => number,
): Pot | null {
  const ways = diagonal ? WAYS : WAYS.slice(0, 2);
  const letters: (string | null)[] = Array.from(
    { length: side * side },
    () => null,
  );
  const cellsOf = new Map<SoupWord, number[]>();
  // Longest first: a long word has the fewest places left once others lie.
  const longestFirst = [...words].sort(
    (a, b) => b.letters.length - a.letters.length,
  );

  for (const word of longestFirst) {
    const places = runsOf(side, word.letters.length, ways).filter((run) =>
      run.every(
        (cell, k) => letters[cell] == null || letters[cell] === word.letters[k],
      ),
    );

    if (places.length === 0) {
      return null;
    }

    const cells = places[Math.floor(random() * places.length)];

    cells.forEach((cell, k) => {
      letters[cell] = word.letters[k] ?? null;
    });
    cellsOf.set(word, cells);
  }

  for (let cell = 0; cell < letters.length; cell++) {
    if (letters[cell] != null) {
      continue;
    }

    for (let n = 0; n < LETTER_TRIES && letters[cell] == null; n++) {
      letters[cell] = fill[Math.floor(random() * fill.length)] ?? null;

      if (readsThrough(side, letters, words, cell)) {
        letters[cell] = null;
      }
    }
  }

  const pot: Pot = {
    side,
    letters: letters.flatMap((l) => l ?? []),
    placed: words.map((word) => ({ word, cells: cellsOf.get(word) ?? [] })),
  };
  const whole = pot.letters.length === side * side;

  // Two words lying side by side can spell a third between them: such a pot is thrown away.
  return whole &&
    pot.placed.every(({ word }) => readings(pot, word.letters).length === 1)
    ? pot
    : null;
}

/**
 * A pot hiding `words`, each across or down (or diagonally down to the right
 * with `diagonal`), the other cells filled from `fill` so that no hidden word
 * reads anywhere but its own place. Throws when no pot can hold them (a word
 * longer than the side): the draw only deals words that fit.
 */
export function makePot(
  words: readonly SoupWord[],
  options: PotOptions,
  random: () => number = Math.random,
): Pot {
  for (let n = 0; n < POT_TRIES; n++) {
    const pot = tryPot(words, options, random);

    if (pot) {
      return pot;
    }
  }

  throw new Error("makePot found no pot for these words");
}

/**
 * The cells from one press to another when they lie on a line a word can
 * run on, read forwards whichever was pressed first; null when they share
 * none (the other diagonal included).
 */
export function lineBetween(
  side: number,
  from: number,
  to: number,
): number[] | null {
  const [first, last] = from <= to ? [from, to] : [to, from];
  const rows = Math.floor(last / side) - Math.floor(first / side);
  const cols = (last % side) - (first % side);
  const way = WAYS.find(
    ([dRow, dCol]) =>
      rows === dRow * Math.max(rows, cols) &&
      cols === dCol * Math.max(rows, cols),
  );

  return way ? runFrom(side, first, way, Math.max(rows, cols) + 1) : null;
}

/** The letters a pick takes: its line, or only the two pressed when they share none. */
export const pickedCells = (side: number, from: number, to: number) =>
  lineBetween(side, from, to) ?? [from, to];

/**
 * The hidden word two presses take, as its place in `pot.placed`: the one
 * not yet `found` that the letters between them spell. Null for anything
 * else.
 */
export function wordPicked(
  pot: Pot,
  found: readonly number[],
  from: number,
  to: number,
): number | null {
  const run = lineBetween(pot.side, from, to)
    ?.map((cell) => pot.letters[cell])
    .join("");
  const at = pot.placed.findIndex(
    ({ word }, i) => !found.includes(i) && word.letters.join("") === run,
  );

  return at < 0 ? null : at;
}

/** An arrow key's step through the pot, as rows and columns. */
const ARROWS: Partial<Record<string, readonly [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/**
 * The letter an arrow key moves the pot's focus to from `cell`: the next
 * one that way, or `cell` itself at the pot's edge. Null for any other key.
 */
export function cellAfterKey(
  side: number,
  cell: number,
  key: string,
): number | null {
  const step = ARROWS[key];

  if (!step) {
    return null;
  }

  const row = Math.floor(cell / side) + step[0];
  const col = (cell % side) + step[1];

  return row < 0 || row >= side || col < 0 || col >= side
    ? cell
    : row * side + col;
}
