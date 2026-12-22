import type { Layer } from "../types.ts";
import scenes from "./scenes.json" with { type: "json" };

/**
 * The shared English course's story mode scenes in Japanese (#594, #402): the
 * layer's side, which the registry joins with the course's scenes
 * (`joinScenes`). A module of its own, so the registry loads them only when
 * asked (`loadScenes`). Imported statically, as `content.ts` does: the mobile
 * app's bundler (Metro) takes no import attributes on a dynamic `import()`.
 */
export const layerScenes = scenes as Layer["scenes"];
