import type { ScriptLetter, ScriptTones } from "../types.ts";
import letters from "./script.json" with { type: "json" };
import tones from "./tones.json" with { type: "json" };

/**
 * The script lesson's characters (#1045) and the tones taught before them,
 * in a module of their own so the registry loads them only when asked
 * (`loadScriptLetters`, `loadScriptTones`). Imported statically here, as
 * `content.ts` does: the mobile app's bundler (Metro) takes no import
 * attributes on a dynamic `import()`.
 */
export const scriptLetters: ScriptLetter[] = letters;

export const scriptTones = tones as ScriptTones;
