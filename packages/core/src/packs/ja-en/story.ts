import type { Scene } from "../types.ts";
import scenes from "./scenes.json" with { type: "json" };

/**
 * The pack's story mode scenes (#875): a module of their own, so the registry
 * loads them only when asked (`loadScenes`). Imported statically here, as
 * `content.ts` does: the mobile app's bundler (Metro) takes no import
 * attributes on a dynamic `import()`. The scenes are cast, not parsed: `pnpm
 * check:packs` validates them.
 */
export const story = { scenes: scenes as Scene[] };
