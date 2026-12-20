import { joinScenes } from "../course.ts";
import { courseScenes } from "../en/course.ts";
import type { Scene } from "../types.ts";
import scenes from "./scenes.json" with { type: "json" };

/**
 * The shared English course's story mode scenes (#594) in Korean (#402): a
 * module of its own, so the registry loads them only when asked
 * (`loadScenes`). Imported statically, as `content.ts` does: the mobile app's
 * bundler (Metro) takes no import attributes on a dynamic `import()`.
 */
export const story: { scenes: Scene[] } = {
  scenes: joinScenes(courseScenes, scenes),
};
