import {
  type BreakdownGrammar,
  breakdownGrammar,
} from "@fluency-arcade/core/features/story/scenes";
import { loadPack } from "@fluency-arcade/core/packs/index";
import type { Scene } from "@fluency-arcade/core/packs/types";
import { cache } from "react";

import "server-only";

/** The pack's grammar points the scene's breakdowns name, for LISTEN's BREAKDOWN (#783). */
export const loadBreakdownGrammar = cache(
  async (packId: string, scene: Scene): Promise<BreakdownGrammar[]> =>
    breakdownGrammar(scene, (await loadPack(packId)).grammar),
);
