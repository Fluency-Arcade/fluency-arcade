import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { en, type InterfaceText } from "@fluency-arcade/core/i18n/en";
import { createTranslator } from "next-intl";

import { timeLeftLabel, timeLeftText } from "./dates.ts";

const messages: InterfaceText = en;
const t = createTranslator({ locale: "en", messages });

const MIN = 60_000;
const HOUR = 60 * MIN;

describe("timeLeftText", () => {
  it("gives whole hours, rounded down, from an hour up", () => {
    assert.equal(timeLeftText(8 * HOUR + 37 * MIN, t), "8h");
    assert.equal(timeLeftText(HOUR, t), "1h");
    assert.equal(timeLeftText(23 * HOUR + 59 * MIN, t), "23h");
  });

  it("gives minutes, rounded down, under an hour", () => {
    assert.equal(timeLeftText(59 * MIN + 59_000, t), "59m");
    assert.equal(timeLeftText(12 * MIN, t), "12m");
  });

  it("never goes below zero", () => {
    assert.equal(timeLeftText(30_000, t), "0m");
    assert.equal(timeLeftText(-MIN, t), "0m");
  });
});

describe("timeLeftLabel", () => {
  it("spells out whole hours, rounded down, for screen readers", () => {
    assert.equal(timeLeftLabel(8 * HOUR + 37 * MIN, t), "8 hours");
    assert.equal(timeLeftLabel(HOUR, t), "1 hour");
  });

  it("spells out minutes, rounded down, under an hour", () => {
    assert.equal(timeLeftLabel(12 * MIN, t), "12 minutes");
    assert.equal(timeLeftLabel(MIN + 59_000, t), "1 minute");
  });

  it("never goes below zero", () => {
    assert.equal(timeLeftLabel(30_000, t), "0 minutes");
    assert.equal(timeLeftLabel(-MIN, t), "0 minutes");
  });
});
