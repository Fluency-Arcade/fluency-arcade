/**
 * Unit tests for FOCUS TODAY's ONE LETTER OFF (#1296): the wrong typed
 * answers a single letter from right, over the last 30 days.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { FLASHCARDS_ID, STUDY } from "../../config/game.ts";
import type { LanguagePack, MatchingSettings } from "../../packs/types.ts";
import {
  decomposed,
  oneChange,
  oneLetterOff,
  slipIds,
  slipOf,
  type SlipRow,
  slipWords,
} from "./oneLetterOff.ts";

const NOW = new Date("2026-12-24T12:00:00Z");
const DAY = 86_400_000;

const word = (
  id: string,
  target: string,
  base: string[],
  more: { retired?: boolean; targetAlt?: string[]; reading?: string } = {},
) => ({ id, kind: "word", target, base, tier: 1, ...more });

const packOf = (
  target: { code: string; script: string },
  matching: MatchingSettings,
  words: ReturnType<typeof word>[],
  phrases: ReturnType<typeof word>[] = [],
) =>
  ({
    meta: { target, base: { code: "en", script: "latin" } },
    matching,
    words,
    gaps: [],
    grammar: [{ id: "g", kind: "grammar", target: "을/를", base: "object" }],
    phrases: phrases.map((p) => ({ ...p, kind: "phrase" })),
  }) as unknown as LanguagePack;

const KO = packOf({ code: "ko", script: "hangul" }, { normalization: "NFC" }, [
  word("stand", "서다", ["to stand"]),
  word("buy", "사다", ["to buy"]),
  word("school", "학교", ["school"]),
  word("read", "읽다", ["to read"]),
  word("water", "물", ["water"]),
  word("go", "가", ["go"]),
  word("old", "낡다", ["old"], { retired: true }),
]);

const JA = packOf(
  { code: "ja", script: "japanese" },
  { normalization: "NFKC" },
  [
    word("school", "学校", ["school"], { reading: "がっこう" }),
    word("mother", "お母さん", ["mother"], { reading: "おかあさん" }),
    word("rice", "ご飯", ["rice"], { reading: "ごはん" }),
  ],
  [word("morning", "おはよう", ["good morning"])],
);

const ES = packOf(
  { code: "es", script: "latin" },
  {
    caseInsensitive: true,
    ignoreDiacritics: true,
    ignoreLeadingWords: { es: ["el", "la"] },
  },
  [
    word("dog", "el perro", ["dog"]),
    word("face", "la cara", ["face"]),
    word("dear", "caro", ["expensive"]),
    word("earth", "la tierra", ["earth"]),
    word("is", "está", ["is"]),
    word("you", "tú", ["you"]),
    word("be", "ser (permanent)", ["to be"]),
    word("car", "el auto", ["car"], { targetAlt: ["el coche"] }),
    word("colour", "color", ["colour"], { targetAlt: ["colour"] }),
  ],
);

/** A pack that keeps accents, and one that types "ä" as "ae". */
const FR = packOf({ code: "fr", script: "latin" }, {}, [
  word("coffee", "Café", ["coffee"]),
]);
const DE = packOf(
  { code: "de", script: "latin" },
  {
    ignoreDiacritics: true,
    foldLetters: { de: { ä: "ae" } },
    ignoreLeadingWords: { de: ["das"] },
  },
  [word("girl", "das Mädchen", ["girl"])],
);

/** A wrong typed answer to the target language, `daysAgo` days ago, in Word Strike. */
const typed = (
  itemId: string,
  given: string | null,
  daysAgo = 1,
  more: Partial<SlipRow> = {},
): SlipRow => ({
  itemId,
  promptKind: "toTarget",
  outcome: "wrong",
  given,
  at: new Date(NOW.getTime() - daysAgo * DAY),
  minigameId: "word-strike",
  answerBy: "type",
  ...more,
});

/** The one change between two texts' letters. */
const change = (right: string, typed: string) =>
  oneChange(decomposed(right), decomposed(typed));

describe("decomposed", () => {
  it("splits a Hangul syllable into its jamo", () => {
    assert.deepEqual(decomposed("서"), ["\u1109", "\u1165"]);
    assert.equal(decomposed("학교").length, 5);
  });

  it("splits a voiced kana into the kana and its voicing mark", () => {
    assert.deepEqual(decomposed("が"), ["か", "\u3099"]);
  });

  it("splits an accented letter into the letter and its accent", () => {
    assert.deepEqual(decomposed("é"), ["e", "\u0301"]);
  });

  it("leaves spaces and punctuation out: they aren't letters", () => {
    assert.deepEqual(decomposed("l'eau, là"), [
      "l",
      "e",
      "a",
      "u",
      "l",
      "a",
      "\u0300",
    ]);
  });

  it("keeps a character that doesn't decompose whole", () => {
    assert.deepEqual(decomposed("图书馆"), ["图", "书", "馆"]);
  });
});

