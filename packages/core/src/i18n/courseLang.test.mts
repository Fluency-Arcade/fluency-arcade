/**
 * Unit tests for a course's interface language.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { courseLang } from "./courseLang.ts";

describe("courseLang", () => {
  it("is the course's base language", () => {
    assert.equal(courseLang("en-ko"), "ko");
    assert.equal(courseLang("ko-en"), "en");
  });

  it("is English before a course is chosen", () => {
    assert.equal(courseLang(null), "en");
  });
});
