/**
 * The Spanish pack's story mode scenes (#784): the same five as Korean's.
 *
 *   pnpm test
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadScenes } from "../index.ts";

const places = async (packId: string) =>
  (await loadScenes(packId)).map(({ id, name, icon }) => ({ id, name, icon }));

describe("Spanish scenes", () => {
  it("has Korean's five scenes, with their names and icons, in order", async () => {
    assert.equal((await places("es-en")).length, 5);
    assert.deepEqual(await places("es-en"), await places("ko-en"));
  });
});
