import type { ScriptLetter } from "../types.ts";
import letters from "./script.json" with { type: "json" };

/**
 * The script lesson's letters (#995), in a module of their own so the
 * registry loads them only when asked (`loadScriptLetters`). Imported
 * statically here, as `content.ts` does: the mobile app's bundler (Metro)
 * takes no import attributes on a dynamic `import()`.
 */
export const scriptLetters: ScriptLetter[] = letters;