describe("oneChange", () => {
  it("finds one letter swapped for another", () => {
    assert.deepEqual(change("gato", "gado"), { kind: "swapped", at: 2 });
  });

  it("finds a missing letter, the second of a doubled one", () => {
    assert.deepEqual(change("perro", "pero"), { kind: "missing", at: 3 });
    assert.deepEqual(change("casa", "cas"), { kind: "missing", at: 3 });
  });

  it("finds an extra letter, by where it was added", () => {
    assert.deepEqual(change("pero", "perro"), { kind: "extra", at: 3 });
    assert.deepEqual(change("casa", "acasa"), { kind: "extra", at: 0 });
    assert.deepEqual(change("casa", "casas"), { kind: "extra", at: 4 });
  });

  it("finds two neighbouring letters the wrong way round", () => {
    assert.deepEqual(change("tierra", "teirra"), { kind: "turned", at: 1 });
  });

  it("finds a Hangul vowel swapped, and a final consonant missing", () => {
    assert.deepEqual(change("서다", "소다"), { kind: "swapped", at: 1 });
    assert.deepEqual(change("학교", "하교"), { kind: "missing", at: 2 });
  });

  it("finds a missing kana voicing mark", () => {
    assert.deepEqual(change("がっこう", "かっこう"), {
      kind: "missing",
      at: 1,
    });
  });

  it("is null for the same text and for two changes or more", () => {
    assert.equal(change("gato", "gato"), null);
    assert.equal(change("gato", "pado"), null);
    assert.equal(change("gato", "ga"), null);
    assert.equal(change("gato", "gatoss"), null);
    assert.equal(change("tierra", "teirro"), null);
    assert.equal(change("perro", "peor"), null);
  });
});

