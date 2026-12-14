/**
 * Unit tests for Numbers' number prompts: how they are drawn, dealt and
 * checked. The saying is the app's (`Intl`), so a stand-in says them here.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { RULES } from "../../../config/game.ts";
import { seededRandom } from "../../../lib/random.ts";
import { loadPack } from "../../../packs/index.ts";
import { isRightAnswer } from "../../answer.ts";
import {
  drawNumberPrompt,
  numberAnswer,
  numberKindOf,
  type NumberPrompt,
  sampleNumberRound,
  shownAnswer,
  startNumberDraw,
} from "./numberPrompts.ts";

const pack = await loadPack("en-ko");

/** Says a prompt the way a 12-hour clock would, for the tests. */
const say = (prompt: NumberPrompt) => ({
  text:
    prompt.kind === "time"
      ? `${prompt.hour}h${prompt.minute}`
      : `${prompt.day}.${prompt.month}`,
  twelveHour: true,
});

const many = (stage: number, year = 2027) => {
  const random = seededRandom(`stage ${stage}`);

  return Array.from({ length: 400 }, () =>
    drawNumberPrompt({ stage, year, random }),
  );
};

describe("drawNumberPrompt", () => {
  it("mixes times and dates", () => {
    const kinds = new Set(many(1).map((p) => p.kind));

    assert.deepEqual([...kinds].sort(), ["date", "time"]);
  });

  it("asks whole, half and quarter hours before stage 3", () => {
    for (const stage of [1, 2]) {
      for (const p of many(stage)) {
        if (p.kind === "time") {
          assert.ok([0, 15, 30, 45].includes(p.minute), `${p.minute}`);
        }
      }
    }
  });

  it("asks any minute from stage 3", () => {
    const minutes = many(3).flatMap((p) =>
      p.kind === "time" ? [p.minute] : [],
    );

    assert.ok(minutes.some((m) => m % 15 !== 0));
    assert.ok(minutes.every((m) => m >= 0 && m <= 59));
  });

  it("asks hours of the whole day", () => {
    const hours = many(1).flatMap((p) => (p.kind === "time" ? [p.hour] : []));

    assert.ok(hours.some((h) => h >= 12));
    assert.ok(hours.some((h) => h < 12));
    assert.ok(hours.every((h) => h >= 0 && h <= 23));
  });

  it("asks only real days of the year", () => {
    for (const year of [2027, 2028]) {
      for (const p of many(1, year)) {
        if (p.kind === "date") {
          const real = new Date(Date.UTC(year, p.month - 1, p.day));

          assert.equal(real.getUTCMonth(), p.month - 1, `${p.day}/${p.month}`);
          assert.ok(p.day >= 1);
        }
      }
    }
  });
});

describe("numberAnswer", () => {
  it("shows the hour as said and accepts its 24-hour twin", () => {
    const time = { kind: "time", hour: 15, minute: 45 } as const;

    assert.deepEqual(numberAnswer(time, true), {
      digits: "0345",
      accepted: ["0345", "1545"],
    });
    assert.deepEqual(numberAnswer(time, false), {
      digits: "1545",
      accepted: ["1545", "0345"],
    });
  });

  it("takes midnight as 12 or 00, and noon as 12 only", () => {
    assert.deepEqual(
      numberAnswer({ kind: "time", hour: 0, minute: 5 }, true).accepted,
      ["1205", "0005"],
    );
    assert.deepEqual(
      numberAnswer({ kind: "time", hour: 12, minute: 30 }, false).accepted,
      ["1230"],
    );
  });

  it("has one answer for a morning hour, the same on either clock", () => {
    assert.deepEqual(numberAnswer({ kind: "time", hour: 9, minute: 0 }, true), {
      digits: "0900",
      accepted: ["0900"],
    });
  });

  it("writes a date day then month", () => {
    assert.deepEqual(numberAnswer({ kind: "date", month: 12, day: 4 }, false), {
      digits: "0412",
      accepted: ["0412"],
    });
  });
});

describe("shownAnswer", () => {
  it("draws the colon or slash between the digits", () => {
    assert.equal(shownAnswer("time", "0345"), "03:45");
    assert.equal(shownAnswer("date", "1412"), "14/12");
  });
});

describe("startNumberDraw", () => {
  it("deals spoken rounds in the pack's language, right only for the digits", () => {
    const draw = startNumberDraw(pack, say, { year: 2027 });
    const round = draw.next();

    assert.equal(round.spoken, true);
    assert.equal(round.prompt.lang, pack.meta.target.code);
    assert.ok(round.number);
    assert.match(round.reveal.text, /^\d\d[:/]\d\d$/);
    assert.ok(isRightAnswer(pack, round, round.reveal.text.replace(/\D/g, "")));
    assert.ok(!isRightAnswer(pack, round, "9999"));
  });

  it("moves to any minute once two stages are cleared", () => {
    const random = seededRandom("stages");
    const minutes = (n: number, draw: ReturnType<typeof startNumberDraw>) =>
      Array.from({ length: n }, () => draw.next()).flatMap((r) =>
        r.number === "time" ? [Number(r.reveal.text.slice(3))] : [],
      );
    const draw = startNumberDraw(pack, say, { year: 2027, random });

    assert.ok(minutes(100, draw).every((m) => m % 15 === 0));

    const round = draw.next();

    for (let i = 0; i < 2 * RULES.startHearts; i++) {
      draw.settle?.(round, i % 2 ? "correct" : "wrong");
      draw.settle?.(round, "correct");
    }

    assert.ok(minutes(100, draw).some((m) => m % 15 !== 0));
  });

  it("gives each prompt its own id", () => {
    const draw = startNumberDraw(pack, say, { year: 2027 });
    const a = draw.next();

    assert.match(a.promptId, /^numbers:(time|date):\d{4}$/);
    assert.equal(a.itemId, a.promptId);
  });
});

describe("sampleNumberRound", () => {
  it("is the same time every call", () => {
    assert.deepEqual(
      sampleNumberRound(pack, say),
      sampleNumberRound(pack, say),
    );
    assert.equal(sampleNumberRound(pack, say).number, "time");
  });
});

describe("numberKindOf", () => {
  it("reads a Numbers round's kind, and refuses any other round", () => {
    const round = sampleNumberRound(pack, say);

    assert.equal(numberKindOf(round), "time");
    assert.throws(() => numberKindOf({ ...round, number: undefined }));
  });
});
