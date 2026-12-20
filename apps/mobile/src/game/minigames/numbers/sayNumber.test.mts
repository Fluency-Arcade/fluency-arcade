/**
 * Unit tests for how the app's Ticket office says a number prompt: the
 * device's own formatting in the pack's language, with the web's calls, so
 * the text matches the web's (Node has the same full ICU data; Hermes is
 * checked on the devices).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { numberSayer } from "./sayNumber.ts";

const time = { kind: "time", hour: 15, minute: 45 } as const;
const date = { kind: "date", month: 12, day: 14 } as const;

describe("numberSayer", () => {
  it("says a time as the language's clock does", () => {
    assert.deepEqual(numberSayer("ko", 2026)(time), {
      text: "오후 3:45",
      twelveHour: true,
    });
    assert.deepEqual(numberSayer("pl", 2026)(time), {
      text: "15:45",
      twelveHour: false,
    });
    assert.deepEqual(numberSayer("ja", 2026)(time), {
      text: "15:45",
      twelveHour: false,
    });
  });

  it("says a date as month and day only", () => {
    assert.equal(numberSayer("ko", 2026)(date).text, "12월 14일");
    assert.equal(numberSayer("pl", 2026)(date).text, "14 grudnia");
    assert.equal(numberSayer("ja", 2026)(date).text, "12月14日");
    assert.equal(numberSayer("zh", 2026)(date).text, "12月14日");
  });

  it("says a price as a whole amount in its currency", () => {
    const price = (
      code: string,
      currency: "KRW" | "PLN" | "CNY",
      amount: number,
    ) =>
      numberSayer(code, 2026, currency)({ kind: "price", amount, currency })
        .text;

    assert.equal(price("ko", "KRW", 3000), "₩3,000");
    assert.equal(price("pl", "PLN", 45), "45\u00a0zł");
    assert.equal(price("zh", "CNY", 45), "¥45");
  });

  it("can't say a price in a pack with no currency", () => {
    assert.throws(() =>
      numberSayer("ko", 2026)({ kind: "price", amount: 3000, currency: "KRW" }),
    );
  });
});