describe("slipOf", () => {
  it("reads a Hangul vowel typed wrong, marking the whole syllable", () => {
    assert.deepEqual(slipOf(KO, typed("stand", " 소다 ")), {
      form: "서다",
      given: "소다",
      mark: { from: 0, to: 1 },
    });
    assert.deepEqual(slipOf(KO, typed("school", "학고"))?.mark, {
      from: 1,
      to: 2,
    });
  });

  it("reads a Hangul final consonant left out", () => {
    assert.deepEqual(slipOf(KO, typed("read", "익다"))?.mark, {
      from: 0,
      to: 1,
    });
  });

  it("reads a missing kana voicing mark off a word's reading", () => {
    assert.deepEqual(slipOf(JA, typed("school", "かっこう")), {
      form: "がっこう",
      given: "かっこう",
      mark: { from: 0, to: 1 },
    });
  });

  it("reads a phrase's slip", () => {
    assert.deepEqual(slipOf(JA, typed("morning", "おはよ"))?.mark, {
      from: 3,
      to: 4,
    });
  });

  it("reads a doubled Latin letter typed once, past a leading article", () => {
    for (const given of ["pero ", "El pero"]) {
      assert.deepEqual(slipOf(ES, typed("dog", given)), {
        form: "el perro",
        given: given.trim(),
        mark: { from: 6, to: 7 },
      });
    }
  });

  it("marks the letter before an extra one, or the first when it was added at the start", () => {
    assert.deepEqual(slipOf(ES, typed("earth", "tierrra"))?.mark, {
      from: 7,
      to: 8,
    });
    assert.deepEqual(slipOf(ES, typed("earth", "atierra"))?.mark, {
      from: 3,
      to: 4,
    });
  });

  it("marks both of two letters the wrong way round", () => {
    assert.deepEqual(slipOf(ES, typed("earth", "teirra"))?.mark, {
      from: 4,
      to: 6,
    });
  });

  it("doesn't count an accent the pack ignores, and counts one it keeps", () => {
    assert.equal(slipOf(ES, typed("is", "esta")), null);
    assert.deepEqual(slipOf(FR, typed("coffee", "cafe")), {
      form: "Café",
      given: "cafe",
      mark: { from: 3, to: 4 },
    });
  });

  it("marks by place in the text, so a letter written as two code units is marked whole", () => {
    const pack = packOf({ code: "fr", script: "latin" }, {}, [
      word("coffee", "cafe\u0301s", ["coffees"]),
    ]);
    const slip = slipOf(pack, typed("coffee", "cafes"));

    assert.deepEqual(slip?.mark, { from: 3, to: 5 });
    assert.equal(slip.form.slice(slip.mark.from, slip.mark.to), "e\u0301");
  });

  it("marks the written letter a folded spelling came from", () => {
    assert.deepEqual(slipOf(DE, typed("girl", "madchen"))?.mark, {
      from: 5,
      to: 6,
    });
  });

  it("doesn't count a clarifier", () => {
    assert.deepEqual(slipOf(ES, typed("be", "sar")), {
      form: "ser (permanent)",
      given: "sar",
      mark: { from: 1, to: 2 },
    });
  });

  it("doesn't count a form typed with all its letters, a space for its apostrophe", () => {
    const pack = packOf(
      { code: "fr", script: "latin" },
      { ignoreElidedWords: { fr: ["l'"] } },
      [word("water", "l'eau", ["water"])],
    );

    assert.equal(slipOf(pack, typed("water", "l eau")), null);
    assert.deepEqual(slipOf(pack, typed("water", "l'eaux"))?.mark, {
      from: 4,
      to: 5,
    });
  });

  it("needs a right spelling of three letters", () => {
    assert.equal(slipOf(ES, typed("you", "ti")), null);
    assert.equal(slipOf(KO, typed("go", "거")), null);
    assert.deepEqual(slipOf(KO, typed("water", "뭄"))?.form, "물");
  });

  it("takes the accepted form that shares the most letters with what was typed", () => {
    // "colour" has all five typed letters, "color" four of them.
    assert.equal(slipOf(ES, typed("colour", "colou"))?.form, "colour");
    assert.equal(slipOf(ES, typed("car", "coce"))?.form, "el coche");
  });

  it("marks a kana answer on the reading, where the letter left out shows", () => {
    assert.deepEqual(slipOf(JA, typed("mother", "おかさん")), {
      form: "おかあさん",
      given: "おかさん",
      mark: { from: 2, to: 3 },
    });
    assert.deepEqual(slipOf(JA, typed("rice", "ごは")), {
      form: "ごはん",
      given: "ごは",
      mark: { from: 2, to: 3 },
    });
  });

  it("marks an answer in kanji on the kanji form", () => {
    assert.deepEqual(slipOf(JA, typed("mother", "お毋さん")), {
      form: "お母さん",
      given: "お毋さん",
      mark: { from: 1, to: 2 },
    });
  });

  it("takes the main target when forms share as many letters, then the first in pack order", () => {
    const pack = packOf({ code: "es", script: "latin" }, {}, [
      word("house", "casa", ["house"], { targetAlt: ["cosa"] }),
      word("thing", "objeto", ["thing"], { targetAlt: ["cosa", "casa"] }),
    ]);

    assert.equal(slipOf(pack, typed("house", "cusa"))?.form, "casa");
    assert.equal(slipOf(pack, typed("thing", "cusa"))?.form, "cosa");
  });

  it("leaves a typed answer that is another word to MIXED UP", () => {
    assert.equal(slipOf(KO, typed("stand", "사다")), null);
    assert.equal(slipOf(ES, typed("face", "caro")), null);
    assert.equal(slipOf(ES, typed("face", "cata"))?.form, "la cara");
  });

  it("is null for two changes, the right answer and nothing typed", () => {
    assert.equal(slipOf(KO, typed("school", "하고")), null);
    assert.equal(slipOf(KO, typed("school", "학교")), null);
    assert.equal(slipOf(KO, typed("school", "")), null);
    assert.equal(slipOf(KO, typed("school", null)), null);
  });

  it("counts typed answers to the target language only", () => {
    const slip = (more: Partial<SlipRow>) =>
      slipOf(KO, typed("school", "학고", 1, more));

    assert.equal(slip({ answerBy: "pick" }), null);
    assert.equal(slip({ answerBy: "build" }), null);
    assert.equal(slip({ answerBy: null }), null);
    assert.equal(slip({ promptKind: "toBase" }), null);
    assert.equal(slip({ promptKind: "matchToTarget" }), null);
    assert.equal(slip({ promptKind: "typing" }), null);
    assert.equal(slip({ outcome: "timeout" }), null);
    assert.equal(slip({ outcome: "correct" }), null);
    assert.notEqual(slip({ answerBy: null, minigameId: "story-hard" }), null);
    assert.equal(slip({ answerBy: null, minigameId: "story-medium" }), null);
  });

  it("skips a retired item, a grammar point and an item the pack lacks", () => {
    assert.equal(slipOf(KO, typed("old", "낙다")), null);
    assert.equal(slipOf(KO, typed("g", "을/룰")), null);
    assert.equal(slipOf(KO, typed("gone", "학고")), null);
  });
});

