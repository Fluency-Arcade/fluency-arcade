/**
 * Unit tests for Letter soup's pot (#1290): words placed forwards, the rest
 * filled so each hidden word reads exactly once, the same pot from a seed,
 * and the line a pick takes.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { graphemes } from "../../lib/graphemes.ts";
import { seededRandom } from "../../lib/random.ts";
import { askableWords, loadPack } from "../../packs/index.ts";
import {
  cellAfterKey,
  fillLetters,
  lineBetween,
  makePot,
  pickedCells,
  type Pot,
  readings,
  wordPicked,
} from "./soupGrid.ts";
import type { SoupWord } from "./soupWords.ts";

const es = await loadPack("es-en");

const soupWord = (run: string): SoupWord => {
  const item = askableWords(es)[0];

  return {
    item: { ...item, id: `word.test-${run}` },
    letters: graphemes(run),
  };
};

const ABC = graphemes("abcdefghijklmnopqrstuvwxyz");
const pot = (runs: string[], seed: string, opts = {}) =>
  makePot(
    runs.map(soupWord),
    { side: 6, diagonal: false, fill: ABC, ...opts },
    seededRandom(seed),
  );

/** Each hidden word reads once in the pot, and where it was placed. */
function assertReadsOnce(p: Pot) {
  for (const { word, cells } of p.placed) {
    assert.deepEqual(readings(p, word.letters), [cells], word.letters.join(""));
  }
}

describe("makePot", () => {
  it("is a square of letters with every word hidden in it", () => {
    const p = pot(["gato", "sol", "luna"], "a");

    assert.equal(p.letters.length, 36);
    assert.ok(p.letters.every((l) => l.length === 1));
    assert.deepEqual(
      p.placed.map(({ word, cells }) => [
        word.letters.join(""),
        cells.map((c) => p.letters[c]).join(""),
      ]),
      [
        ["gato", "gato"],
        ["sol", "sol"],
        ["luna", "luna"],
      ],
    );
  });

  it("gives the same pot from the same seed, and another from another", () => {
    const runs = ["gato", "sol", "luna", "mar", "casa"];

    assert.deepEqual(pot(runs, "seed"), pot(runs, "seed"));
    assert.notDeepEqual(pot(runs, "seed").letters, pot(runs, "other").letters);
  });

  it("hides words left to right or top to bottom only, below HARD", () => {
    for (let i = 0; i < 100; i++) {
      const p = pot(["gato", "sol", "luna", "mar", "casa"], `flat-${i}`);

      for (const { cells } of p.placed) {
        const step = (cells[1] ?? 0) - (cells[0] ?? 0);

        assert.ok(step === 1 || step === p.side, `step ${step}`);
        assert.ok(
          cells.every((c, k) => k === 0 || c - (cells[k - 1] ?? 0) === step),
        );
      }
    }
  });

  it("also hides words diagonally down to the right on HARD, never backwards", () => {
    const steps = new Set<number>();

    for (let i = 0; i < 100; i++) {
      const p = pot(
        ["gato", "sol", "luna", "mar", "casa", "perro"],
        `hard-${i}`,
        {
          side: 7,
          diagonal: true,
        },
      );

      for (const { cells } of p.placed) {
        steps.add((cells[1] ?? 0) - (cells[0] ?? 0));
      }
    }

    assert.deepEqual(
      [...steps].sort((a, b) => a - b),
      [1, 7, 8],
    );
  });

  it("keeps a word on one row: it never wraps round the pot's edge", () => {
    for (let i = 0; i < 100; i++) {
      const p = pot(["gatos", "luna"], `edge-${i}`, { side: 5 });

      for (const { cells } of p.placed) {
        const rows = new Set(cells.map((c) => Math.floor(c / 5)));
        const cols = new Set(cells.map((c) => c % 5));

        assert.ok(rows.size === 1 || cols.size === 1);
      }
    }
  });

  it("reads every hidden word exactly once", () => {
    for (let i = 0; i < 200; i++) {
      assertReadsOnce(pot(["gato", "sol", "luna", "mar", "casa"], `once-${i}`));
    }
  });

  it("never fills a second copy, even from the words' own letters", () => {
    for (let i = 0; i < 200; i++) {
      assertReadsOnce(
        pot(["sol", "los", "olas"], `fill-${i}`, { fill: graphemes("sola") }),
      );
    }
  });

  it("lets two words cross on a shared letter", () => {
    const crossed = Array.from({ length: 200 }, (_, i) =>
      pot(["gatos", "tarta", "salta", "atlas"], `cross-${i}`, { side: 5 }),
    ).some((p) => {
      const cells = p.placed.flatMap((w) => w.cells);

      return new Set(cells).size < cells.length;
    });

    assert.ok(crossed);
  });

  it("gives up with an error rather than loop when no pot can hold the words", () => {
    assert.throws(() => pot(["demasiado"], "long", { side: 5 }));
    assert.throws(() => pot(["aaa"], "same", { side: 3, fill: ["a"] }));
  });
});

