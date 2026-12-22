/**
 * Unit tests for when the daily reminder is due: 19:00 local on each of the
 * next 7 days, today's left out once it has passed or today's daily is done.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { reminderTimes } from "./reminderTimes.ts";

/** A local time on 22 December 2026. */
const on22 = (hour: number, minute = 0) => new Date(2026, 11, 22, hour, minute);

/** 19:00 local, `days` after 22 December 2026. */
const sevenPm = (days: number) => new Date(2026, 11, 22 + days, 19);

describe("reminderTimes", () => {
  it("is today's 19:00 and the next six days' before 19:00 with the daily not done", () => {
    assert.deepEqual(
      reminderTimes(on22(9), false),
      [0, 1, 2, 3, 4, 5, 6].map(sevenPm),
    );
  });

  it("leaves today out once today's daily is done", () => {
    assert.deepEqual(
      reminderTimes(on22(9), true),
      [1, 2, 3, 4, 5, 6].map(sevenPm),
    );
  });

  it("leaves today out from 19:00 on", () => {
    assert.deepEqual(
      reminderTimes(on22(19), false),
      [1, 2, 3, 4, 5, 6].map(sevenPm),
    );
    assert.deepEqual(
      reminderTimes(on22(23, 30), false),
      [1, 2, 3, 4, 5, 6].map(sevenPm),
    );
  });

  it("keeps today's a minute before 19:00", () => {
    assert.deepEqual(reminderTimes(on22(18, 59), false)[0], sevenPm(0));
  });

  it("runs on across the end of a month and a year", () => {
    const times = reminderTimes(new Date(2026, 11, 30, 8), false);

    assert.deepEqual(times.at(-1), new Date(2027, 0, 5, 19));
    assert.ok(times.every((time) => time.getHours() === 19));
  });
});