/** A right typed answer to the target language. */
const right = (itemId: string, daysAgo: number, more: Partial<SlipRow> = {}) =>
  typed(itemId, "", daysAgo, { outcome: "correct", ...more });

describe("slipWords", () => {
  it("lists each word with a slip, its slips counted and its latest shown", () => {
    const rows = [
      typed("stand", "소다", 3),
      typed("stand", "서디", 1),
      typed("stand", "사다", 2),
      typed("school", "학고", 2),
    ];

    assert.deepEqual(slipWords(KO, rows, NOW), [
      {
        itemId: "stand",
        slips: 2,
        form: "서다",
        given: "서디",
        mark: { from: 1, to: 2 },
      },
      {
        itemId: "school",
        slips: 1,
        form: "학교",
        given: "학고",
        mark: { from: 1, to: 2 },
      },
    ]);
  });

  it("reads the last 30 days only, and no flashcard", () => {
    const rows = [
      typed("stand", "소다", 31),
      typed("school", "학고", 29),
      typed("read", "익다", 1, { minigameId: FLASHCARDS_ID }),
    ];

    assert.deepEqual(
      slipWords(KO, rows, NOW).map((w) => w.itemId),
      ["school"],
    );
  });

  it("drops a word typed right since its latest slip, and brings it back at a new slip", () => {
    const rows = [typed("stand", "소다", 5), right("stand", 3)];

    assert.deepEqual(slipWords(KO, rows, NOW), []);
    assert.deepEqual(
      slipWords(KO, [...rows, typed("stand", "소다", 1)], NOW).map((w) => [
        w.itemId,
        w.slips,
      ]),
      [["stand", 2]],
    );
  });

  it("keeps a word answered right any other way since", () => {
    for (const more of [
      { answerBy: "pick" },
      { promptKind: "toBase" },
      { promptKind: "matchToTarget" },
      { minigameId: FLASHCARDS_ID },
    ] satisfies Partial<SlipRow>[]) {
      const rows = [typed("stand", "소다", 5), right("stand", 3, more)];

      assert.equal(slipWords(KO, rows, NOW).length, 1, JSON.stringify(more));
    }

    assert.equal(
      slipWords(KO, [right("stand", 6), typed("stand", "소다", 5)], NOW).length,
      1,
    );
  });

  it("puts the most slips first, then the latest slip, then the item's id", () => {
    const rows = [
      typed("water", "뭄", 4),
      typed("school", "학고", 2),
      typed("stand", "소다", 2),
      typed("read", "익다", 9),
      typed("read", "익다", 8),
    ];

    assert.deepEqual(
      slipWords(KO, rows, NOW).map((w) => w.itemId),
      ["read", "school", "stand", "water"],
    );
  });

  it("is empty with no rounds", () => {
    assert.deepEqual(slipWords(KO, [], NOW), []);
  });
});

describe("oneLetterOff", () => {
  it("counts the slip words and their slips, over the worst", () => {
    const rows = [
      typed("stand", "소다", 3),
      typed("stand", "소다", 1),
      typed("school", "학고", 2),
    ];

    assert.deepEqual(oneLetterOff(KO, rows, NOW), {
      words: 2,
      slips: 3,
      worst: {
        itemId: "stand",
        slips: 2,
        form: "서다",
        given: "소다",
        mark: { from: 0, to: 1 },
      },
    });
  });

  it("is null with no slip word", () => {
    assert.equal(oneLetterOff(KO, [right("stand", 1)], NOW), null);
  });
});

describe("slipIds", () => {
  it("deals every slip word once, worst first, up to a linked deck's most", () => {
    const many = Array.from({ length: STUDY.missedMax + 1 }, (_, i) =>
      word(`w${String(i).padStart(3, "0")}`, `palabra${String(i)}`, [
        `word ${String(i)}`,
      ]),
    );
    const pack = packOf({ code: "es", script: "latin" }, {}, many);
    const rows = [
      ...many.map((w) => typed(w.id, `${w.target}x`, 2)),
      typed("w005", "palabra5x", 1),
    ];
    const ids = slipIds(pack, rows, NOW);

    assert.equal(ids.length, STUDY.missedMax);
    assert.deepEqual(ids.slice(0, 3), ["w005", "w000", "w001"]);
  });
});
