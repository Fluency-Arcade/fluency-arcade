/**
 * Unit tests for story mode's rounds (#594): each YOU line of At the café as
 * an Easy, Medium and Hard round, and the line checks, run against the
 * Korean pack's real scene.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isRightAnswer } from "../../game/answer.ts";
import { builtSentence } from "../../game/minigames/sentence-building/sentenceBuildingRounds.ts";
import { loadPack, loadScenes } from "../../packs/index.ts";
import { youLines } from "./scenes.ts";
import { startStoryDraw, storyRound } from "./storyRounds.ts";

const pack = await loadPack("ko-en");
const [cafe] = await loadScenes("ko-en");
/** Line 4 of the scene, the player's second: 아니요, 시원한 커피 주세요. */
const ICED = 1;

describe("storyRound at Easy", () => {
  const round = storyRound(pack, cafe, ICED, "easy");

  it("asks the line's English and deals its words as tiles", () => {
    assert.equal(round.prompt.text, "No, an iced coffee, please.");
    assert.deepEqual(
      [...(round.options ?? [])].sort(),
      ["시원한", "아니요,", "주세요", "커피"].sort(),
    );
    assert.deepEqual(round.edges, { start: "", end: "." });
  });

  it("is right only when the tiles are built in the line's order", () => {
    const tiles = round.options ?? [];
    const order = (words: string[]) => words.map((w) => tiles.indexOf(w));

    assert.ok(
      isRightAnswer(
        pack,
        round,
        builtSentence(round, order(["아니요,", "시원한", "커피", "주세요"])),
      ),
    );
    assert.ok(
      !isRightAnswer(
        pack,
        round,
        builtSentence(round, order(["아니요,", "커피", "시원한", "주세요"])),
      ),
    );
  });

  it("counts as a gap round against every item the line uses", () => {
    assert.equal(round.promptKind, "gap");
    assert.equal(round.promptId, "cafe.4");
    assert.deepEqual(round.lineItems, [
      "시원하다.cool",
      "커피.coffee",
      "주다.give",
    ]);
  });
});

describe("storyRound at Easy on a line with tiles", () => {
  const [line] = youLines(cafe);
  /** The first YOU line written without spaces, as a Japanese line is, and split by hand. */
  const unspaced = {
    ...line,
    target: "커피한잔주세요.",
    tiles: ["커피", "한", "잔", "주세요."],
  };
  const scene = {
    ...cafe,
    lines: cafe.lines.map((l) => (l === line ? unspaced : l)),
  };
  const round = storyRound(pack, scene, 0, "easy");
  const tiles = round.options ?? [];
  const order = (words: string[]) => words.map((w) => tiles.indexOf(w));

  it("deals the line's tiles, joined without spaces", () => {
    assert.deepEqual([...tiles].sort(), ["주세요", "커피", "한", "잔"].sort());
    assert.equal(round.joined, true);
  });

  it("is right only when the tiles are built in the line's order", () => {
    assert.ok(
      isRightAnswer(
        pack,
        round,
        builtSentence(round, order(["커피", "한", "잔", "주세요"])),
      ),
    );
    assert.ok(
      !isRightAnswer(
        pack,
        round,
        builtSentence(round, order(["한", "잔", "커피", "주세요"])),
      ),
    );
  });
});

describe("storyRound at Medium", () => {
  it("leaves a gap at one of the line's items, picked from four options", () => {
    const round = storyRound(pack, cafe, ICED, "medium");
    const options = round.options ?? [];

    assert.ok(["시원한", "커피", "주세요"].includes(round.reveal.text));
    assert.equal(
      `${round.gap?.before}${round.reveal.text}${round.gap?.after}`,
      "아니요, 시원한 커피 주세요.",
    );
    assert.equal(options.length, 4);
    assert.equal(new Set(options).size, 4);
    assert.ok(options.includes(round.reveal.text));
    assert.ok(isRightAnswer(pack, round, round.reveal.text));
    assert.ok(
      !isRightAnswer(
        pack,
        round,
        options.find((o) => o !== round.reveal.text) ?? "",
      ),
    );
  });

  it("gaps a different item from play to play", () => {
    const gaps = new Set(
      Array.from(
        { length: 40 },
        () => storyRound(pack, cafe, ICED, "medium").reveal.text,
      ),
    );

    assert.ok(gaps.size > 1);
  });

  it("never gaps a word the line says twice, which would show the answer", () => {
    const MILK = 2; // 우유만 주세요. 빵도 하나 주세요.

    for (let play = 0; play < 40; play++) {
      const round = storyRound(pack, cafe, MILK, "medium");

      assert.notEqual(round.reveal.text, "주세요");
      assert.ok(
        !`${round.gap?.before}${round.gap?.after}`.includes(round.reveal.text),
      );
    }
  });

  it("counts against the gapped item only, as Gap Guard does", () => {
    const round = storyRound(pack, cafe, ICED, "medium");

    assert.equal(round.promptKind, "gap");
    assert.equal(round.lineItems, undefined);
    assert.equal(
      round.itemId,
      { 시원한: "시원하다.cool", 커피: "커피.coffee", 주세요: "주다.give" }[
        round.reveal.text
      ],
    );
  });
});

describe("storyRound at Hard", () => {
  const round = storyRound(pack, cafe, ICED, "hard");
  const right = (typed: string) => isRightAnswer(pack, round, typed);

  it("takes the line typed in full", () => {
    assert.equal(round.promptKind, "toTarget");
    assert.ok(right("아니요, 시원한 커피 주세요."));
  });

  it("doesn't count spaces or full stops", () => {
    assert.ok(right("아니요,시원한커피주세요"));
    assert.ok(right("아니요, 시원한  커피 주세요"));
  });

  it("counts the punctuation that isn't a full stop, unlike Listening", () => {
    assert.ok(!right("아니요, 시원한 커피 주세요?"));
  });

  it("takes one of the line's listed answers", () => {
    assert.ok(right("아니요 시원한 커피 주세요"));
  });

  it("counts everything else", () => {
    assert.ok(!right("아니요, 시원한 커피 줘요."));
    assert.ok(!right("시원한 커피 주세요."));
  });
});

describe("startStoryDraw", () => {
  it("deals the YOU lines in order", () => {
    const draw = startStoryDraw(pack, cafe, "hard");

    assert.deepEqual(
      Array.from({ length: 4 }, () => draw.next().reveal.text),
      [
        "커피 한 잔 주세요.",
        "아니요, 시원한 커피 주세요.",
        "우유만 주세요. 빵도 하나 주세요.",
        "카드요. 감사합니다!",
      ],
    );
  });
});
