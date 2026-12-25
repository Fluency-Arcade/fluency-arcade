/**
 * Unit tests for days and dates as the interface shows them.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { en } from "../i18n/en.ts";
import { dayDateText, dayText } from "./dayText.ts";

/** Noon `days` local calendar days before today, clear of midnight. */
const daysBack = (days: number) => {
  const d = new Date();

  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - days, 12);
};

const DAYS: Partial<Record<string, string>> = {
  "days.today": en.days.today,
  "days.yesterday": en.days.yesterday,
  "days.ago": en.days.ago,
};

/** Reads the day words from the interface text, as an app's translator does. */
const t = (key: string, values?: Record<string, string | number>) =>
  (DAYS[key] ?? key).replace("{n}", String(values?.n));

describe("dayText", () => {
  it("says TODAY and YESTERDAY for the last two days", () => {
    assert.equal(dayText(daysBack(0), t), "TODAY");
    assert.equal(dayText(daysBack(1), t), "YESTERDAY");
  });

  it("counts the days before that", () => {
    assert.equal(dayText(daysBack(2), t), "2 DAYS AGO");
    assert.equal(dayText(daysBack(30), t), "30 DAYS AGO");
  });
});

describe("dayDateText", () => {
  it("says TODAY for today, else the day before the short month", () => {
    assert.equal(dayDateText(daysBack(0), "en", t), "TODAY");
    assert.equal(dayDateText(new Date(2024, 10, 21, 12), "en", t), "21 NOV");
  });

  it("writes the interface language's own short date", () => {
    const d = new Date(2024, 11, 24, 12);

    assert.equal(dayDateText(d, "fr", t), "24 DÉC.");
    assert.equal(dayDateText(d, "de", t), "24. DEZ.");
    assert.equal(dayDateText(d, "ja", t), "12月24日");
    assert.equal(dayDateText(d, "ko", t), "12월 24일");
    assert.equal(dayDateText(d, "zh", t), "12月24日");
  });

  it("keeps English day first", () => {
    assert.equal(dayDateText(new Date(2024, 11, 24, 12), "en", t), "24 DEC");
  });

  it("counts TODAY from the moment given, for a page read at that time", () => {
    const at = new Date(2024, 10, 21, 18);

    assert.equal(dayDateText(new Date(2024, 10, 21, 9), "en", t, at), "TODAY");
    assert.equal(dayDateText(new Date(2024, 10, 20, 9), "en", t, at), "20 NOV");
  });
});