describe("fillLetters", () => {
  it("takes the letters of the pack's hideable words, so the pot looks like the language", () => {
    const letters = new Set(fillLetters(es));

    assert.ok(letters.has("ñ"));
    assert.ok(letters.has("a"));
    assert.ok(!letters.has(" "));
    assert.ok([...letters].every((l) => l === l.toLowerCase()));
  });

  it("holds a letter as often as the words use it", () => {
    const count = (l: string) => fillLetters(es).filter((x) => x === l).length;

    assert.ok(count("a") > count("ñ"));
  });
});

describe("lineBetween", () => {
  it("is the cells from the first press to the last, across, down or diagonally", () => {
    assert.deepEqual(lineBetween(5, 0, 3), [0, 1, 2, 3]);
    assert.deepEqual(lineBetween(5, 2, 12), [2, 7, 12]);
    assert.deepEqual(lineBetween(5, 0, 18), [0, 6, 12, 18]);
  });

  it("reads forwards whichever end was pressed first", () => {
    assert.deepEqual(lineBetween(5, 3, 0), [0, 1, 2, 3]);
    assert.deepEqual(lineBetween(5, 18, 0), [0, 6, 12, 18]);
  });

  it("is null for two cells on no line, the other diagonal included", () => {
    assert.equal(lineBetween(5, 0, 7), null);
    assert.equal(lineBetween(5, 4, 8), null);
    assert.equal(lineBetween(5, 4, 5), null);
  });
});

describe("pickedCells", () => {
  it("is the line, or only the two letters pressed when they share none", () => {
    assert.deepEqual(pickedCells(5, 0, 2), [0, 1, 2]);
    assert.deepEqual(pickedCells(5, 0, 7), [0, 7]);
  });
});

describe("wordPicked", () => {
  const p = pot(["gato", "sol", "luna"], "pick");
  const [gato, sol] = p.placed;
  const ends = (cells: number[]) => [cells[0], cells.at(-1) ?? -1] as const;

  it("is the hidden word its first and last letter spell", () => {
    assert.equal(wordPicked(p, [], ...ends(gato.cells)), 0);
    assert.equal(wordPicked(p, [], ...ends(sol.cells)), 1);
  });

  it("takes the last letter pressed first", () => {
    const [first, last] = ends(gato.cells);

    assert.equal(wordPicked(p, [], last, first), 0);
  });

  it("is null for part of a word, a word already found, or no line", () => {
    const [first, last] = ends(gato.cells);

    assert.equal(wordPicked(p, [], first, last - gato.cells[1] + first), null);
    assert.equal(wordPicked(p, [0], first, last), null);
    assert.equal(wordPicked(p, [], 0, 7), null);
  });
});

describe("cellAfterKey", () => {
  it("moves one letter the arrow's way", () => {
    assert.equal(cellAfterKey(5, 6, "ArrowRight"), 7);
    assert.equal(cellAfterKey(5, 6, "ArrowLeft"), 5);
    assert.equal(cellAfterKey(5, 6, "ArrowDown"), 11);
    assert.equal(cellAfterKey(5, 6, "ArrowUp"), 1);
  });

  it("stays at the pot's edge, never on to the next row", () => {
    assert.equal(cellAfterKey(5, 4, "ArrowRight"), 4);
    assert.equal(cellAfterKey(5, 5, "ArrowLeft"), 5);
    assert.equal(cellAfterKey(5, 2, "ArrowUp"), 2);
    assert.equal(cellAfterKey(5, 22, "ArrowDown"), 22);
  });

  it("is null for any other key", () => {
    assert.equal(cellAfterKey(5, 6, "Enter"), null);
  });
});
