/**
 * Unit tests for story mode's scene rules: a scene's words and YOU lines,
 * and the checks `pnpm check:packs` runs on a pack's `scenes.json`.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Item, Scene } from "../../packs/types.ts";
import {
  lineOfPrompt,
  sayingMaxMs,
  sceneProblems,
  sceneWordIds,
  sceneWords,
  youLines,
} from "./scenes.ts";

const word = (id: string, target: string): Item => ({
  id,
  kind: "word",
  target,
  base: [id],
  tier: 1,
});

const ITEMS: Item[] = [
  word("커피.coffee", "커피"),
  word("주다.give", "주다"),
  word("메뉴.menu", "메뉴"),
];

const CAFE: Scene = {
  id: "cafe",
  name: "At the café",
  target: "카페에서",
  icon: "cup",
  lines: [
    {
      speaker: "staff",
      target: "메뉴 여기 있어요.",
      base: "Here’s the menu.",
      items: [{ id: "메뉴.menu" }],
    },
    {
      speaker: "you",
      target: "커피 주세요.",
      base: "Coffee, please.",
      items: [{ id: "커피.coffee" }, { id: "주다.give", form: "주세요" }],
    },
    {
      speaker: "staff",
      target: "커피요?",
      base: "Coffee?",
      items: [{ id: "커피.coffee" }],
    },
  ],
};

describe("sceneWordIds", () => {
  it("lists the items the lines use, once each, in order of first use", () => {
    assert.deepEqual(sceneWordIds(CAFE), [
      "메뉴.menu",
      "커피.coffee",
      "주다.give",
    ]);
  });
});

describe("youLines", () => {
  it("keeps only the lines the player plays", () => {
    assert.deepEqual(
      youLines(CAFE).map((l) => l.target),
      ["커피 주세요."],
    );
  });
});

describe("sceneProblems", () => {
  it("passes a well-formed scene", () => {
    assert.deepEqual(sceneProblems([CAFE], ITEMS), []);
  });

  it("finds a repeated scene id", () => {
    assert.deepEqual(sceneProblems([CAFE, CAFE], ITEMS), [
      "scenes.json cafe: id used twice",
    ]);
  });

  it("finds an item id the pack doesn't have", () => {
    const scene = {
      ...CAFE,
      lines: [{ ...CAFE.lines[1], items: [{ id: "차.tea" }] }],
    };

    assert.deepEqual(sceneProblems([scene], ITEMS), [
      "scenes.json cafe line 1: no item 차.tea",
    ]);
  });

  it("finds a scene with no YOU line", () => {
    const scene = { ...CAFE, lines: [CAFE.lines[0]] };

    assert.deepEqual(sceneProblems([scene], ITEMS), [
      "scenes.json cafe: no YOU line",
    ]);
  });

  it("finds a YOU line tagged with no item", () => {
    const scene = { ...CAFE, lines: [{ ...CAFE.lines[1], items: [] }] };

    assert.deepEqual(sceneProblems([scene], ITEMS), [
      "scenes.json cafe line 1: a YOU line needs at least one item",
    ]);
  });

  it("finds an item whose form isn't in the line", () => {
    const scene = {
      ...CAFE,
      lines: [{ ...CAFE.lines[1], items: [{ id: "주다.give" }] }],
    };

    assert.deepEqual(sceneProblems([scene], ITEMS), [
      "scenes.json cafe line 1: 주다 is not in the line",
    ]);
  });
});

describe("sceneProblems on repeated words", () => {
  it("finds a YOU line whose every item it says twice, so Medium has no gap", () => {
    const scene = {
      ...CAFE,
      lines: [
        {
          speaker: "you" as const,
          target: "커피 주세요. 커피 주세요.",
          base: "Coffee, please. Coffee, please.",
          items: [{ id: "커피.coffee" }, { id: "주다.give", form: "주세요" }],
        },
      ],
    };

    assert.deepEqual(sceneProblems([scene], ITEMS), [
      "scenes.json cafe line 1: a YOU line needs an item it says only once",
    ]);
  });
});

describe("sayingMaxMs", () => {
  it("waits longer for a longer line, from a floor", () => {
    assert.equal(sayingMaxMs(""), 1500);
    assert.equal(sayingMaxMs("커피 주세요."), 1500 + 7 * 150);
  });
});

describe("lineOfPrompt", () => {
  it("reads the scene's line a story round's prompt id names, from 0", () => {
    assert.equal(lineOfPrompt("cafe.1"), 0);
    assert.equal(lineOfPrompt("cafe.12"), 11);
    assert.equal(lineOfPrompt("at.the.cafe.3"), 2);
  });
});

describe("sceneWords", () => {
  it("lists the scene's words in order of first use, each with its first meaning and its note", () => {
    const items: Item[] = [
      ...ITEMS.slice(0, 2),
      {
        id: "메뉴.menu",
        kind: "word",
        target: "메뉴",
        base: ["menu", "the menu"],
        tier: 1,
      } satisfies Item,
    ];

    assert.deepEqual(
      sceneWords(items, CAFE, { "커피.coffee": "A loanword." }),
      [
        { id: "메뉴.menu", target: "메뉴", base: "menu", note: null },
        {
          id: "커피.coffee",
          target: "커피",
          base: "커피.coffee",
          note: "A loanword.",
        },
        { id: "주다.give", target: "주다", base: "주다.give", note: null },
      ],
    );
  });

  it("leaves out a tagged item the pack doesn't have", () => {
    assert.deepEqual(
      sceneWords(ITEMS.slice(0, 2), CAFE, {}).map((w) => w.id),
      ["커피.coffee", "주다.give"],
    );
  });
});
