/**
 * Unit tests for reading a route param a link sets a setting with
 * (TRIPS YOU UP's PLAY, #1211).
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { askedParam } from "./askedParam.ts";

const WAYS = ["toTarget", "toBase"] as const;

describe("askedParam", () => {
  it("reads a value it offers", () => {
    assert.equal(askedParam(WAYS, "toBase"), "toBase");
  });

  it("reads the first of a repeated param", () => {
    assert.equal(askedParam(WAYS, ["toTarget", "toBase"]), "toTarget");
  });

  it("ignores an unknown value", () => {
    assert.equal(askedParam(WAYS, "sideways"), undefined);
    assert.equal(askedParam(WAYS, ["sideways", "toBase"]), undefined);
  });

  it("reads nothing with no param", () => {
    assert.equal(askedParam(WAYS, undefined), undefined);
  });
});
