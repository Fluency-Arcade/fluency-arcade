/**
 * The cookie that says this browser has had the level check (#769, ADR
 * 0032): set by SKIP or by finishing it, so `/` never shows it again here.
 * Only `finishLevelCheck` writes it.
 */
export const LEVEL_CHECK_COOKIE = "wd-level-check";
