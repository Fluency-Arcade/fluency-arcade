/**
 * The Spanish pack's story mode scenes (#784): every one of Korean's, and any
 * of its own.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadScenes } from "../index.ts";

const places = async (packId: string) =>
  (await loadScenes(packId)).map(({ id, name, icon }) => ({ id, name, icon }));

describe("Spanish scenes", () => {
  it("has every one of Korean's scenes, with their names and icons, in order", async () => {
    const korean = await places("ko-en");
    const ids = new Set(korean.map(({ id }) => id));
    const shared = (await places("es-en")).filter(({ id }) => ids.has(id));

    assert.deepEqual(shared, korean);
  });
});
