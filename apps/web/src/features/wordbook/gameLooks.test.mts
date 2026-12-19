import assert from "node:assert/strict";
import { test } from "node:test";

import { lookOf } from "./gameLooks.ts";

test("the first six games each get their own colour and their own marker", () => {
  const looks = [0, 1, 2, 3, 4, 5].map(lookOf);

  assert.deepEqual(
    looks.map((l) => l.colour),
    [0, 1, 2, 3, 4, 5],
  );
  assert.deepEqual(
    looks.map((l) => l.shape),
    [0, 1, 2, 3, 4, 5],
  );
});

test("past six games, no two games share both colour and marker", () => {
  const pairs = Array.from({ length: 36 }, (_, i) => {
    const { colour, shape } = lookOf(i);

    return `${String(colour)}:${String(shape)}`;
  });

  assert.equal(new Set(pairs).size, 36);
  assert.deepEqual(lookOf(6), { colour: 0, shape: 1 });
});
