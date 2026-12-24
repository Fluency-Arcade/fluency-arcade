/**
 * Unit tests for Letter soup's draw (#1290): each bowl's words, from the
 * sets a run is handed.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DIFFICULTIES } from "../../config/game.ts";
import { LETTER_SOUP } from "../../config/letterSoup.ts";
import { graphemes } from "../../lib/graphemes.ts";
import { seededRandom } from "../../lib/random.ts";
import { askableWords, listPacks, loadPack } from "../../packs/index.ts";
import type { LanguagePack, WordItem } from "../../packs/types.ts";
import { clashes, startSoupDraw } from "./soupDraw.ts";
import { readings } from "./soupGrid.ts";
import type { Bowl } from "./soupRun.ts";
import { hideableWords, type SoupWord } from "./soupWords.ts";

const es = await loadPack("es-en");
const sample = askableWords(es)[0];

const word = (target: string, meaning = target): WordItem => ({
  ...sample,
  id: `word.test-${target}`,
  target,
  base: [meaning],
});
const packOf = (...targets: string[]): LanguagePack => ({
  ...es,
  words: targets.map((t) => word(t)),
});
const soup = (target: string, meaning = target): SoupWord => ({
  item: word(target, meaning),
  letters: graphemes(target),
});
const runs = (bowl: Bowl) =>
  bowl.pot.placed.map((p) => p.word.letters.join(""));
/** Every word of the pack not yet drawn, as the word mix hands them over. */
const rest = (pack: LanguagePack) => (leftOut: ReadonlySet<string>) =>
  pack.words.filter((w) => !leftOut.has(w.id));

describe("clashes", () => {
  it("is two words with the same letters, or one's letters inside the other's", () => {
    assert.ok(clashes(soup("sol"), soup("sol", "sun")));
    assert.ok(clashes(soup("sol"), soup("soledad")));
    assert.ok(clashes(soup("girasol"), soup("sol")));
    assert.ok(!clashes(soup("sol"), soup("los")));
  });

  it("is two words with the same clue", () => {
    assert.ok(clashes(soup("casa", "house"), soup("hogar", "house")));
  });
});

describe("startSoupDraw", () => {
  const many = packOf(
    ...["sol", "luna", "mar", "casa", "gato", "perro", "mesa", "silla"],
    ...["libro", "papel", "puerta", "ventana", "calle", "plaza", "tren"],
  );

  it("deals a bowl of the difficulty's count of words that fit its pot", () => {
    for (const difficulty of ["easy", "normal", "hard"] as const) {
      const { side, words } = LETTER_SOUP.pots[difficulty];
      const bowl = startSoupDraw(many, difficulty, rest(many)).next();

      assert.equal(bowl.pot.side, side);
      assert.equal(runs(bowl).length, words);
      assert.ok(runs(bowl).every((run) => run.length <= side));
    }
  });

  it("deals every word once before any comes back", () => {
    const pack = packOf(
      "sol",
      "luna",
      "mar",
      "casa",
      "gato",
      "mesa",
      "tren",
      "pan",
    );
    const draw = startSoupDraw(pack, "easy", rest(pack));
    const two = [...runs(draw.next()), ...runs(draw.next())];

    assert.equal(new Set(two).size, 8);
    assert.equal(runs(draw.next()).length, 4);
  });

  it("never puts clashing words in one bowl; the one passed over leads the next", () => {
    const pack = packOf(
      ...["sol", "soles", "mar", "casa", "gato", "mesa", "tren", "pan", "luz"],
    );

    for (let i = 0; i < 50; i++) {
      const draw = startSoupDraw(
        pack,
        "easy",
        rest(pack),
        seededRandom(`c${i}`),
      );
      const [first, second] = [runs(draw.next()), runs(draw.next())];

      for (const bowl of [first, second]) {
        assert.ok(!(bowl.includes("sol") && bowl.includes("soles")));
      }

      assert.equal(new Set([...first, ...second]).size, 8);
    }
  });

  it("deals the same bowls from the same seed", () => {
    const deal = (seed: string) => {
      const draw = startSoupDraw(
        many,
        "normal",
        rest(many),
        seededRandom(seed),
      );

      return [runs(draw.next()), runs(draw.next())];
    };

    assert.deepEqual(deal("day"), deal("day"));
    assert.notDeepEqual(deal("day"), deal("night"));
  });

  it("deals a short bowl from a pack with fewer words than a bowl takes", () => {
    const one = packOf("sol");
    const three = packOf("sol", "mar", "pan");

    assert.deepEqual(runs(startSoupDraw(one, "easy", rest(one)).next()), [
      "sol",
    ]);
    assert.equal(
      runs(startSoupDraw(three, "easy", rest(three)).next()).length,
      3,
    );
  });

  it("fills a bowl from the next set when one set is short", () => {
    const pack = packOf("sol", "mar", "pan", "luna", "casa", "gato");
    // Sets of two, as a small word mix hands them over.
    const draw = startSoupDraw(pack, "easy", (leftOut) =>
      rest(pack)(leftOut).slice(0, 2),
    );

    assert.equal(runs(draw.next()).length, 4);
  });

  it("throws when no word can be hidden, rather than deal an empty bowl", () => {
    const none = packOf("buenos días", "el fin de semana");

    assert.throws(() => startSoupDraw(none, "easy", rest(none)).next());
  });
});

describe("every pack", () => {
  for (const meta of listPacks()) {
    it(`${meta.id} deals 200 bowls at each difficulty, each word reading once`, async () => {
      const pack = await loadPack(meta.id);

      for (const difficulty of DIFFICULTIES) {
        const draw = startSoupDraw(
          pack,
          difficulty,
          (leftOut) =>
            hideableWords(pack)
              .map((w) => w.item)
              .filter((item) => !leftOut.has(item.id)),
          seededRandom(`${meta.id}:${difficulty}`),
        );

        for (let i = 0; i < 200; i++) {
          const { pot } = draw.next();

          assert.equal(pot.placed.length, LETTER_SOUP.pots[difficulty].words);

          for (const { word, cells } of pot.placed) {
            assert.deepEqual(readings(pot, word.letters), [cells]);
          }
        }
      }
    });
  }
});
