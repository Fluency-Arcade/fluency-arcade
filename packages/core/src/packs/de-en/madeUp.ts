import words from "./madeUp.json" with { type: "json" };

/**
 * The level check's made-up words (#769), in a module of their own so the
 * registry loads them only when asked (`loadMadeUp`). Imported statically
 * here, as `content.ts` does: the mobile app's bundler (Metro) takes no
 * import attributes on a dynamic `import()`.
 */
export const madeUp: string[] = words;
