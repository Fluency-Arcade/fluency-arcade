/**
 * Unit tests for a row of the SETTINGS pop-up (#859): every value in place,
 * those that don't apply greyed, and the row's number key stepping only
 * through the ones that do.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { settingRow } from "./settingRow.ts";

const ANSWER_BY = ["type", "pick", "build"] as const;

/** ANSWER BY with WORDS: BUILD greyed; `set` records what the row picks. */
function answerBy(value: (typeof ANSWER_BY)[number]) {
  const picked: string[] = [];
  const row = settingRow({
    values: ANSWER_BY,
    open: ["type", "pick"],
    value,
    set: (v) => picked.push(v),
    name: (v) => v.toUpperCase(),
  });

  return { row, picked };
}

describe("settingRow", () => {
  it("shows every value, greying those that don't apply", () => {
    assert.deepEqual(answerBy("type").row.options, [
      { id: "type", name: "TYPE", off: false },
      { id: "pick", name: "PICK", off: false },
      { id: "build", name: "BUILD", off: true },
    ]);
  });

  it("steps round the values that apply, skipping greyed ones", () => {
    const { row, picked } = answerBy("pick");

    row.step();
    assert.deepEqual(picked, ["type"]);
  });

  it("picks a value by its id, and ignores one that is greyed or unknown", () => {
    const { row, picked } = answerBy("type");

    row.pick("pick");
    row.pick("build");
    row.pick("nope");
    assert.deepEqual(picked, ["pick"]);
  });

  it("greys the whole row and never steps when nothing applies", () => {
    const picked: string[] = [];
    const row = settingRow({
      values: ["target", "base"],
      open: [],
      value: "target",
      set: (v) => picked.push(v),
      name: (v) => v,
    });

    row.step();
    assert.equal(row.grey, true);
    assert.ok(row.options.every((o) => o.off));
    assert.deepEqual(picked, []);
  });
});
