import type { Scene } from "../types.ts";
import madeUp from "./madeUp.json" with { type: "json" };
import scenes from "./scenes.json" with { type: "json" };

/**
 * The pack's story mode scenes (#594) and the level check's made-up words
 * (#769): a module of their own, so the registry loads them only when asked
 * (`loadScenes`, `loadMadeUp`). Imported statically here, as `content.ts`
 * does: the mobile app's bundler (Metro) takes no import attributes on a
 * dynamic `import()`. The scenes are cast, not parsed: `pnpm check:packs`
 * validates them.
 */
export const story = { scenes: scenes as Scene[], madeUp };
