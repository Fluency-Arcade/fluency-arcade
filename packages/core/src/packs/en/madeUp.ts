import words from "./madeUp.json" with { type: "json" };

/**
 * The shared English course's made-up words for the level check (#769,
 * #1061), in a module of their own so the registry loads them only when asked
 * (`loadMadeUp`). Imported statically here, as `content.ts` does: the mobile
 * app's bundler (Metro) takes no import attributes on a dynamic `import()`.
 */
export const madeUp: string[] = words;
