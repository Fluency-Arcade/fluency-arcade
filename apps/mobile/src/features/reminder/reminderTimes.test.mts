/**
 * Unit tests for when the daily reminder is due: 19:00 local on each of the
 * next 7 days, left out once it has passed or the daily of its own UTC day
 * is done. Run in London, west of UTC-5 and east of UTC+5, where 19:00 can
 * fall in another UTC day than the daily just done.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { after, describe, it } from "node:test";

import { reminderTimes } from "./reminderTimes.ts";

const ownZone = process.env.TZ;

after(() => {
  if (ownZone === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = ownZone;
  }
});

/** The reminders in a time zone, as UTC times to the minute. */
const times = (zone: string, now: string, doneDay: string | null) => {
  process.env.TZ = zone;

  return reminderTimes(new Date(now), doneDay).map((time) =>
    time.toISOString().slice(0, 16),
  );
};

/** 19:00 in London on these days of December 2026. */
const london = (...days: number[]) => days.map((d) => `2026-12-${d}T19:00`);

describe("reminderTimes", () => {
  it("is today's 19:00 and the next six days' with no daily done", () => {
    assert.deepEqual(
      times("Europe/London", "2026-12-22T09:00Z", null),
      london(22, 23, 24, 25, 26, 27, 28),
    );
  });

  it("leaves today out once today's daily is done", () => {
    assert.deepEqual(
      times("Europe/London", "2026-12-22T09:00Z", "2026-12-22"),
      london(23, 24, 25, 26, 27, 28),
    );
  });

  it("keeps today's when the daily done was yesterday's", () => {
    assert.equal(
      times("Europe/London", "2026-12-22T09:00Z", "2026-12-21")[0],
      "2026-12-22T19:00",
    );
  });

  it("leaves today out from 19:00 on, not a minute before", () => {
    assert.equal(
      times("Europe/London", "2026-12-22T18:59Z", null)[0],
      "2026-12-22T19:00",
    );
    assert.equal(
      times("Europe/London", "2026-12-22T19:00Z", null)[0],
      "2026-12-23T19:00",
    );
  });

  it("stays at 19:00 local across a clock change and a year's end", () => {
    assert.deepEqual(
      times("Europe/London", "2027-03-27T09:00Z", null).slice(0, 2),
      ["2027-03-27T19:00", "2027-03-28T18:00"],
    );
    assert.equal(
      times("Europe/London", "2026-12-30T09:00Z", null).at(-1),
      "2027-01-05T19:00",
    );
  });

  it("in Los Angeles, keeps tonight's, which is for the next UTC day's daily", () => {
    // 10:00 on 22 December, that UTC day's daily done.
    assert.equal(
      times("America/Los_Angeles", "2026-12-22T18:00Z", "2026-12-22")[0],
      "2026-12-23T03:00",
    );
    // 17:00, past UTC midnight, with the new daily done: tonight's is left out.
    assert.equal(
      times("America/Los_Angeles", "2026-12-23T01:00Z", "2026-12-23")[0],
      "2026-12-24T03:00",
    );
  });

  it("in Seoul, keeps tonight's after the daily of the UTC day before", () => {
    // 08:00 on 22 December, still 21 December in UTC.
    assert.equal(
      times("Asia/Seoul", "2026-12-21T23:00Z", "2026-12-21")[0],
      "2026-12-22T10:00",
    );
    // 10:00, with the 22nd's daily done: tonight's is left out.
    assert.equal(
      times("Asia/Seoul", "2026-12-22T01:00Z", "2026-12-22")[0],
      "2026-12-23T10:00",
    );
  });
});
